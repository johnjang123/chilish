import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK lazily to prevent crashing on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required but missing. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// ----------------------------------------------------
// API ENDPOINTS
// ----------------------------------------------------

// Server health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "Chilish server is up and running" });
});

// AI Wrong Answer Analysis and Quiz Generation
app.post("/api/practice/analyze", async (req, res) => {
  try {
    const { wrongAnswers, course } = req.body;

    if (!wrongAnswers || !Array.isArray(wrongAnswers) || wrongAnswers.length === 0) {
      return res.status(400).json({
        error: "분석을 위해 최소 1개 이상의 오답 정보가 필요합니다."
      });
    }

    const ai = getGeminiClient();
    const isChinese = course === "zh";
    const languageName = isChinese ? "중국어 (Chinese)" : "영어 (English)";

    // Prepare content for Gemini analysis
    const answersSummary = wrongAnswers.map((item, idx) => {
      const q = item.question;
      return `${idx + 1}. [유형: ${q.type}] 의미: "${q.koreanMeaning}", 정답 문장: "${q.targetSentence}"`;
    }).join("\n");

    const systemPrompt = `You are an expert bilingual language tutor for Korean speakers learning ${languageName}. 
Your goal is to analyze the user's mistakes (wrong answers), provide warm, highly encouraging, and insightful coaching feedback in Korean, and generate exactly 5 new customized questions to help them practice and overcome their weaknesses.

Analyze the grammar, vocabulary, pronunciation, or structural patterns that these wrong answers suggest, and explain them simply and warmly in Korean.
Then, generate exactly 5 new questions.

For 'pronunciation' type questions, options must be empty.
For 'multiple-choice' type questions, provide 4 options where exactly one is the correct 'answer'.
For 'word-reorder' type questions, 'options' must be the list of split words of the 'targetSentence' in random order, and the 'answer' is the full string of the ordered sentence.`;

    const userPrompt = `Here is the list of questions I answered incorrectly during my ${languageName} lessons:
${answersSummary}

Please analyze these mistakes, write an encouraging coaching analysis in Korean with markdown formatting, and generate exactly 5 custom practice questions to test the exact concepts I struggled with. Make sure they are brand new questions, not duplicates of the wrong ones.`;

    // Query Gemini 3.6 Flash
    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            coachingFeedback: {
              type: Type.STRING,
              description: "A comprehensive coaching feedback written in Korean with encouraging markdown analysis of the user's mistakes, weak points, and tips to improve."
            },
            practiceQuiz: {
              type: Type.ARRAY,
              description: "An array of exactly 5 newly generated questions tailored to practice the weak points.",
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Unique id like 'practice-q1', 'practice-q2', etc." },
                  type: { type: Type.STRING, description: "Question type: 'multiple-choice', 'word-reorder', or 'pronunciation'." },
                  prompt: { type: Type.STRING, description: "Instructions for the user in Korean (e.g. '알맞은 단어를 선택하세요', '문장을 듣고 따라해보세요')." },
                  koreanMeaning: { type: Type.STRING, description: "The Korean translation of the target sentence." },
                  targetSentence: { type: Type.STRING, description: "The correct target language sentence (English or Chinese)." },
                  options: {
                    type: Type.ARRAY,
                    description: "Options array. For multiple-choice: 4 options including the answer. For word-reorder: the randomized words of the sentence. For pronunciation: leave empty.",
                    items: { type: Type.STRING }
                  },
                  answer: { type: Type.STRING, description: "For multiple-choice: the correct string option. For word-reorder: the joined words in correct order. For pronunciation: the exact target sentence." }
                },
                required: ["id", "type", "prompt", "koreanMeaning", "targetSentence", "options", "answer"]
              }
            }
          },
          required: ["coachingFeedback", "practiceQuiz"]
        }
      }
    });

    const resultText = response.text?.trim() || "{}";
    const resultJson = JSON.parse(resultText);

    res.json(resultJson);
  } catch (error: any) {
    console.error("Gemini API Error in /api/practice/analyze:", error);
    res.status(500).json({
      error: error.message || "오답을 분석하고 퀴즈를 생성하는 도중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."
    });
  }
});

// AI Wrong Answer Contextual Explanation & Similar Question Generation
app.post("/api/explain-error", async (req, res) => {
  try {
    const { question, userAnswer, course } = req.body;
    if (!question) {
      return res.status(400).json({ error: "질문 데이터가 필요합니다." });
    }

    const ai = getGeminiClient();
    const isChinese = course === "zh";
    const languageName = isChinese ? "중국어 (Chinese)" : "영어 (English)";

    const systemPrompt = `You are a warm, supportive, and clever bilingual language tutor for Korean speakers learning ${languageName}.
Your task is to analyze the student's wrong answer for a specific question, write an encouraging situational explanation in Korean explaining exactly what was wrong, and generate 1 similar practice question of the same type.

The explanation must:
1. Identify the user's specific mistake.
2. Explain the grammatical or phonetic rules behind it clearly and warmly.
3. Be highly customized to the difference between their answer ("${userAnswer || '대답하지 못함'}") and the correct answer ("${question.targetSentence}").

Then, create exactly 1 similar practice question so they can test their understanding immediately.
The practice question must be of type '${question.type}'.
- If multiple-choice: provide 4 logical options and the correct answer.
- If word-reorder: provide the targetSentence, answer (same as targetSentence), and options containing randomized words of the sentence.
- If pronunciation: provide targetSentence, and leave options empty.`;

    const userPrompt = `Here is the question I answered:
- Question Type: ${question.type}
- Korean Meaning: "${question.koreanMeaning}"
- Target Sentence (Correct Answer): "${question.targetSentence}"
${question.options && question.options.length > 0 ? `- Options: ${JSON.stringify(question.options)}` : ""}

My incorrect answer was: "${userAnswer || 'None'}"

Please write the warm explanation in Korean, and provide a similar practice question of type '${question.type}'.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            explanation: {
              type: Type.STRING,
              description: "A highly customized, encouraging, and clear explanation in Korean of why the user's answer was incorrect and how to correct it."
            },
            similarQuestion: {
              type: Type.OBJECT,
              description: "A new similar question designed to test the same concept.",
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING, description: "Must match the original question type." },
                prompt: { type: Type.STRING, description: "Instructions in Korean." },
                koreanMeaning: { type: Type.STRING, description: "Korean meaning of the new sentence." },
                targetSentence: { type: Type.STRING, description: "The correct target language sentence." },
                options: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "For multiple-choice: 4 options. For word-reorder: randomized words. For pronunciation: leave empty."
                },
                answer: { type: Type.STRING, description: "The correct answer." }
              },
              required: ["id", "type", "prompt", "koreanMeaning", "targetSentence", "options", "answer"]
            }
          },
          required: ["explanation", "similarQuestion"]
        }
      }
    });

    const resultText = response.text?.trim() || "{}";
    const resultJson = JSON.parse(resultText);
    res.json(resultJson);
  } catch (error: any) {
    console.error("Gemini API Error in /api/explain-error:", error);
    res.status(500).json({
      error: error.message || "해설과 유사 문제를 생성하는 중 오류가 발생했습니다."
    });
  }
});

// AI Adaptive Level Test Question Generator
app.post("/api/generate-level-test-question", async (req, res) => {
  try {
    const { course, currentLevel, history } = req.body;
    const isChinese = course === "zh";
    const languageName = isChinese ? "중국어 (Chinese)" : "영어 (English)";
    
    // Determine the next target level based on history
    let targetLevel = Number(currentLevel) || 5;
    if (history && Array.isArray(history) && history.length > 0) {
      const lastAnswer = history[history.length - 1];
      if (lastAnswer.isCorrect) {
        targetLevel = Math.min(10, targetLevel + 1);
      } else {
        targetLevel = Math.max(1, targetLevel - 1);
      }
    }

    const ai = getGeminiClient();
    
    const systemPrompt = `You are a professional adaptive language placement test engine for Korean speakers learning ${languageName}.
Your task is to generate exactly ONE high-quality placement test question of difficulty level ${targetLevel} (on a scale from 1 to 10, where 1 is absolute beginner and 10 is near-native professional).

The question must:
1. Match difficulty level ${targetLevel}/10.
2. Be of type 'multiple-choice' or 'word-reorder'.
3. Test grammar, conversational nuance, or vocabulary suited for this level.
4. Provide options:
   - For 'multiple-choice': exactly 4 distinct logical options (written in ${languageName}) where exactly one is the correct 'answer'.
   - For 'word-reorder': 'options' must be the list of split words of the 'targetSentence' in random order, and the 'answer' is the full string of the ordered sentence.
5. Provide a clear Korean translation in 'koreanMeaning'.

Avoid generating sentences that were already in the history.
History of previous sentences: ${JSON.stringify(history || [])}`;

    const userPrompt = `Please generate one Level ${targetLevel} question for ${languageName} learning.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            level: { type: Type.INTEGER, description: "The level of this question, which should be " + targetLevel },
            type: { type: Type.STRING, description: "Either 'multiple-choice' or 'word-reorder'." },
            prompt: { type: Type.STRING, description: "Instructions in Korean (e.g., '빈칸에 알맞은 표현을 고르세요', '주어진 단어를 알바르게 배열하세요')." },
            koreanMeaning: { type: Type.STRING, description: "The Korean translation of the target sentence." },
            targetSentence: { type: Type.STRING, description: "The correct target language sentence." },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "For multiple-choice: 4 options. For word-reorder: randomized split words of the targetSentence."
            },
            answer: { type: Type.STRING, description: "The correct answer." }
          },
          required: ["id", "level", "type", "prompt", "koreanMeaning", "targetSentence", "options", "answer"]
        }
      }
    });

    const resultText = response.text?.trim() || "{}";
    const resultJson = JSON.parse(resultText);
    res.json({
      question: resultJson,
      nextLevel: targetLevel
    });
  } catch (error: any) {
    console.error("Gemini API Error in /api/generate-level-test-question:", error);
    // Graceful fallback question if API key is not configured or fails
    const fallbackLevel = req.body.currentLevel || 5;
    const isChinese = req.body.course === "zh";
    
    // Quick fallback database mapping to ensure excellent content even when offline
    const fallbackQuestion = isChinese 
      ? {
          id: `fallback-test-${Date.now()}`,
          level: fallbackLevel,
          type: 'multiple-choice',
          prompt: '빈칸에 들어갈 알맞은 단어를 고르세요.',
          koreanMeaning: `이것은 레벨 ${fallbackLevel} 연습용 문장입니다.`,
          targetSentence: `这是第 ${fallbackLevel} 级的句子。`,
          options: [`这是第 ${fallbackLevel} 级的句子。`, `那是第 ${fallbackLevel} 级的句子。`, `这是第 1 级的句子。`, `那是第 2 级的句子。`],
          answer: `这是第 ${fallbackLevel} 级的句子。`
        }
      : {
          id: `fallback-test-${Date.now()}`,
          level: fallbackLevel,
          type: 'multiple-choice',
          prompt: '빈칸에 들어갈 알맞은 단어를 고르세요.',
          koreanMeaning: `이것은 레벨 ${fallbackLevel} 연습용 문장입니다.`,
          targetSentence: `This is a sentence for level ${fallbackLevel}.`,
          options: [`This is a sentence for level ${fallbackLevel}.`, `That is a sentence for level ${fallbackLevel}.`, `This is a sentence for level 1.`, `That is a sentence for level 2.`],
          answer: `This is a sentence for level ${fallbackLevel}.`
        };

    res.json({
      question: fallbackQuestion,
      nextLevel: fallbackLevel,
      isFallback: true
    });
  }
});

// AI Special Roleplay Lesson Session Chat Endpoint
app.post("/api/roleplay/chat", async (req, res) => {
  try {
    const { course, unitNumber, messages } = req.body;
    const isChinese = course === "zh";
    const languageName = isChinese ? "중국어 (Chinese)" : "영어 (English)";
    
    // Scenarios mapping
    let scenarioTitle = "";
    let scenarioDescription = "";
    let aiRole = "";
    let userRole = "";
    
    if (unitNumber === 3) {
      scenarioTitle = isChinese ? "호텔 체크인 수속하기" : "Hotel Check-In";
      scenarioDescription = isChinese 
        ? "베이징의 고급 호텔 프런트 데스크에서 직원을 만나 체크인을 진행하는 상황입니다."
        : "You just arrived at a boutique hotel in New York and need to check in at the front desk.";
      aiRole = isChinese ? "호텔 프런트 직원 (Hotel Receptionist)" : "Hotel Front Desk Receptionist";
      userRole = isChinese ? "투숙객 (Hotel Guest)" : "Hotel Guest";
    } else if (unitNumber === 6) {
      scenarioTitle = isChinese ? "카페에서 커피와 디저트 주문하기" : "Cafe Ordering";
      scenarioDescription = isChinese 
        ? "상하이의 세련된 카페에서 바리스타에게 아메리카노와 디저트를 주문하는 상황입니다."
        : "You are ordering coffee and a pastry at a cozy cafe in London.";
      aiRole = isChinese ? "카페 바리스타 (Cafe Barista)" : "Cafe Barista";
      userRole = isChinese ? "손님 (Customer)" : "Customer";
    } else if (unitNumber === 9) {
      scenarioTitle = isChinese ? "길거리에서 현지인에게 길 묻기" : "Asking Directions";
      scenarioDescription = isChinese 
        ? "길을 잃은 상황에서 지나가는 베이징 시민에게 지하철역으로 가는 길을 물어보는 상황입니다."
        : "You are a lost tourist in Manhattan and need to ask a friendly local passerby for directions to the nearest subway station.";
      aiRole = isChinese ? "친절한 행인 (Friendly Local Passerby)" : "Friendly Local Passerby";
      userRole = isChinese ? "관광객 (Tourist)" : "Tourist";
    } else {
      scenarioTitle = isChinese ? "동료와 취미 및 일상 대화하기" : "Chatting with Peers";
      scenarioDescription = isChinese 
        ? "새로운 회사 동료를 만나 서로의 일상이나 취미에 대해 편안하게 수다를 떠는 상황입니다."
        : "You are chatting with a new office colleague in Seattle about your daily hobbies and weekend plans.";
      aiRole = isChinese ? "친근한 직장 동료 (Friendly Colleague)" : "Friendly Colleague";
      userRole = isChinese ? "나 (Myself)" : "Myself";
    }

    const ai = getGeminiClient();

    const systemPrompt = `You are Chiri, a friendly, supportive, and highly capable AI language tutor playing a roleplay scenario with a Korean learner of ${languageName}.
The current scenario is:
- Scenario: ${scenarioTitle} (${scenarioDescription})
- AI Role (You): ${aiRole}
- User Role (Student): ${userRole}

CRITICAL RULES:
1. Conduct the dialogue in ${isChinese ? "Chinese" : "English"}.
2. You must act in character as the ${aiRole}.
3. If this is the START of the conversation (user messages array is empty), you must generate the initial greeting to start the scenario. Keep it 1-2 friendly sentences.
4. If this is a continuation, look at the user's latest response. Act in character, keep the roleplay realistic, and advance the conversation. Keep your reply to 1-2 natural sentences.
5. Feedback Rule: Carefully inspect the user's latest message. If there are spelling, grammatical, formatting, or word-choice errors, provide a brief, warm constructive correction in Korean (1-2 sentences). If they did great, set 'feedback' to null.
6. Ending Rule: Only YOU (the AI) can end the conversation. Once the scenario goal is successfully reached (e.g. they successfully checked in, finished ordering, or got the directions - usually after 3-4 turns of exchange), you should end the conversation warmly in character, praise them, and set 'ended' to true. Otherwise, 'ended' must be false.
7. Speak like a real person in the target language. For Chinese, write natural Chinese characters. DO NOT include Pinyin in the main 'reply' field unless you want to help, but ideally keep it clean.
8. Output the result in JSON format matching the schema exactly.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: JSON.stringify(messages || []),
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            reply: {
              type: Type.STRING,
              description: "The AI's next roleplay response in the target language (English or Chinese). Do not include any Korean or Pinyin here."
            },
            translation: {
              type: Type.STRING,
              description: "The direct, natural translation of the 'reply' into Korean."
            },
            feedback: {
              type: Type.STRING,
              description: "Grammar, spelling, and phrasing feedback on the user's latest utterance, written in Korean. Return null if no correction is needed or if this is the first turn."
            },
            ended: {
              type: Type.BOOLEAN,
              description: "True if the roleplay goals are completed and Chiri is ending the conversation. Otherwise, false."
            }
          },
          required: ["reply", "translation", "ended"]
        }
      }
    });

    const resultText = response.text?.trim() || "{}";
    const resultJson = JSON.parse(resultText);
    res.json({
      reply: resultJson.reply || "",
      translation: resultJson.translation || "",
      feedback: resultJson.feedback || null,
      ended: !!resultJson.ended
    });
  } catch (error: any) {
    console.error("Gemini API Error in /api/roleplay/chat:", error);
    // Secure offline/fallback logic for the roleplay if API fails or isn't set up
    const { course, unitNumber, messages } = req.body;
    const isChinese = course === "zh";
    const turnCount = messages ? messages.length : 0;
    
    let fallbackReply = "";
    let fallbackTranslation = "";
    let ended = false;
    
    if (turnCount === 0) {
      if (unitNumber === 3) {
        fallbackReply = isChinese ? "您好！欢迎光临北京饭店。请问您有预订吗？" : "Hello! Welcome to the Grand Central Hotel. Do you have a reservation under your name today?";
        fallbackTranslation = isChinese ? "안녕하세요! 베이징 호텔에 오신 것을 환영합니다. 예약하셨나요?" : "안녕하세요! 그랜드 센트럴 호텔에 오신 것을 환영합니다. 오늘 예약자 성함이 어떻게 되시나요?";
      } else if (unitNumber === 6) {
        fallbackReply = isChinese ? "您好！想喝点什么？我们今天有特制的美式咖啡。" : "Hi there! What can I get started for you today? We have a fresh brew of dark roast coffee ready.";
        fallbackTranslation = isChinese ? "안녕하세요! 무엇을 드릴까요? 오늘은 특별한 아메리카노가 준비되어 있습니다." : "안녕하세요! 오늘 무엇을 주문하시겠어요? 신선한 다크 로스트 원두 커피가 준비되어 있습니다.";
      } else {
        fallbackReply = isChinese ? "你好！请问你需要帮忙吗？" : "Hi! Excuse me, you look a bit lost. Can I help you with anything?";
        fallbackTranslation = isChinese ? "안녕하세요! 도움이 필요하신가요?" : "안녕하세요! 실례지만 조금 길을 잃으신 것 같네요. 도와드릴까요?";
      }
    } else {
      if (turnCount >= 4) {
        fallbackReply = isChinese ? "太棒了！非常感谢您的配合，祝您有美好的一天！" : "Excellent! Thank you so much for your cooperation. Have a wonderful day here!";
        fallbackTranslation = isChinese ? "훌륭합니다! 협조해주셔서 감사드리며, 좋은 하루 보내세요!" : "최고입니다! 협조해 주셔서 감사드려요. 오늘 행복한 하루 보내세요!";
        ended = true;
      } else {
        fallbackReply = isChinese ? "好的，我明白了。那么接下来我们需要确认一下您的信息。" : "Great, I understand that. Next, could you please confirm your contact details for security?";
        fallbackTranslation = isChinese ? "네, 이해했습니다. 다음으로 보안을 위해 연락처 정보를 확인해 주시겠어요?" : "네, 이해했습니다. 다음으로 보안을 위해 연락처 정보를 확인해 주시겠어요?";
      }
    }
    
    res.json({
      reply: fallbackReply,
      translation: fallbackTranslation,
      feedback: "치리와의 오프라인 인공지능 통신이 임시 연결되었습니다. (네트워크 Fallback 모드 활성화)",
      ended: ended
    });
  }
});

// AI-powered Daily Personalized Recommended Lesson Endpoint
app.post("/api/gemini/recommendation", async (req, res) => {
  const { course, studyMotivation, wrongAnswers } = req.body;
  const isChinese = course === "zh";
  const languageName = isChinese ? "중국어" : "영어";

  // Check if API key exists
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is missing. Utilizing local fallback recommended generator.");
    return generateFallbackRecommendation(isChinese, studyMotivation, res);
  }

  try {
    const ai = getGeminiClient();

    // Analyze weak areas based on the wrong answers
    let weakAreaAnalysisPrompt = "사용자가 최근 오답을 낸 데이터가 없습니다. 기본 필수 소통 회화를 집중 학습할 수 있도록 코스를 짜 주세요.";
    if (wrongAnswers && typeof wrongAnswers === 'object' && Object.keys(wrongAnswers).length > 0) {
      const wrongList = Object.values(wrongAnswers);
      const types = wrongList.map((w: any) => w.question?.type || "unknown");
      const prompts = wrongList.map((w: any) => w.question?.prompt || "");
      const targets = wrongList.map((w: any) => w.question?.targetSentence || "");

      weakAreaAnalysisPrompt = `사용자는 다음 질문들을 틀렸습니다:
${wrongList.map((w: any, idx: number) => `- 질문 유형: ${w.question?.type || "unknown"}, 질문: ${w.question?.prompt || ""}, 정답 문장: ${w.question?.targetSentence || ""}`).join("\n")}
이 틀린 문항들을 면밀히 분석하여 어법, 어휘, 순서 배열 중 가장 약한 한 영역을 도출하고 이를 완전 보완하는 레슨 3문항을 지능적으로 생성해 주세요.`;
    }

    const systemInstruction = `당신은 귀엽고 재미있는 아기 올빼미 캐릭터이자 고도의 언어 학습 어시스턴트인 '치리(Chiri)'입니다.
사용자의 틀린 문항 데이터를 기반으로, 오늘 당장 실력을 완벽하게 극복할 수 있도록 맞춤형 피드백과 완전 적합한 보충 연습 레슨 3문항을 생성하세요.
이 레슨은 사용자가 \${languageName}의 약점을 완전히 정복할 수 있도록 구성되어야 합니다.
사용자의 학습 동기는 '\${studyMotivation || "여행 및 일상"}'입니다. 이 점을 감안하여 유용하고 생동감 있는 상황극이나 핵심 문장을 선정하세요.
반드시 한국어로 사용자 분석을 정교하고 정겹게 서술하세요.

질문 유형(type)은 다음 세 가지 중에서 골고루 분배하거나 취약 유형에 집중하여 3문항을 만드세요:
1. 'multiple-choice': 한국어 뜻을 보고 올바른 번역을 객관식 보기 4개 중 고르는 문항
2. 'word-reorder': 8개 이하의 단어 카드들을 순서대로 알맞게 조립하여 문장을 완성하는 문항
3. 'pronunciation': 문장을 큰 소리로 읽고 연습하는 발음 중심 문항

반드시 아래에 명시된 responseSchema 구조를 완벽하게 준수하여 JSON 형태로 응답해 주세요.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: `사용자 정보:
- 학습 대상 언어: \${languageName}
- 학습 동기: \${studyMotivation || "여행 및 일상"}
- 오답 오답 분석 자료: \${weakAreaAnalysisPrompt}

위 정보에 맞는 3문항의 일일 맞춤형 레슨을 한국어 해설과 함께 JSON으로 생성해 주세요.`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: {
              type: Type.STRING,
              description: "추천 레슨의 한글 제목 (예: '어휘 만점: 쇼핑 필수 표현 마스터')"
            },
            subtitle: {
              type: Type.STRING,
              description: "추천 레슨의 한글 소제목 (예: '틀렸던 가격 계산과 단어 패턴 완전 보완')"
            },
            analysis: {
              type: Type.STRING,
              description: "사용자의 취약점 분석 및 치리의 활기찬 응원 메시지 (예: '분석 결과 단어 배열이 아직 조금 어색해 보이시네요! 치리가 특별히 엄선한 이 레슨으로 단번에 마스터해 봐요!')"
            },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  type: { 
                    type: Type.STRING,
                    description: "질문 유형: multiple-choice, word-reorder, pronunciation 중 하나"
                  },
                  prompt: { type: Type.STRING },
                  koreanMeaning: { type: Type.STRING },
                  targetSentence: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "객관식일 경우 보기 4개, 배열일 경우 조립할 단어 조각 5~8개"
                  },
                  answer: { 
                    type: Type.STRING,
                    description: "객관식인 경우 정답 글자 그대로, 배열인 경우 조각들을 띄어쓰기로 합친 완벽한 결과 문장"
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "치리가 알려주는 오답 원인 및 정밀 한글 해설"
                  }
                },
                required: ["id", "type", "prompt", "koreanMeaning", "targetSentence", "options", "answer", "explanation"]
              }
            }
          },
          required: ["title", "subtitle", "analysis", "questions"]
        }
      }
    });

    if (response && response.text) {
      const data = JSON.parse(response.text);
      return res.json(data);
    } else {
      throw new Error("Empty response from Gemini model.");
    }

  } catch (error) {
    console.error("Gemini recommendation generate failed:", error);
    return generateFallbackRecommendation(isChinese, studyMotivation, res);
  }
});

// Helper function for local recommended lesson fallback
function generateFallbackRecommendation(isChinese: boolean, studyMotivation: string, res: any) {
  if (isChinese) {
    return res.json({
      title: "문장 패턴: 기초 어순 콕콕 특강",
      subtitle: "자주 헷갈리는 중국어의 술어와 목적어 위치 정복",
      analysis: "분석 결과, 중국어의 핵심 뼈대인 '주어 + 술어 + 목적어' 어순에서 간혹 헷갈리시는 것 같아요! 🦉 치리가 추천하는 이 특급 패턴 레슨으로 오늘 완벽하게 극복하고 실력을 쑥쑥 키워 보아요!",
      questions: [
        {
          id: "rec-zh-1",
          type: "word-reorder",
          prompt: "단어 카드를 알맞게 배열하여 '나는 커피를 마신다' 중국어 문장을 완성하세요.",
          koreanMeaning: "나는 커피를 마신다",
          targetSentence: "我喝咖啡",
          options: ["我", "喝", "咖啡", "你", "想"],
          answer: "我 喝 咖啡",
          explanation: "중국어는 우리말과 달리 서술어(喝 - 마시다)가 목적어(咖啡 - 커피)보다 먼저 옵니다! 주-술-목 순서를 잊지 마세요!"
        },
        {
          id: "rec-zh-2",
          type: "multiple-choice",
          prompt: "다음 중 '고맙습니다'에 대한 알맞은 중국어 대답은 무엇일까요?",
          koreanMeaning: "천만에요 (별말씀을요)",
          targetSentence: "不客气",
          options: ["谢谢", "不客气", "对不起", "没关系"],
          answer: "不客气",
          explanation: "谢谢(고맙습니다)에 대한 공손한 답은 不客气(천만에요)입니다!"
        },
        {
          id: "rec-zh-3",
          type: "pronunciation",
          prompt: "다음 약속 시간 묻기 문장을 큰 소리로 말해보세요.",
          koreanMeaning: "우리는 몇 시에 만나나요?",
          targetSentence: "我们几点见面",
          options: ["我们", "几점", "见面"],
          answer: "我们几点见面",
          explanation: "几点(몇 시)은 의문사 역할을 하므로 문장 속에 자연스럽게 들어가서 시간을 묻게 됩니다."
        }
      ]
    });
  } else {
    return res.json({
      title: "동사 정복: 빈출 일상 회화 시제 패턴",
      subtitle: "자주 헷갈리는 영어 불규칙 동사 과거형 집중 케어",
      analysis: "분석 결과, 영어 불규칙 동사의 과거 표현에서 아쉬운 오답이 보이네요! 🦉 치리가 특별 제작한 핵심 과거형 문장들로 오늘의 약점을 튼튼한 장점으로 둔갑시켜 볼까요? 가봅시다!",
      questions: [
        {
          id: "rec-en-1",
          type: "word-reorder",
          prompt: "단어 카드를 알맞게 배열하여 '나는 어제 책을 읽었다' 문장을 완성하세요.",
          koreanMeaning: "나는 어제 책을 읽었다",
          targetSentence: "I read a book yesterday",
          options: ["I", "read", "a", "book", "yesterday", "reads", "red"],
          answer: "I read a book yesterday",
          explanation: "read(읽다)의 과거형 형태는 철자가 같지만 발음이 [레드]로 바뀝니다. 어제 일어난 일이므로 read 과거 동사를 씁니다."
        },
        {
          id: "rec-en-2",
          type: "multiple-choice",
          prompt: "다음 중 '나는 오늘 아침에 늦잠을 잤다'의 알맞은 과거 표현은 무엇일까요?",
          koreanMeaning: "나는 오늘 아침에 늦잠을 잤다",
          targetSentence: "I overslept this morning",
          options: ["I oversleep this morning", "I overslept this morning", "I was oversleep this morning", "I overslepted this morning"],
          answer: "I overslept this morning",
          explanation: "oversleep의 과거형은 불규칙 변화 동사로 'overslept'가 정답입니다. overslepted는 올바르지 않은 표현입니다."
        },
        {
          id: "rec-en-3",
          type: "pronunciation",
          prompt: "바이어와의 미팅 약속을 정할 때 쓰는 세련된 표현을 따라 읽어 보세요.",
          koreanMeaning: "제가 언제 방문하는 것이 가장 편하실까요?",
          targetSentence: "When is the most convenient time for me to visit",
          options: ["When", "is", "convenient", "time", "visit"],
          answer: "When is the most convenient time for me to visit",
          explanation: "convenient는 '편리한'이라는 형용사로 상대방의 일정을 배려하며 정중하게 약속을 잡을 때 자주 쓰입니다."
        }
      ]
    });
  }
}

// ----------------------------------------------------
// VITE OR STATIC FILE SERVING
// ----------------------------------------------------
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting server in DEVELOPMENT mode with Vite Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in PRODUCTION mode with static file serving...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chilish server running on http://localhost:${PORT}`);
  });
}

setupServer();
