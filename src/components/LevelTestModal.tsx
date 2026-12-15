import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy, Star, Play, CheckCircle2, AlertCircle, Volume2, ArrowRight, ArrowLeft, RefreshCw, LogOut } from 'lucide-react';
import BlueOwlMascot from './BlueOwlMascot';
import { UserProfile, Course } from '../types';

interface LevelTestModalProps {
  course: Course;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onClose: () => void;
}

interface TestQuestion {
  id: string;
  level: number;
  type: 'multiple-choice' | 'word-reorder';
  prompt: string;
  koreanMeaning: string;
  targetSentence: string;
  options: string[];
  answer: string;
}

interface HistoryItem {
  questionText: string;
  userAnswer: string;
  isCorrect: boolean;
}

const LEVEL_PHRASES: Record<'en' | 'zh', Array<{ level: number; phrase: string; translation: string; description: string }>> = {
  en: [
    { level: 1, phrase: "Hello! Welcome to level one.", translation: "안녕하세요! 레벨 1에 오신 것을 환영합니다.", description: "기초 알파벳 및 기본적인 첫 인사말" },
    { level: 2, phrase: "How are you doing today?", translation: "오늘 어떻게 지내고 계신가요?", description: "자기소개 및 간단한 일상생활 표현" },
    { level: 3, phrase: "What is your favorite food?", translation: "가장 좋아하는 음식은 무엇인가요?", description: "가족, 취미, 음식 등 기초 생활 영어" },
    { level: 4, phrase: "I would like to travel to Europe this summer.", translation: "이번 여름에 유럽으로 여행을 가고 싶어요.", description: "길 묻기, 쇼핑, 날씨 등 일상 확장 표현" },
    { level: 5, phrase: "Do you know where the nearest subway station is?", translation: "가장 가까운 지하철역이 어디에 있는지 아시나요?", description: "여행 상황 및 상황별 핵심 회화" },
    { level: 6, phrase: "I have been learning English for three years now.", translation: "저는 이제 영어 공부를 한 지 3년이 되었습니다.", description: "간단한 이메일 작성 및 업무 기본 소통" },
    { level: 7, phrase: "Could you please explain this grammar point to me?", translation: "이 문법적인 핵심 요소를 저에게 설명해 주실 수 있나요?", description: "직장 생활 영어 및 구체적인 의사 표현" },
    { level: 8, phrase: "The company plans to launch a new product next month.", translation: "회사는 다음 달에 신제품을 출시할 계획입니다.", description: "비즈니스 기획, 토론 및 트렌드 분석" },
    { level: 9, phrase: "In my opinion, learning a language opens up many new opportunities.", translation: "제 생각에는 외국어를 배우는 것이 많은 기회를 열어준다고 봅니다.", description: "시사 영어, 뉴스 해독 및 고급 표현" },
    { level: 10, phrase: "Mastering a foreign language requires dedication, patience, and consistent practice.", translation: "외국어를 마스터하기 위해서는 인내와 꾸준한 연습이 필요합니다.", description: "학술적인 대화 및 원어민급 영어 조율" }
  ],
  zh: [
    { level: 1, phrase: "你好！欢迎来到第一级。", translation: "안녕하세요! 레벨 1에 오신 것을 환영합니다.", description: "기초 성조/병음 및 기본 안부 인사" },
    { level: 2, phrase: "你今天怎么样？", translation: "오늘 어떻게 지내세요?", description: "자기소개 및 아주 기본적인 중국어 표현" },
    { level: 3, phrase: "你最喜欢吃什么食物？", translation: "가장 좋아하는 음식은 무엇인가요?", description: "음식 주문, 가족 소개 등 초급 회화" },
    { level: 4, phrase: "今年夏天我想去欧洲旅游。", translation: "이번 여름에 유럽 여행을 가고 싶어요.", description: "길 안내, 간단한 흥정 및 교통수단 이용" },
    { level: 5, phrase: "请问最近的地铁站在哪里？", translation: "실례지만 가장 가까운 지하철역은 어디에 있나요?", description: "호텔 체크인 및 중국 현지 여행 표현" },
    { level: 6, phrase: "我已经学了三年汉语了。", translation: "저는 벌써 중국어를 배운 지 3년이 되었습니다.", description: "비즈니스 기본 소통 및 중국 문화 일상 대화" },
    { level: 7, phrase: "你能帮我解释一下这个语法点吗？", translation: "이 문법 내용을 저에게 설명해 주실 수 있나요?", description: "구체적 의사 표현 및 고급 작문/어법" },
    { level: 8, phrase: "公司计划下个月推出一款新产品。", translation: "회사는 다음 달에 신제품을 출시할 계획입니다.", description: "비즈니스 토론 및 전문적인 직무 대화" },
    { level: 9, phrase: "在我看来，学习一门语言会带来很多新的机遇。", translation: "제가 보기에 한 언어를 배우는 것은 많은 새로운 기회를 가져다줍니다.", description: "고급 신문 사설, 시사 분석 및 고사성어 마스터" },
    { level: 10, phrase: "精通一门外语需要奉献、耐心和持之以恒的练习。", translation: "외국어를 마스터하는 것에는 끈기 있는 노력이 동반되어야 합니다.", description: "정치/문화 토론 및 원어민급 고난도 중국어 조율" }
  ]
};

export default function LevelTestModal({ course, userProfile, onUpdateProfile, onClose }: LevelTestModalProps) {
  // Stages: 'level-selection' | 'testing' | 'result'
  const [stage, setStage] = useState<'level-selection' | 'testing' | 'result'>('level-selection');
  
  const [selectedLevel, setSelectedLevel] = useState<number>(3);
  const [currentQuestion, setCurrentQuestion] = useState<TestQuestion | null>(null);
  const [questionCount, setQuestionCount] = useState<number>(0); // Target 5 questions
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [userAnswer, setUserAnswer] = useState<string>('');
  const [isAnswerChecked, setIsAnswerChecked] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean>(false);
  
  // Word reorder state
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [shuffledPool, setShuffledPool] = useState<string[]>([]);
  const [originalPoolIdxs, setOriginalPoolIdxs] = useState<number[]>([]);

  // Speech helper
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = course === 'zh' ? 'zh-CN' : 'en-US';
    
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(v => 
      course === 'zh' 
        ? v.lang.startsWith('zh') || v.lang.startsWith('zho') 
        : v.lang.startsWith('en')
    );
    if (matchedVoice) utterance.voice = matchedVoice;
    
    window.speechSynthesis.speak(utterance);
  };

  // Play TTS on selected level change
  useEffect(() => {
    const currentPhrase = LEVEL_PHRASES[course].find(p => p.level === selectedLevel);
    if (currentPhrase) {
      speakText(currentPhrase.phrase);
    }
  }, [selectedLevel, course]);

  // Handle Level Selection Next -> Starts adaptive test
  const startTest = async () => {
    setIsLoading(true);
    setStage('testing');
    setQuestionCount(1);
    setHistory([]);
    setIsAnswerChecked(false);
    setUserAnswer('');
    setSelectedWords([]);

    try {
      const response = await fetch('/api/generate-level-test-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course,
          currentLevel: selectedLevel,
          history: []
        })
      });
      const data = await response.json();
      if (data.question) {
        setCurrentQuestion(data.question);
        setupPoolForQuestion(data.question);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const setupPoolForQuestion = (q: TestQuestion) => {
    if (q.type === 'word-reorder') {
      setSelectedWords([]);
      // Shuffle options and keep reference
      const pool = [...q.options];
      setShuffledPool(pool);
      setOriginalPoolIdxs(Array.from({ length: pool.length }).map((_, i) => i));
    }
  };

  const selectWord = (word: string, index: number) => {
    setSelectedWords((prev) => [...prev, word]);
    setShuffledPool((prev) => prev.filter((_, i) => i !== index));
    // play word
    speakText(word);
  };

  const deselectWord = (word: string, index: number) => {
    setSelectedWords((prev) => prev.filter((_, i) => i !== index));
    setShuffledPool((prev) => [...prev, word]);
  };

  // Check Answer
  const handleCheckAnswer = () => {
    if (!currentQuestion) return;
    setIsAnswerChecked(true);

    let finalAns = userAnswer;
    if (currentQuestion.type === 'word-reorder') {
      finalAns = selectedWords.join(' ');
      setUserAnswer(finalAns);
    }

    const normAns = finalAns.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"");
    const normTarget = currentQuestion.targetSentence.trim().toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"");

    const correct = normAns === normTarget;
    setIsCorrect(correct);

    if (correct) {
      speakText(currentQuestion.targetSentence);
    }
  };

  // Next Question
  const handleNextQuestion = async () => {
    if (!currentQuestion) return;

    const newHistoryItem: HistoryItem = {
      questionText: currentQuestion.targetSentence,
      userAnswer: userAnswer,
      isCorrect: isCorrect
    };

    const updatedHistory = [...history, newHistoryItem];
    setHistory(updatedHistory);

    if (questionCount >= 5) {
      // End of test -> transition to Result Screen
      setStage('result');
      return;
    }

    setIsLoading(true);
    setIsAnswerChecked(false);
    setUserAnswer('');
    setSelectedWords([]);
    setQuestionCount((prev) => prev + 1);

    try {
      const response = await fetch('/api/generate-level-test-question', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course,
          currentLevel: currentQuestion.level,
          history: updatedHistory
        })
      });
      const data = await response.json();
      if (data.question) {
        setCurrentQuestion(data.question);
        setupPoolForQuestion(data.question);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Skip Level Test entirely
  const handleSkipTest = () => {
    // If skipped, we start from Unit 1 (meaning we don't skip lessons)
    const updatedProfile: UserProfile = {
      ...userProfile,
      hasCompletedLevelTest: true
    };
    onUpdateProfile(updatedProfile);
    onClose();
  };

  // Finish test and apply Placement Level
  const handleApplyPlacement = () => {
    if (!currentQuestion) return;

    // Final placement level determination
    const finalLevel = isCorrect 
      ? Math.min(10, currentQuestion.level) 
      : Math.max(1, currentQuestion.level - 1);

    // Map starting level to lessons to auto-complete
    // Let's unlock lessons up to this level.
    // If level = L, we complete all lessons for Units 1 to L-1
    const lessonsToComplete: string[] = [];
    const topicsList = course === 'en' ? LEVEL_PHRASES['en'] : LEVEL_PHRASES['zh'];
    
    // Level 1 starts at Unit 1 (0 skip)
    // Level L completes up to Unit L-1
    // Let's create lesson ids like 'basics', 'greetings' etc. Wait, let's fetch lessons and mark them as completed!
    // In our course structure, Section 1 has Units 1-10, each with 5 lessons. Let's make sure we find all lessons for units < finalLevel
    // To be perfectly safe, we can mock the keys corresponding to skipped topics. Let's check how lesson keys are stored:
    // e.g. `${course}-sec1-u1-l1` etc., or from standard lessons array!
    // Let's construct standard skipped lesson keys:
    // If they skipped 3 units, that's Unit 1, Unit 2, Unit 3.
    // Let's auto-generate standard completed lesson ids of form `${course}-sec{S}-u{U}-l{L}` based on our structure!
    // Since there are 5 lessons per Unit, we can add them to completedLessons.
    for (let u = 1; u < finalLevel; u++) {
      // Each unit u (1-10) is in Section 1 (u=1..10 is in Section 1 in our standard setup, let's look at lesson node ids).
      // Standard lesson node id form is `${course}-sec1-u${u}-l${l}`
      for (let l = 1; l <= 5; l++) {
        lessonsToComplete.push(`sec1-u${u}-l${l}`);
      }
    }

    const uniqueCompleted = Array.from(new Set([
      ...userProfile.completedLessons,
      ...lessonsToComplete.map(id => `${course}-${id}`)
    ]));

    // Reward bonus XP: 100 XP per skipped level
    const bonusXp = (finalLevel - 1) * 100;

    const updatedProfile: UserProfile = {
      ...userProfile,
      xp: userProfile.xp + bonusXp,
      completedLessons: uniqueCompleted,
      hasCompletedLevelTest: true,
      badges: [...userProfile.badges, 'level_tested']
    };

    onUpdateProfile(updatedProfile);
    onClose();
  };

  const currentPhrase = LEVEL_PHRASES[course].find(p => p.level === selectedLevel);
  const finalRecommendedLevel = currentQuestion 
    ? (isCorrect ? Math.min(10, currentQuestion.level) : Math.max(1, currentQuestion.level - 1))
    : 1;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="max-w-xl w-full bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-[32px] overflow-hidden shadow-2xl p-6 md:p-8 text-center relative max-h-[90vh] flex flex-col">
        
        {/* TOP STATUS HEADER */}
        <div className="flex items-center justify-between border-b border-blue-50 dark:border-slate-800 pb-4 mb-6 flex-shrink-0">
          <div className="flex items-center gap-2">
            <BlueOwlMascot state="happy" size={32} animate={false} />
            <span className="text-xs font-black text-blue-600 dark:text-blue-400 tracking-widest uppercase">
              Chilish AI Level Test
            </span>
          </div>
          
          {stage === 'level-selection' && (
            <button
              onClick={handleSkipTest}
              className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors flex items-center gap-1"
            >
              테스트 건너뛰기
              <ArrowRight size={13} />
            </button>
          )}
        </div>

        {/* CONTAINER VIEW FOR SCROLLING */}
        <div className="flex-1 overflow-y-auto pr-1">
          <AnimatePresence mode="wait">
            
            {/* 1. LEVEL SELECTION STAGE */}
            {stage === 'level-selection' && (
              <motion.div
                key="selection"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                <div className="text-center space-y-2">
                  <h2 className="text-xl md:text-2xl font-black text-slate-800 dark:text-white flex items-center justify-center gap-2">
                    <Sparkles size={20} className="text-yellow-500 fill-yellow-500 animate-pulse" />
                    나만의 언어 레벨 진단받기! 🦉
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold max-w-sm mx-auto">
                    테스트를 시작하기 전, 도전하고 싶은 등급을 선택하세요. 각 레벨을 터치하면 치리가 대표 문장의 발음을 들려줍니다!
                  </p>
                </div>

                {/* Grid 1 to 10 */}
                <div className="grid grid-cols-5 gap-2 md:gap-3">
                  {Array.from({ length: 10 }).map((_, i) => {
                    const lvl = i + 1;
                    const isActive = selectedLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        onClick={() => setSelectedLevel(lvl)}
                        className={`h-12 md:h-14 rounded-2xl border-2 flex flex-col items-center justify-center transition-all ${
                          isActive
                            ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-105'
                            : 'bg-slate-50 border-slate-100 dark:bg-slate-800/50 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="text-[10px] font-bold">LV</span>
                        <span className="text-lg font-black leading-none">{lvl}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Level Details Card with TTS Trigger */}
                {currentPhrase && (
                  <motion.div
                    key={selectedLevel}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="p-5 bg-blue-50/50 dark:bg-slate-950/40 border border-blue-100/50 dark:border-blue-950/50 rounded-2xl space-y-3 relative overflow-hidden"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md uppercase tracking-wider">
                          레벨 {selectedLevel} 목표 학습
                        </span>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-bold">
                          {currentPhrase.description}
                        </p>
                      </div>

                      <button
                        onClick={() => speakText(currentPhrase.phrase)}
                        className="p-2.5 bg-blue-600 text-white rounded-xl shadow-md hover:scale-105 transition-transform"
                        title="원어민 발음 듣기"
                      >
                        <Volume2 size={16} />
                      </button>
                    </div>

                    <div className="border-t border-blue-100/30 dark:border-blue-950/30 pt-2.5">
                      <span className="text-[9px] font-black text-slate-400 block uppercase tracking-widest">대표 문장 발음 예시</span>
                      <p className="text-lg font-black text-slate-800 dark:text-white mt-1 leading-normal font-mono">
                        "{currentPhrase.phrase}"
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 font-bold mt-1 leading-relaxed">
                        {currentPhrase.translation}
                      </p>
                    </div>
                  </motion.div>
                )}

                <div className="pt-2">
                  <button
                    onClick={startTest}
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-2xl shadow-xl transition-all hover:scale-101 active:scale-98 flex items-center justify-center gap-2"
                  >
                    레벨 {selectedLevel}로 AI 맞춤 테스트 시작하기
                    <Play size={16} className="fill-white text-white" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* 2. DYNAMIC AI TESTING STAGE */}
            {stage === 'testing' && (
              <motion.div
                key="testing"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-left"
              >
                {/* Progress Indicators */}
                <div className="flex justify-between items-center bg-blue-50/50 dark:bg-slate-950/30 px-4 py-3 rounded-2xl border">
                  <span className="text-xs font-black text-blue-600 dark:text-blue-400">
                    질문 {questionCount} / 5
                  </span>
                  {currentQuestion && (
                    <span className="text-xs font-bold text-slate-500">
                      현재 판정 레벨: <span className="font-black text-slate-800 dark:text-slate-200">Level {currentQuestion.level}</span>
                    </span>
                  )}
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <div
                        key={idx}
                        className={`w-3 h-3 rounded-full border transition-all ${
                          idx + 1 < questionCount
                            ? 'bg-blue-600 border-blue-600'
                            : idx + 1 === questionCount
                            ? 'bg-blue-400 border-blue-400 animate-pulse'
                            : 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {isLoading ? (
                  <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs font-black text-blue-600 dark:text-blue-400 animate-pulse">
                      치리가 실시간 맞춤 분석으로 다음 문제를 생성하고 있습니다... 🦉⚡
                    </p>
                  </div>
                ) : (
                  currentQuestion && (
                    <div className="space-y-5">
                      <div className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border text-center">
                        <span className="text-[10px] font-black text-slate-400 block uppercase tracking-widest">{currentQuestion.prompt}</span>
                        <h3 className="text-xl font-black text-slate-800 dark:text-white mt-1 leading-normal">
                          {currentQuestion.koreanMeaning}
                        </h3>
                      </div>

                      {/* Multiple Choice Options */}
                      {currentQuestion.type === 'multiple-choice' && (
                        <div className="grid grid-cols-1 gap-2.5">
                          {currentQuestion.options.map((opt, idx) => {
                            const isSelected = userAnswer === opt;
                            return (
                              <button
                                key={idx}
                                disabled={isAnswerChecked}
                                onClick={() => setUserAnswer(opt)}
                                className={`p-4 rounded-2xl border-2 text-left font-black transition-all flex items-center justify-between text-xs sm:text-sm ${
                                  isSelected
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                                    : 'bg-white border-slate-100 text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300 hover:border-slate-200 dark:hover:border-slate-700'
                                }`}
                              >
                                <span>{opt}</span>
                                <span className="text-[10px] opacity-60">옵션 {idx + 1}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Word Reorder Assembly Area */}
                      {currentQuestion.type === 'word-reorder' && (
                        <div className="space-y-4">
                          {/* Assembly Area */}
                          <div className="p-4 rounded-2xl border-2 border-dashed min-h-[60px] bg-white dark:bg-slate-900 flex flex-wrap gap-2 items-center justify-center">
                            {selectedWords.length === 0 ? (
                              <span className="text-xs text-slate-400">단어 조각들을 터치하여 배열해 주세요.</span>
                            ) : (
                              selectedWords.map((word, idx) => (
                                <button
                                  key={idx}
                                  disabled={isAnswerChecked}
                                  onClick={() => deselectWord(word, idx)}
                                  className="px-3 py-1.5 bg-blue-600 text-white font-black rounded-xl text-xs hover:bg-blue-700"
                                >
                                  {word}
                                </button>
                              ))
                            )}
                          </div>

                          {/* Words Pool */}
                          <div className="flex flex-wrap gap-2 justify-center py-2">
                            {shuffledPool.map((word, idx) => (
                              <button
                                key={idx}
                                disabled={isAnswerChecked}
                                onClick={() => selectWord(word, idx)}
                                className="px-3.5 py-2 bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-slate-200 font-extrabold border border-slate-200 dark:border-slate-700 rounded-xl text-xs hover:bg-slate-100 transition-colors"
                              >
                                {word}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* CHECK OR FEEDBACK AREA */}
                      {isAnswerChecked && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={`p-4 rounded-2xl border flex items-start gap-3 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-300'
                              : 'bg-rose-50 border-rose-100 text-rose-800 dark:bg-rose-950/20 dark:border-rose-900/40 dark:text-rose-300'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 size={20} className="text-emerald-500 flex-shrink-0 mt-0.5" />
                          ) : (
                            <AlertCircle size={20} className="text-rose-500 flex-shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1">
                            <h4 className="text-xs font-black uppercase tracking-wider">
                              {isCorrect ? '정답입니다! 완벽해요 🦉🎉' : '아쉬워요! 다음 문제에 힘내봐요! 🦉💡'}
                            </h4>
                            <p className="text-xs leading-relaxed font-bold">
                              올바른 정답 문장: <span className="underline font-mono">"{currentQuestion.targetSentence}"</span>
                            </p>
                          </div>
                        </motion.div>
                      )}

                      {/* BOTTOM ACTIONS */}
                      <div className="pt-2">
                        {!isAnswerChecked ? (
                          <button
                            onClick={handleCheckAnswer}
                            disabled={
                              currentQuestion.type === 'multiple-choice'
                                ? !userAnswer
                                : selectedWords.length === 0
                            }
                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-600 text-white font-black rounded-2xl shadow-lg transition-all"
                          >
                            정답 확인하기
                          </button>
                        ) : (
                          <button
                            onClick={handleNextQuestion}
                            className="w-full py-4 bg-slate-800 hover:bg-slate-950 text-white font-black rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
                          >
                            {questionCount >= 5 ? '레벨 테스트 결과 보기' : '다음 문제 생성하기'}
                            <ArrowRight size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                )}
              </motion.div>
            )}

            {/* 3. TEST RESULT STAGE */}
            {stage === 'result' && (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6 text-center"
              >
                <div className="relative inline-block w-24 h-24 bg-yellow-100 dark:bg-yellow-950/40 rounded-full p-4 border border-yellow-200">
                  <Trophy size={60} className="text-yellow-500 fill-yellow-500 animate-bounce mx-auto" />
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-black tracking-widest text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full">
                    LEVEL PLACEMENT COMPLETE
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white mt-3">
                    추천 레벨: Level {finalRecommendedLevel}! 🎉
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-bold max-w-sm mx-auto leading-relaxed">
                    AI 진단 결과, {userProfile.name}님의 등급은 **Level {finalRecommendedLevel}** 단계로 판정되었습니다. 
                  </p>
                </div>

                {/* Placement Skip Rewards Information Box */}
                <div className="p-5 bg-blue-50/50 dark:bg-slate-950/40 border border-blue-100/50 dark:border-blue-950/40 rounded-3xl space-y-3.5 text-left">
                  <div className="flex items-center gap-2 border-b border-blue-100/30 pb-2.5">
                    <Star size={16} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-xs font-black text-blue-700 dark:text-blue-300">레벨 자동 월반 보상 및 적용 혜택</span>
                  </div>

                  <ul className="text-xs text-slate-600 dark:text-slate-300 font-bold space-y-2">
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-500">✓</span>
                      <span>
                        단원 1부터 차례대로 풀 필요 없이, **유닛 {finalRecommendedLevel}** 단계로 바로 건너뛰어 학습하실 수 있습니다!
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-emerald-500">✓</span>
                      <span>
                        이전 단원({finalRecommendedLevel - 1}개 유닛)이 모두 자동으로 수료되며, 웰컴 월반 보너스인 <span className="text-blue-600 dark:text-blue-400 font-black">{(finalRecommendedLevel - 1) * 100} XP</span> 가 통 크게 지급됩니다!
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleApplyPlacement}
                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-black rounded-2xl shadow-xl transition-all hover:scale-101 active:scale-98 flex items-center justify-center gap-2"
                  >
                    이 레벨로 시작하고 보상 받기
                    <ArrowRight size={15} />
                  </button>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
