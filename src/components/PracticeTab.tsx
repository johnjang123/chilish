import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Sparkles, Trophy, RotateCcw, AlertCircle, Mic, CheckCircle2, ChevronRight, Play, Award } from 'lucide-react';
import { UserProfile, Course, Question, WrongAnswerInfo } from '../types';
import BlueOwlMascot from './BlueOwlMascot';

interface PracticeTabProps {
  userProfile: UserProfile;
  course: Course;
  onUpdateProfile: (profile: UserProfile) => void;
  theme: 'light' | 'dark';
}

export default function PracticeTab({ userProfile, course, onUpdateProfile, theme }: PracticeTabProps) {
  const [loading, setLoading] = useState(false);
  const [coachingFeedback, setCoachingFeedback] = useState<string | null>(null);
  const [practiceQuiz, setPracticeQuiz] = useState<Question[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Quiz active state
  const [quizActive, setQuizActive] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [reorderWords, setReorderWords] = useState<string[]>([]);
  const [userSpeechText, setUserSpeechText] = useState("");
  const [isSpeechListening, setIsSpeechListening] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<boolean[]>([]);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isAnswerCorrect, setIsAnswerCorrect] = useState(false);

  // Get wrong answers for the current course
  const allWrongAnswers = userProfile.wrongAnswers ? Object.values(userProfile.wrongAnswers) : [];
  const currentWrongAnswers = allWrongAnswers.filter(item => item.course === course);

  const handleAnalyzeAndGenerateQuiz = async () => {
    if (currentWrongAnswers.length === 0) return;

    setLoading(true);
    setError(null);
    setCoachingFeedback(null);
    setPracticeQuiz(null);

    try {
      const response = await fetch('/api/practice/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          wrongAnswers: currentWrongAnswers,
          course: course
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "서버 통신 실패");
      }

      const data = await response.json();
      setCoachingFeedback(data.coachingFeedback);
      setPracticeQuiz(data.practiceQuiz);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "오답 분석 중 예기치 못한 에러가 발생했습니다. 나중에 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
  };

  const handleClearWrongAnswers = () => {
    const updatedWrongAnswers = { ...userProfile.wrongAnswers };
    currentWrongAnswers.forEach(item => {
      delete updatedWrongAnswers[item.question.id];
    });

    onUpdateProfile({
      ...userProfile,
      wrongAnswers: updatedWrongAnswers
    });

    setCoachingFeedback(null);
    setPracticeQuiz(null);
  };

  // Start review quiz
  const startQuiz = () => {
    if (!practiceQuiz || practiceQuiz.length === 0) return;
    setQuizActive(true);
    setCurrentQuestionIdx(0);
    setQuizScore(0);
    setQuizAnswers([]);
    prepareQuestion(practiceQuiz[0]);
  };

  const prepareQuestion = (q: Question) => {
    setSelectedOption(null);
    setUserSpeechText("");
    setShowExplanation(false);
    
    if (q.type === 'word-reorder') {
      // options are words in randomized order
      setReorderWords([]);
    }
  };

  const handleOptionClick = (option: string) => {
    if (showExplanation) return;
    setSelectedOption(option);
  };

  const handleToggleReorderWord = (word: string, isAdded: boolean) => {
    if (showExplanation) return;
    if (isAdded) {
      setReorderWords(prev => [...prev, word]);
    } else {
      setReorderWords(prev => prev.filter(w => w !== word));
    }
  };

  const handleSpeakPronunciation = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setUserSpeechText(practiceQuiz![currentQuestionIdx].answer);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = course === 'zh' ? 'zh-CN' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setIsSpeechListening(true);
    rec.start();

    rec.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setUserSpeechText(speechToText);
    };

    rec.onerror = (e: any) => {
      console.error("Speech Error:", e);
      setUserSpeechText(practiceQuiz![currentQuestionIdx].answer); // fallback simulation
    };

    rec.onend = () => {
      setIsSpeechListening(false);
    };
  };

  const checkAnswer = () => {
    const q = practiceQuiz![currentQuestionIdx];
    let correct = false;

    const normalize = (str: string) => {
      if (!str) return '';
      return str
        .toLowerCase()
        .replace(/['"‘’“”「」`]/g, '') // Remove standard and smart/curly quotes/backticks
        .replace(/[.,，、。\/#!$%\^&\*;:{}=\-_`~()?？!！]/g, '') // Remove punctuation and commas
        .replace(/\s+/g, '') // Remove all spaces
        .trim();
    };

    if (q.type === 'multiple-choice') {
      correct = selectedOption === q.answer || (selectedOption !== null && normalize(selectedOption) === normalize(q.answer));
    } else if (q.type === 'word-reorder') {
      const formattedAnswer = normalize(q.answer);
      const formattedUser = normalize(reorderWords.join(" "));
      correct = formattedUser === formattedAnswer || reorderWords.join(" ") === q.answer;
    } else if (q.type === 'pronunciation') {
      const normTarget = normalize(q.targetSentence);
      const normSpeech = normalize(userSpeechText);
      const isChinese = course === 'zh';
      if (!normSpeech) {
        correct = false;
      } else if (normSpeech.includes(normTarget) || normTarget.includes(normSpeech)) {
        correct = true;
      } else {
        if (isChinese) {
          const tChars = normTarget.replace(/\s+/g, '');
          const sChars = normSpeech.replace(/\s+/g, '');
          if (tChars.length === 0 || sChars.length === 0) {
            correct = false;
          } else {
            let commonCount = 0;
            const sSet = new Set(sChars.split(''));
            for (const char of tChars) {
              if (sSet.has(char)) commonCount++;
            }
            correct = (commonCount / tChars.length) >= 0.5;
          }
        } else {
          const tWords = normTarget.split(/\s+/).filter(Boolean);
          const sWords = normSpeech.split(/\s+/).filter(Boolean);
          if (tWords.length === 0 || sWords.length === 0) {
            correct = false;
          } else {
            let matchCount = 0;
            const sWordSet = new Set(sWords);
            for (const word of tWords) {
              if (sWordSet.has(word)) matchCount++;
            }
            correct = (matchCount / tWords.length) >= 0.5;
          }
        }
      }
    }

    setIsAnswerCorrect(correct);
    if (correct) {
      setQuizScore(prev => prev + 1);
    }
    setQuizAnswers(prev => [...prev, correct]);
    setShowExplanation(true);
  };

  const nextQuestion = () => {
    if (currentQuestionIdx < practiceQuiz!.length - 1) {
      const nextIdx = currentQuestionIdx + 1;
      setCurrentQuestionIdx(nextIdx);
      prepareQuestion(practiceQuiz![nextIdx]);
    } else {
      // Finished Quiz
      setQuizActive(false);
      
      // Award 25 XP
      const earnedXP = 25;
      const updatedXP = userProfile.xp + earnedXP;
      
      // Auto clear correct items from wrongAnswers
      const updatedWrongAnswers = { ...userProfile.wrongAnswers };
      currentWrongAnswers.forEach(item => {
        delete updatedWrongAnswers[item.question.id];
      });

      onUpdateProfile({
        ...userProfile,
        xp: updatedXP,
        wrongAnswers: updatedWrongAnswers
      });
    }
  };

  const speakAudioPrompt = (text: string) => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = course === 'zh' ? 'zh-CN' : 'en-US';
    synth.speak(utterance);
  };

  // Safe renderer for Markdown coaching report
  const renderCoachingFeedback = (markdown: string) => {
    return markdown.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      if (trimmed.startsWith('### ')) {
        return <h4 key={idx} className="text-base font-black text-blue-600 dark:text-blue-400 mt-4 mb-2">{trimmed.slice(4)}</h4>;
      }
      if (trimmed.startsWith('## ')) {
        return <h3 key={idx} className="text-lg font-black text-blue-600 dark:text-blue-400 mt-5 mb-3">{trimmed.slice(3)}</h3>;
      }
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        return <li key={idx} className="text-sm text-slate-700 dark:text-slate-300 list-disc ml-5 mb-1.5 leading-relaxed">{trimmed.slice(2)}</li>;
      }
      if (trimmed.startsWith('1. ') || trimmed.startsWith('2. ') || trimmed.startsWith('3. ') || trimmed.startsWith('4. ') || trimmed.startsWith('5. ')) {
        return <li key={idx} className="text-sm text-slate-700 dark:text-slate-300 list-decimal ml-5 mb-1.5 leading-relaxed">{trimmed.slice(3)}</li>;
      }
      if (trimmed === '') {
        return <div key={idx} className="h-2" />;
      }
      return <p key={idx} className="text-sm text-slate-700 dark:text-slate-300 mb-2 leading-relaxed">{trimmed}</p>;
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Quiz Workspace View */}
      {quizActive && practiceQuiz && (
        <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-3xl p-6 shadow-xl relative overflow-hidden">
          {/* Header */}
          <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
              <Brain size={14} /> AI 오답 정복 퀴즈
            </span>
            <span className="text-xs font-black text-slate-500">
              {currentQuestionIdx + 1} / {practiceQuiz.length} 문항
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mb-6 overflow-hidden flex">
            {practiceQuiz.map((_, idx) => (
              <div
                key={idx}
                className={`flex-1 h-full border-r border-white dark:border-slate-900 last:border-0 transition-all ${
                  idx < currentQuestionIdx
                    ? quizAnswers[idx] ? 'bg-emerald-500' : 'bg-red-400'
                    : idx === currentQuestionIdx
                    ? 'bg-blue-600 animate-pulse'
                    : 'bg-slate-200 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Prompt Question */}
          <div className="mb-6">
            <div className="text-xs text-slate-400 dark:text-slate-500 mb-1.5">
              {practiceQuiz[currentQuestionIdx].prompt}
            </div>
            <div className="text-lg font-black text-slate-800 dark:text-slate-100 mb-3 flex items-center gap-2">
              <span>{practiceQuiz[currentQuestionIdx].koreanMeaning}</span>
              <button
                onClick={() => speakAudioPrompt(practiceQuiz[currentQuestionIdx].targetSentence)}
                className="p-1.5 rounded-lg bg-blue-50 dark:bg-slate-800 text-blue-600 dark:text-blue-400 hover:scale-105 transition-transform"
                title="발음 듣기"
              >
                🔊
              </button>
            </div>
          </div>

          {/* Render Question Types */}
          <div className="mb-8 min-h-[140px] flex flex-col justify-center">
            {/* Multiple Choice */}
            {practiceQuiz[currentQuestionIdx].type === 'multiple-choice' && (
              <div className="grid grid-cols-1 gap-2.5">
                {practiceQuiz[currentQuestionIdx].options.map((opt, oIdx) => (
                  <button
                    key={oIdx}
                    id={`quiz-option-${oIdx}`}
                    onClick={() => handleOptionClick(opt)}
                    className={`px-5 py-3.5 rounded-2xl border text-left transition-all font-black ${
                      course === 'zh' ? 'text-lg sm:text-xl tracking-wide' : 'text-sm font-bold'
                    } ${
                      selectedOption === opt
                        ? 'bg-blue-500 text-white border-blue-500 shadow-md scale-[1.01]'
                        : 'bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80'
                    }`}
                    disabled={showExplanation}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Word Reorder */}
            {practiceQuiz[currentQuestionIdx].type === 'word-reorder' && (
              <div className="space-y-4">
                {/* Chosen sentence container */}
                <div className="min-h-[50px] p-3 rounded-2xl bg-blue-50/40 dark:bg-slate-850/50 border border-dashed border-blue-200 dark:border-slate-700 flex flex-wrap gap-2 items-center">
                  {reorderWords.length === 0 && (
                    <span className="text-xs text-slate-400">아래 단어들을 터치해 순서대로 배열하세요.</span>
                  )}
                  {reorderWords.map((word, wIdx) => (
                    <button
                      key={wIdx}
                      id={`quiz-reorder-added-${wIdx}`}
                      onClick={() => handleToggleReorderWord(word, false)}
                      className="px-3 py-1.5 bg-blue-600 text-white font-extrabold rounded-xl text-xs hover:bg-blue-700 shadow-sm transition-all"
                      disabled={showExplanation}
                    >
                      {word}
                    </button>
                  ))}
                </div>

                {/* Available options list */}
                <div className="flex flex-wrap gap-2">
                  {practiceQuiz[currentQuestionIdx].options.filter(w => !reorderWords.includes(w)).map((word, oIdx) => (
                    <button
                      key={oIdx}
                      id={`quiz-reorder-avail-${oIdx}`}
                      onClick={() => handleToggleReorderWord(word, true)}
                      className="px-3 py-1.5 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold rounded-xl text-xs shadow-sm transition-all"
                      disabled={showExplanation}
                    >
                      {word}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Pronunciation Practice */}
            {practiceQuiz[currentQuestionIdx].type === 'pronunciation' && (
              <div className="flex flex-col items-center justify-center space-y-4 py-4">
                <div className="px-5 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/50 dark:border-slate-700 text-center">
                  <div className="text-xs text-slate-400 mb-1">큰소리로 따라 읽으세요:</div>
                  <div className="text-xl font-black text-blue-600 dark:text-blue-400 tracking-wide font-mono">
                    {practiceQuiz[currentQuestionIdx].targetSentence}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <button
                    id="quiz-mic-btn"
                    onClick={handleSpeakPronunciation}
                    className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-all shadow-lg ${
                      isSpeechListening
                        ? 'bg-red-500 scale-110 animate-ping'
                        : 'bg-blue-600 hover:bg-blue-700 hover:scale-105'
                    }`}
                    disabled={showExplanation}
                  >
                    <Mic size={24} className={isSpeechListening ? 'animate-bounce' : ''} />
                  </button>
                  <span className="text-xs font-bold text-slate-400">
                    {isSpeechListening ? '말씀하세요... 녹음 중 🎙️' : '마이크를 누르고 말씀해 보세요'}
                  </span>
                </div>

                {userSpeechText && (
                  <div className="text-xs font-black text-slate-600 dark:text-slate-300 mt-2">
                    인식된 문장: <span className="text-blue-600 dark:text-blue-400">"{userSpeechText}"</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Check button / Explanation Panel */}
          <div>
            {!showExplanation ? (
              <button
                id="quiz-check-btn"
                onClick={checkAnswer}
                disabled={
                  (practiceQuiz[currentQuestionIdx].type === 'multiple-choice' && !selectedOption) ||
                  (practiceQuiz[currentQuestionIdx].type === 'word-reorder' && reorderWords.length === 0)
                }
                className={`w-full py-3.5 rounded-2xl font-black text-sm transition-all shadow-md ${
                  ((practiceQuiz[currentQuestionIdx].type === 'multiple-choice' && selectedOption) ||
                  (practiceQuiz[currentQuestionIdx].type === 'word-reorder' && reorderWords.length > 0) ||
                  (practiceQuiz[currentQuestionIdx].type === 'pronunciation'))
                    ? 'bg-blue-600 hover:bg-blue-700 text-white scale-[1.01]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                }`}
              >
                정답 확인하기
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-2xl border flex flex-col gap-3 ${
                  isAnswerCorrect
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40'
                    : 'bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isAnswerCorrect ? (
                    <CheckCircle2 className="text-emerald-500 w-5 h-5" />
                  ) : (
                    <AlertCircle className="text-red-500 w-5 h-5" />
                  )}
                  <span className={`text-sm font-extrabold ${isAnswerCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                    {isAnswerCorrect ? '정답입니다! 너무 잘하셨어요!' : '아쉽지만 틀렸어요! 다시 공부해 볼까요?'}
                  </span>
                </div>

                <div className="text-sm text-slate-700 dark:text-slate-200">
                  <div className="font-extrabold text-[12px] mb-1">정답 문장:</div>
                  <div className={`font-mono bg-white/60 dark:bg-slate-900/60 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800 font-black tracking-wide leading-relaxed ${
                    course === 'zh' ? 'text-2xl sm:text-3xl text-blue-600 dark:text-blue-400' : 'text-lg sm:text-xl text-slate-800 dark:text-slate-100'
                  }`}>
                    {practiceQuiz[currentQuestionIdx].targetSentence}
                  </div>
                </div>

                <button
                  id="quiz-next-btn"
                  onClick={nextQuestion}
                  className="w-full mt-1.5 py-2.5 bg-slate-800 hover:bg-slate-900 dark:bg-blue-600 dark:hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-sm transition-colors"
                >
                  {currentQuestionIdx === practiceQuiz.length - 1 ? '오답 퀴즈 종료 및 보상 받기' : '다음 문제'}
                </button>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Main Study Workspace View */}
      {!quizActive && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left panel: Info & Active Wrong list */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Header / Intro Box */}
            <div className={`p-6 rounded-3xl border relative overflow-hidden ${
              theme === 'dark' ? 'bg-slate-800/40 border-slate-800' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
            }`}>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-blue-50 dark:bg-slate-800 rounded-2xl">
                  <Brain className="text-blue-600 dark:text-blue-400 w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">치리의 AI 오답 교정실 🦉</h2>
                  <p className="text-[11px] text-slate-400">오직 한 명의 학습자를 위한 맞춤 처방</p>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                치리쉬 학습 도중 틀린 문제들이 자동으로 여기에 기록됩니다. 
                치리의 지능형 인공지능 분석기로 약점을 교정하고 특별 제작 복습 퀴즈에 도전해 보세요!
              </p>

              <div className="flex items-center justify-between p-3.5 bg-blue-50/50 dark:bg-slate-800/40 border border-blue-100 dark:border-slate-800 rounded-2xl">
                <div>
                  <div className="text-[10px] text-slate-400 font-bold uppercase">현재 오답 수량</div>
                  <div className="text-lg font-black text-blue-600 dark:text-blue-400">{currentWrongAnswers.length}개 발견됨</div>
                </div>
                {currentWrongAnswers.length > 0 && (
                  <button
                    id="clear-all-wrong-btn"
                    onClick={handleClearWrongAnswers}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-slate-900 border border-red-100 dark:border-red-950/30 hover:bg-red-50 text-red-500 rounded-xl text-xs font-bold transition-all"
                    title="오답 기록 전체 삭제"
                  >
                    <RotateCcw size={12} /> 전체 초기화
                  </button>
                )}
              </div>
            </div>

            {/* List of Incorrect Items */}
            <div className={`p-6 rounded-3xl border ${
              theme === 'dark' ? 'bg-slate-800/40 border-slate-800' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
            }`}>
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-4">오답 누적 기록 ({currentWrongAnswers.length})</h3>

              {currentWrongAnswers.length === 0 ? (
                <div className="flex flex-col items-center text-center py-10">
                  <BlueOwlMascot state="wink" size={80} animate={true} />
                  <p className="text-xs font-extrabold text-slate-800 dark:text-slate-300 mt-4 mb-1">
                    현재 저장된 오답이 없습니다!
                  </p>
                  <p className="text-[11px] text-slate-400 leading-relaxed max-w-[240px]">
                    레슨을 진행하면서 실수하는 문제들이 자동으로 분석 오답 노트에 저장될 거예요. 첫 수업을 들으러 가 볼까요?
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {currentWrongAnswers.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800 rounded-2xl flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 bg-red-50 dark:bg-red-950/30 text-red-500 border border-red-100/40 rounded-lg text-[9px] font-bold uppercase">
                          {item.question.type}
                        </span>
                        <span className="text-[9px] text-slate-400">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="text-xs font-black text-slate-800 dark:text-slate-100 leading-tight">
                        {item.question.koreanMeaning}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 font-extrabold">
                        → {item.question.targetSentence}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Right panel: AI Coach Workspace (Loading, Result coaching, Action button to start quiz) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Action Card trigger */}
            {currentWrongAnswers.length > 0 && !coachingFeedback && !loading && (
              <div className={`p-8 rounded-3xl border text-center flex flex-col items-center justify-center space-y-5 ${
                theme === 'dark' ? 'bg-slate-800/40 border-slate-800' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
              }`}>
                <div className="w-20 h-20 bg-blue-50 dark:bg-slate-800 rounded-full flex items-center justify-center">
                  <BlueOwlMascot state="wink" size={60} animate={true} />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-800 dark:text-slate-100">치리의 맞춤 처방을 처방 받으세요!</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 max-w-sm leading-relaxed">
                    오답 기록 {currentWrongAnswers.length}개에 대한 복합적 피드백 분석 보고서와 오직 나를 위한 특별 맞춤형 5문항 퀴즈를 생성합니다.
                  </p>
                </div>
                <button
                  id="request-ai-coaching-btn"
                  onClick={handleAnalyzeAndGenerateQuiz}
                  className="flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-2xl shadow-md scale-100 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Sparkles size={14} className="animate-spin" /> 치리에게 오답 오딧세이 처방 요청하기
                </button>
              </div>
            )}

            {/* Loading Analysis state */}
            {loading && (
              <div className={`p-8 rounded-3xl border text-center flex flex-col items-center justify-center space-y-6 min-h-[350px] ${
                theme === 'dark' ? 'bg-slate-800/40 border-slate-800' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
              }`}>
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-blue-100 dark:border-slate-800 border-t-blue-600 animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Brain className="text-blue-600 dark:text-blue-400 w-6 h-6 animate-pulse" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">오답 데이터를 정밀 정밀 분석하는 중...</h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed max-w-xs mx-auto">
                    Gemini 인공지능이 회원님의 취약점을 발견하고 처방전과 맞춤형 트레이닝 퀴즈를 맞춤 생성하고 있습니다. 조금만 기다려 주세요!
                  </p>
                </div>
                {/* Reassuring loading prompt messages */}
                <div className="text-[10px] bg-blue-50/50 dark:bg-slate-800/50 px-3 py-1.5 border border-blue-100 dark:border-slate-800 rounded-lg text-blue-600 dark:text-blue-400 font-extrabold animate-pulse">
                  Tip: 말하기 퀴즈를 정답 처리하면 발음 실력이 기하급수적으로 늘어납니다! 🗣️
                </div>
              </div>
            )}

            {/* Error display */}
            {error && (
              <div className={`p-6 rounded-3xl border border-red-100 bg-red-50/30 dark:bg-red-950/10 dark:border-red-900/40 text-center flex flex-col items-center justify-center space-y-3 ${
                theme === 'dark' ? '' : 'shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
              }`}>
                <AlertCircle className="text-red-500 w-8 h-8" />
                <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">에러가 발생했습니다</h4>
                <p className="text-xs text-red-600 dark:text-red-400 leading-relaxed max-w-sm">
                  {error}
                </p>
                <button
                  id="error-retry-btn"
                  onClick={handleAnalyzeAndGenerateQuiz}
                  className="px-4 py-2 bg-slate-800 text-white font-bold text-xs rounded-xl"
                >
                  다시 시도하기
                </button>
              </div>
            )}

            {/* Analysis Result Display */}
            {coachingFeedback && practiceQuiz && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                {/* Custom Practice Quiz trigger Banner */}
                <div className="p-6 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 text-left">
                    <div className="p-3 bg-white/10 rounded-2xl">
                      <Trophy className="text-yellow-300 fill-yellow-300 w-6 h-6 animate-bounce" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black">치리의 AI 비밀 맞춤 퀴즈 준비 완료! 🎁</h4>
                      <p className="text-[11px] text-white/80 mt-1">완료 시 보너스 25 XP 획득 및 취약점 완전 격파</p>
                    </div>
                  </div>
                  <button
                    id="start-practice-quiz-btn"
                    onClick={startQuiz}
                    className="flex items-center gap-1.5 px-4.5 py-2.5 bg-white text-blue-600 font-black text-xs rounded-xl hover:bg-blue-50 active:scale-95 shadow-md transition-all whitespace-nowrap"
                  >
                    <Play size={12} className="fill-blue-600" /> 복습 퀴즈 시작 (5문항)
                  </button>
                </div>

                {/* Coaching feedback document */}
                <div className={`p-6 rounded-3xl border ${
                  theme === 'dark' ? 'bg-slate-800/40 border-slate-800' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
                }`}>
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <Sparkles className="text-yellow-500 fill-yellow-500 w-4 h-4" />
                    <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">치리의 개인 처방 보고서 (AI Tuning Coaching)</h3>
                  </div>

                  <div className="prose prose-slate dark:prose-invert max-w-none">
                    {renderCoachingFeedback(coachingFeedback)}
                  </div>
                </div>

              </motion.div>
            )}

          </div>

        </div>
      )}

    </div>
  );
}
