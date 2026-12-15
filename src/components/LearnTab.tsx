import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  MessageCircle,
  Coffee,
  Heart,
  Volume2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  ChevronRight,
  X,
  Lock,
  Globe,
  Mic,
  Award,
  ChevronDown,
  VolumeX,
  Headphones,
  Flame
} from 'lucide-react';
import { Course, SectionNode, UnitNode, LessonNode, Question, UserProfile, ThemeMode } from '../types';
import BlueOwlMascot from './BlueOwlMascot';
import CelebrationModal from './CelebrationModal';
import SpecialRoleplayRoom from './SpecialRoleplayRoom';

interface LearnTabProps {
  course: Course;
  userProfile: UserProfile;
  onUpdateProfile: (updated: UserProfile) => void;
  sections: SectionNode[];
  theme: ThemeMode;
}

export default function LearnTab({
  course,
  userProfile,
  onUpdateProfile,
  sections,
  theme,
}: LearnTabProps) {
  // Navigation states
  const [selectedSectionIdx, setSelectedSectionIdx] = useState(0);
  const [activeLesson, setActiveLesson] = useState<LessonNode | null>(null);
  
  // Lesson quiz execution states
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [progress, setProgress] = useState(0);
  
  // Reorder exercise state
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [shuffledPool, setShuffledPool] = useState<string[]>([]);
  
  // Multiple choice state
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Pronunciation practice state
  const [userSpeechText, setUserSpeechText] = useState('');
  const [isSpeechListening, setIsSpeechListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  
  // Answer checking states
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [mascotState, setMascotState] = useState<'neutral' | 'happy' | 'sad' | 'wink' | 'celebrate'>('neutral');
  
  // Native speaker accent settings
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);

  // Confirmation on quit modal
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);
  
  // Lesson status
  const [lessonState, setLessonState] = useState<'quiz' | 'failed' | 'completed' | null>(null);
  const [showVocabIntro, setShowVocabIntro] = useState(false);
  const [showCelebrationModal, setShowCelebrationModal] = useState(false);
  const [selectedRoleplayUnit, setSelectedRoleplayUnit] = useState<number | null>(null);

  // New immersive features
  const [streakMessage, setStreakMessage] = useState('');
  const [autoPlayVoice, setAutoPlayVoice] = useState(true);

  // Recommended Lesson states
  interface RecommendationData {
    title: string;
    subtitle: string;
    analysis: string;
    questions: Question[];
  }
  const [recommendation, setRecommendation] = useState<RecommendationData | null>(null);
  const [isRecLoading, setIsRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  // Chiri's Special Explanation Immersive States
  const [isExplaining, setIsExplaining] = useState(false);
  const [showSpecialExplanation, setShowSpecialExplanation] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [aiSimilarQuestion, setAiSimilarQuestion] = useState<Question | null>(null);
  const [selectedSimilarOption, setSelectedSimilarOption] = useState<string | null>(null);
  const [selectedSimilarWords, setSelectedSimilarWords] = useState<string[]>([]);
  const [shuffledSimilarPool, setShuffledSimilarPool] = useState<string[]>([]);
  const [isSimilarAnswerChecked, setIsSimilarAnswerChecked] = useState(false);
  const [isSimilarCorrect, setIsSimilarCorrect] = useState<boolean | null>(null);
  const [userSimilarSpeechText, setUserSimilarSpeechText] = useState('');
  const [isSimilarSpeechListening, setIsSimilarSpeechListening] = useState(false);
  const [similarSpeechError, setSimilarSpeechError] = useState<string | null>(null);

  // Core Speak Text (Text-to-Speech)
  const speakText = (text: string, voiceOpts?: { pitch?: number; rate?: number; lang?: string }) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      // Remove Chinese Pinyin annotations in parenthesis if any
      const cleanText = text.replace(/\([^)]*\)/g, '').trim();
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = voiceOpts?.lang || (course === 'en' ? 'en-US' : 'zh-CN');
      utterance.pitch = voiceOpts?.pitch ?? 1.0;
      utterance.rate = voiceOpts?.rate ?? 0.85;
      
      window.speechSynthesis.speak(utterance);
    }
  };

  // Simulate multiple accents/speakers (발음 듣기 창)
  const listenToOtherSpeaker = (speakerId: string, sentence: string) => {
    setActiveSpeaker(speakerId);
    
    // Custom voice profiles
    let options = { pitch: 1.0, rate: 0.85, lang: course === 'en' ? 'en-US' : 'zh-CN' };
    
    if (speakerId === 'sophia') {
      options = { pitch: 1.15, rate: 0.9, lang: course === 'en' ? 'en-US' : 'zh-CN' };
    } else if (speakerId === 'david') {
      options = { pitch: 0.85, rate: 0.8, lang: course === 'en' ? 'en-GB' : 'zh-HK' };
    } else if (speakerId === 'james') {
      options = { pitch: 0.95, rate: 0.9, lang: course === 'en' ? 'en-AU' : 'zh-CN' };
    } else if (speakerId === 'sarah') {
      options = { pitch: 1.05, rate: 0.75, lang: course === 'en' ? 'en-CA' : 'zh-TW' };
    }

    speakText(sentence, options);

    setTimeout(() => {
      setActiveSpeaker(null);
    }, 2000);
  };

  // Start a lesson
  const startLesson = (lesson: LessonNode) => {
    setActiveLesson(lesson);
    setCurrentQuestionIndex(0);
    setHearts(3);
    setProgress(0);
    setMascotState('neutral');
    setIsAnswerChecked(false);
    setSelectedWords([]);
    setSelectedOption(null);
    setUserSpeechText('');
    setSpeechError(null);
    setShowQuitConfirm(false);

    // We now enable pre-lesson study preview for all lessons to boost confidence!
    setShowVocabIntro(true);
    setLessonState('quiz');
  };

  // Start Gemini recommended lesson
  const startRecommendedLesson = (recLesson: LessonNode) => {
    setActiveLesson(recLesson);
    setCurrentQuestionIndex(0);
    setHearts(3);
    setProgress(0);
    setMascotState('neutral');
    setIsAnswerChecked(false);
    setSelectedWords([]);
    setSelectedOption(null);
    setUserSpeechText('');
    setSpeechError(null);
    setShowQuitConfirm(false);
    setShowVocabIntro(false); // Recommended lessons skip study preview to practice instantly!
    setLessonState('quiz');
  };

  // Fetch daily custom recommendation (Cached per day and course)
  useEffect(() => {
    const fetchRecommendation = async () => {
      setIsRecLoading(true);
      setRecError(null);
      try {
        const todayStr = new Date().toISOString().slice(0, 10);
        const cacheKey = `chilish_rec_${course}_${todayStr}`;
        const cached = localStorage.getItem(cacheKey);
        
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (parsed && parsed.title && parsed.questions && parsed.questions.length > 0) {
              setRecommendation(parsed);
              setIsRecLoading(false);
              return;
            }
          } catch (e) {
            console.warn("Cached recommendation is invalid. Re-fetching...");
          }
        }
        
        const res = await fetch('/api/gemini/recommendation', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            course: course,
            studyMotivation: userProfile.studyMotivation || "여행 및 일상 소통",
            wrongAnswers: userProfile.wrongAnswers || {}
          })
        });
        
        if (!res.ok) {
          throw new Error("서버로부터 맞춤 추천 레슨을 가져오지 못했습니다.");
        }
        
        const data = await res.json();
        if (data && data.title && data.questions) {
          setRecommendation(data);
          localStorage.setItem(cacheKey, JSON.stringify(data));
        } else {
          throw new Error("올바른 추천 데이터 형식이 아닙니다.");
        }
      } catch (err: any) {
        console.error("Failed to load recommendation:", err);
        setRecError(err.message || "추천 레슨을 불러오는 중 오류가 발생했습니다.");
      } finally {
        setIsRecLoading(false);
      }
    };
    
    fetchRecommendation();
  }, [course, userProfile.wrongAnswers, userProfile.studyMotivation]);

  const startWrongAnswersPractice = () => {
    const wrongList = Object.values(userProfile.wrongAnswers || {})
      .filter(item => item.course === course)
      .map(item => item.question);

    if (wrongList.length === 0) return;

    const practiceLesson: LessonNode = {
      id: 'wrong-answers-practice',
      title: '오답 노트 재도전 📝',
      subtitle: '틀렸던 문제들을 완벽하게 정복해 봅시다!',
      icon: 'Brain',
      xpReward: wrongList.length * 5,
      questions: wrongList
    };

    setActiveLesson(practiceLesson);
    setCurrentQuestionIndex(0);
    setHearts(3);
    setProgress(0);
    setMascotState('neutral');
    setIsAnswerChecked(false);
    setSelectedWords([]);
    setSelectedOption(null);
    setUserSpeechText('');
    setSpeechError(null);
    setShowQuitConfirm(false);
    setShowVocabIntro(false); // Direct retry for wrong answers
    setLessonState('quiz');
  };

  // Initialize a question
  const initQuestion = (question: Question) => {
    setIsAnswerChecked(false);
    setSelectedOption(null);
    setSelectedWords([]);
    setUserSpeechText('');
    setSpeechError(null);
    setMascotState('neutral');

    // Reset Special Explanation states
    setIsExplaining(false);
    setShowSpecialExplanation(false);
    setAiExplanation(null);
    setAiSimilarQuestion(null);
    setSelectedSimilarOption(null);
    setSelectedSimilarWords([]);
    setShuffledSimilarPool([]);
    setIsSimilarAnswerChecked(false);
    setIsSimilarCorrect(null);
    setUserSimilarSpeechText('');
    setIsSimilarSpeechListening(false);
    setSimilarSpeechError(null);

    if (question.type === 'word-reorder') {
      const shuffled = [...question.options].sort(() => Math.random() - 0.5);
      setShuffledPool(shuffled);
    }

    // Auto voice output on question load
    setTimeout(() => {
      if (autoPlayVoice) {
        speakText(question.targetSentence);
      }
    }, 450);
  };

  // Fetch Chiri's AI Special Explanation and Similar practice question
  const fetchSpecialExplanation = async () => {
    setIsExplaining(true);
    setShowSpecialExplanation(true);
    setAiExplanation(null);
    setAiSimilarQuestion(null);
    
    const currentQ = activeLesson ? activeLesson.questions[currentQuestionIndex] : null;
    if (!currentQ) {
      setIsExplaining(false);
      return;
    }
    
    let answerText = '';
    if (currentQ.type === 'multiple-choice') {
      answerText = selectedOption || '';
    } else if (currentQ.type === 'word-reorder') {
      answerText = course === 'zh' ? selectedWords.join('').trim() : selectedWords.join(' ').trim();
    } else if (currentQ.type === 'pronunciation') {
      answerText = userSpeechText || '';
    }

    try {
      const res = await fetch('/api/explain-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQ,
          userAnswer: answerText,
          course: course
        })
      });
      if (!res.ok) throw new Error('Failed to fetch explanation');
      const data = await res.json();
      
      setAiExplanation(data.explanation);
      if (data.similarQuestion) {
        setAiSimilarQuestion(data.similarQuestion);
        if (data.similarQuestion.type === 'word-reorder') {
          setShuffledSimilarPool([...data.similarQuestion.options]);
        }
      }
    } catch (err) {
      console.error(err);
      setAiExplanation('죄송합니다. 치리가 특별 해설을 준비하는 중 깜빡 잠에 빠졌습니다! 🦉💤 다시 한번 클릭해 주시겠어요?');
    } finally {
      setIsExplaining(false);
    }
  };

  // Similar Question Handlers
  const selectSimilarWord = (word: string, index: number) => {
    if (isSimilarAnswerChecked) return;
    setSelectedSimilarWords([...selectedSimilarWords, word]);
    const newPool = [...shuffledSimilarPool];
    newPool.splice(index, 1);
    setShuffledSimilarPool(newPool);
  };

  const deselectSimilarWord = (word: string, index: number) => {
    if (isSimilarAnswerChecked) return;
    const newChosen = [...selectedSimilarWords];
    newChosen.splice(index, 1);
    setSelectedSimilarWords(newChosen);
    setShuffledSimilarPool([...shuffledSimilarPool, word]);
  };

  const startSimilarSpeechRecognition = () => {
    if (!aiSimilarQuestion) return;
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setSimilarSpeechError("이 브라우저에서는 음성 인식(SpeechRecognition)을 지원하지 않습니다. 시뮬레이터로 통과합니다.");
      setUserSimilarSpeechText(aiSimilarQuestion.targetSentence);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = course === 'zh' ? 'zh-CN' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setIsSimilarSpeechListening(true);
    setSimilarSpeechError(null);
    rec.start();

    rec.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setUserSimilarSpeechText(speechToText);
    };

    rec.onerror = (e: any) => {
      console.error("Speech Recognition Error:", e);
      setSimilarSpeechError("음성 입력 중 오류가 발생했습니다. 다시 시도해 주세요.");
      setUserSimilarSpeechText(aiSimilarQuestion.targetSentence); // fallback pass
    };

    rec.onend = () => {
      setIsSimilarSpeechListening(false);
    };
  };

  const checkSimilarAnswer = () => {
    if (!aiSimilarQuestion) return;
    let userAns = '';

    if (aiSimilarQuestion.type === 'multiple-choice') {
      userAns = selectedSimilarOption || '';
    } else if (aiSimilarQuestion.type === 'word-reorder') {
      userAns = course === 'zh' ? selectedSimilarWords.join('').trim() : selectedSimilarWords.join(' ').trim();
    } else if (aiSimilarQuestion.type === 'pronunciation') {
      userAns = userSimilarSpeechText;
    }

    const normalize = (str: string) => {
      if (!str) return '';
      return str
        .toLowerCase()
        .replace(/['"‘’“”「」`]/g, '')
        .replace(/[.,，、。\/#!$%\^&\*;:{}=\-_`~()?？!！]/g, '')
        .replace(/\s+/g, '')
        .trim();
    };

    let isSimilarUserCorrect = false;

    if (aiSimilarQuestion.type === 'pronunciation') {
      const normTarget = normalize(aiSimilarQuestion.targetSentence);
      const normSpeech = normalize(userAns);
      const isChinese = course === 'zh';
      if (!normSpeech) {
        isSimilarUserCorrect = false;
      } else if (normSpeech.includes(normTarget) || normTarget.includes(normSpeech)) {
        isSimilarUserCorrect = true;
      } else {
        if (isChinese) {
          const tChars = normTarget.replace(/\s+/g, '');
          const sChars = normSpeech.replace(/\s+/g, '');
          if (tChars.length === 0 || sChars.length === 0) {
            isSimilarUserCorrect = false;
          } else {
            let commonCount = 0;
            const sSet = new Set(sChars.split(''));
            for (const char of tChars) {
              if (sSet.has(char)) commonCount++;
            }
            isSimilarUserCorrect = (commonCount / tChars.length) >= 0.5;
          }
        } else {
          const tWords = normTarget.split(/\s+/).filter(Boolean);
          const sWords = normSpeech.split(/\s+/).filter(Boolean);
          if (tWords.length === 0 || sWords.length === 0) {
            isSimilarUserCorrect = false;
          } else {
            let matchCount = 0;
            const sWordSet = new Set(sWords);
            for (const word of tWords) {
              if (sWordSet.has(word)) matchCount++;
            }
            isSimilarUserCorrect = (matchCount / tWords.length) >= 0.5;
          }
        }
      }
    } else {
      isSimilarUserCorrect = normalize(userAns) === normalize(aiSimilarQuestion.targetSentence);
    }

    setIsSimilarCorrect(isSimilarUserCorrect);
    setIsSimilarAnswerChecked(true);

    if (isSimilarUserCorrect) {
      setMascotState('happy');
      speakText(aiSimilarQuestion.targetSentence);
    } else {
      setMascotState('sad');
    }
  };

  // Triggers for word-reorder selection
  const selectWord = (word: string, index: number) => {
    if (isAnswerChecked) return;
    setSelectedWords([...selectedWords, word]);
    const newPool = [...shuffledPool];
    newPool.splice(index, 1);
    setShuffledPool(newPool);
  };

  const deselectWord = (word: string, index: number) => {
    if (isAnswerChecked) return;
    const newChosen = [...selectedWords];
    newChosen.splice(index, 1);
    setSelectedWords(newChosen);
    setShuffledPool([...shuffledPool, word]);
  };

  // Web Speech API Pronunciation practice
  const startSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setSpeechError("이 브라우저에서는 음성 인식(SpeechRecognition)을 지원하지 않습니다. 기본 텍스트로 보완합니다.");
      setUserSpeechText(activeLesson!.questions[currentQuestionIndex].targetSentence); // simulator fallback
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = course === 'zh' ? 'zh-CN' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setIsSpeechListening(true);
    setSpeechError(null);
    rec.start();

    rec.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setUserSpeechText(speechToText);
    };

    rec.onerror = (e: any) => {
      console.error("Speech Recognition Error:", e);
      setSpeechError("음성 입력 중 오류가 발생했습니다. 다시 눌러주세요.");
      setUserSpeechText(activeLesson!.questions[currentQuestionIndex].targetSentence); // fallback pass
    };

    rec.onend = () => {
      setIsSpeechListening(false);
    };
  };

  // Check user answer
  const checkAnswer = () => {
    if (!activeLesson) return;
    const question = activeLesson.questions[currentQuestionIndex];
    let userAns = '';

    if (question.type === 'multiple-choice') {
      userAns = selectedOption || '';
    } else if (question.type === 'word-reorder') {
      userAns = course === 'zh' ? selectedWords.join('').trim() : selectedWords.join(' ').trim();
    } else if (question.type === 'pronunciation') {
      userAns = userSpeechText;
    }

    // Normalized comparison
    const normalize = (str: string) => {
      if (!str) return '';
      return str
        .toLowerCase()
        .replace(/['"‘’“”「」`]/g, '') // Remove standard and smart/curly quotes/backticks
        .replace(/[.,，、。\/#!$%\^&\*;:{}=\-_`~()?？!！]/g, '') // Remove common and full-width punctuation/commas
        .replace(/\s+/g, '') // Remove all white spaces
        .trim();
    };

    let isUserCorrect = false;

    if (question.type === 'pronunciation') {
      const normTarget = normalize(question.targetSentence);
      const normSpeech = normalize(userAns);
      const isChinese = course === 'zh';
      if (!normSpeech) {
        isUserCorrect = false;
      } else if (normSpeech.includes(normTarget) || normTarget.includes(normSpeech)) {
        isUserCorrect = true;
      } else {
        if (isChinese) {
          const tChars = normTarget.replace(/\s+/g, '');
          const sChars = normSpeech.replace(/\s+/g, '');
          if (tChars.length === 0 || sChars.length === 0) {
            isUserCorrect = false;
          } else {
            let commonCount = 0;
            const sSet = new Set(sChars.split(''));
            for (const char of tChars) {
              if (sSet.has(char)) commonCount++;
            }
            isUserCorrect = (commonCount / tChars.length) >= 0.5;
          }
        } else {
          const tWords = normTarget.split(/\s+/).filter(Boolean);
          const sWords = normSpeech.split(/\s+/).filter(Boolean);
          if (tWords.length === 0 || sWords.length === 0) {
            isUserCorrect = false;
          } else {
            let matchCount = 0;
            const sWordSet = new Set(sWords);
            for (const word of tWords) {
              if (sWordSet.has(word)) matchCount++;
            }
            isUserCorrect = (matchCount / tWords.length) >= 0.5;
          }
        }
      }
    } else {
      isUserCorrect = normalize(userAns) === normalize(question.targetSentence);
    }

    setIsCorrect(isUserCorrect);
    setIsAnswerChecked(true);

    if (isUserCorrect) {
      setMascotState('happy');
      speakText(question.targetSentence);

      // Remove from wrong answers if answered correctly
      if (userProfile.wrongAnswers && userProfile.wrongAnswers[question.id]) {
        const updatedWrongAnswers = { ...userProfile.wrongAnswers };
        delete updatedWrongAnswers[question.id];
        onUpdateProfile({
          ...userProfile,
          wrongAnswers: updatedWrongAnswers
        });
      }
    } else {
      setMascotState('sad');
      const nextHearts = hearts - 1;
      setHearts(nextHearts);

      // Save wrong answer info to UserProfile wrongAnswers dictionary!
      const currentWrong = userProfile.wrongAnswers || {};
      const updatedWrongAnswers = {
        ...currentWrong,
        [question.id]: {
          question: question,
          course: course,
          timestamp: Date.now()
        }
      };
      
      onUpdateProfile({
        ...userProfile,
        wrongAnswers: updatedWrongAnswers
      });

      if (nextHearts <= 0) {
        setTimeout(() => {
          setLessonState('failed');
          setMascotState('sad');
        }, 800);
      }
    }

    const currentProgress = Math.round(((currentQuestionIndex + 1) / activeLesson.questions.length) * 100);
    setProgress(currentProgress);
  };

  const handleNext = () => {
    if (!activeLesson) return;

    if (currentQuestionIndex + 1 < activeLesson.questions.length) {
      const nextIndex = currentQuestionIndex + 1;
      setCurrentQuestionIndex(nextIndex);
      initQuestion(activeLesson.questions[nextIndex]);
    } else {
      setLessonState('completed');
      setMascotState('celebrate');
      setShowCelebrationModal(true);
      handleLessonCompletion();
    }
  };

  // Complete lesson rewards
  const handleLessonCompletion = () => {
    if (!activeLesson) return;

    const lessonKey = `${course}-${activeLesson.id}`;
    const alreadyCompleted = userProfile.completedLessons.includes(lessonKey);

    const updatedCompletedLessons = alreadyCompleted
      ? userProfile.completedLessons
      : [...userProfile.completedLessons, lessonKey];

    const newXP = userProfile.xp + activeLesson.xpReward;
    const updatedBadges = [...userProfile.badges];

    if (updatedCompletedLessons.length >= 1 && !updatedBadges.includes('first_lesson')) {
      updatedBadges.push('first_lesson');
    }
    if (newXP >= 100 && !updatedBadges.includes('xp_100')) {
      updatedBadges.push('xp_100');
    }

    const hasEnglish = updatedCompletedLessons.some(id => id.startsWith('en-'));
    const hasChinese = updatedCompletedLessons.some(id => id.startsWith('zh-'));
    if (hasEnglish && hasChinese && !updatedBadges.includes('bilingual')) {
      updatedBadges.push('bilingual');
    }

    // Advanced, realistic, calendar-verified day-by-day streak management!
    const getTodayStr = () => {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    const getYesterdayStr = () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yyyy = yesterday.getFullYear();
      const mm = String(yesterday.getMonth() + 1).padStart(2, '0');
      const dd = String(yesterday.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    const todayStr = getTodayStr();
    const yesterdayStr = getYesterdayStr();
    const lastActive = userProfile.lastActiveDate;

    let newStreak = userProfile.streak;
    let msg = "";

    if (!lastActive) {
      // First active day ever
      newStreak = 1;
      msg = "첫 연속 학습 스트릭을 시작했습니다! 🔥";
    } else if (lastActive === todayStr) {
      // Already studied today
      msg = "오늘 이미 연속 학습을 사수했습니다! 내일도 힘차게 공부해 봐요! ✨";
    } else if (lastActive === yesterdayStr) {
      // Studied yesterday, consecutive day!
      newStreak += 1;
      msg = `${newStreak}일 연속 학습 달성! 끊임없는 노력의 결실입니다! 🔥`;
    } else {
      // Streak broken, restarting
      newStreak = 1;
      msg = "아쉽게 연속 기록이 리셋되었지만, 오늘부터 다시 1일의 열정이 시작됩니다! 💪";
    }

    setStreakMessage(msg);

    if (newStreak >= 3 && !updatedBadges.includes('streak_3')) {
      updatedBadges.push('streak_3');
    }

    onUpdateProfile({
      ...userProfile,
      xp: newXP,
      completedLessons: updatedCompletedLessons,
      badges: updatedBadges,
      streak: newStreak,
      lastActiveDate: todayStr
    });
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'BookOpen':
        return <BookOpen size={20} />;
      case 'MessageCircle':
        return <MessageCircle size={20} />;
      case 'Coffee':
        return <Coffee size={20} />;
      case 'Mic':
        return <Mic size={20} />;
      default:
        return <BookOpen size={20} />;
    }
  };

  return (
    <div className="w-full">
      {/* SECTION MAP & UNIT PATH VIEW */}
      {!activeLesson && (
        <div className="max-w-4xl mx-auto space-y-8">
          
          {/* Top Section Navigator (5 Sections) */}
          <div className={`p-6 rounded-3xl border ${
            theme === 'dark' ? 'bg-slate-800/40 border-slate-800' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
          }`}>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4 pb-4 border-b border-blue-50 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <Globe className="text-blue-600 dark:text-blue-400 animate-spin-slow w-6 h-6" />
                <div>
                  <h2 className="text-lg font-black text-slate-800 dark:text-slate-100">
                    {course === 'en' ? '영어 학습 지도' : '중국어 학습 지도'}
                  </h2>
                  <p className="text-[11px] text-slate-400">총 5개 섹션, 50개 테마 유닛 학습지도</p>
                </div>
              </div>

              {/* Grid Section Switches */}
              <div className="flex flex-wrap gap-1 bg-blue-50/50 dark:bg-slate-900/60 p-1.5 rounded-2xl border border-blue-100 dark:border-slate-850">
                {[1, 2, 3, 4, 5].map((sNum, idx) => (
                  <button
                    key={sNum}
                    id={`section-tab-${sNum}`}
                    onClick={() => setSelectedSectionIdx(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                      selectedSectionIdx === idx
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    섹션 {sNum}
                  </button>
                ))}
              </div>
            </div>

            {/* Selected Section Header Banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-100/30 text-left">
              <h3 className="text-sm font-black text-blue-600 dark:text-blue-400">
                {sections[selectedSectionIdx].title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {sections[selectedSectionIdx].subtitle}
              </p>
            </div>
          </div>

          {/* 📝 오답 노트 */}
          {(() => {
            const courseWrongAnswers = Object.values(userProfile.wrongAnswers || {})
              .filter(item => item.course === course);

            const wrongTypeCounts = courseWrongAnswers.reduce((acc, item) => {
              const type = item.question.type;
              acc[type] = (acc[type] || 0) + 1;
              return acc;
            }, {} as Record<string, number>);

            return (
              <div className={`p-6 rounded-3xl border transition-all ${
                theme === 'dark'
                  ? 'bg-slate-800/40 border-slate-800'
                  : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
              }`}>
                <div className="flex items-center justify-between gap-4 border-b border-blue-50 dark:border-slate-800/50 pb-4 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-rose-50 dark:bg-rose-950/40 rounded-xl text-rose-500">
                      <BookOpen size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-slate-800 dark:text-slate-100">나의 오답 노트 📝</h3>
                      <p className="text-xs text-slate-400 mt-0.5">틀린 문제들을 완벽하게 마스터하고 오답 제로에 도전해 보세요.</p>
                    </div>
                  </div>

                  {courseWrongAnswers.length > 0 && (
                    <span className="text-xs font-black px-2.5 py-1 rounded-full bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300">
                      틀린 문제 {courseWrongAnswers.length}개
                    </span>
                  )}
                </div>

                {courseWrongAnswers.length === 0 ? (
                  <div className="py-6 text-center space-y-2 flex flex-col items-center">
                    <BlueOwlMascot state="happy" size={80} animate={true} />
                    <p className="text-sm font-black text-slate-600 dark:text-slate-300">틀린 문제가 없습니다! 아주 완벽해요! 🦉🎉</p>
                    <p className="text-xs text-slate-400">모든 퀴즈 정답 행진을 축하드립니다. 이 기세를 몰아 새로운 레슨에 도전해 보세요!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Mistake type distribution badges */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border rounded-2xl flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-500">선택형 문제 오답</span>
                        <span className="text-xs font-black text-rose-600">{wrongTypeCounts['multiple-choice'] || 0}개</span>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border rounded-2xl flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-500">단어 배열 오답</span>
                        <span className="text-xs font-black text-rose-600">{wrongTypeCounts['word-reorder'] || 0}개</span>
                      </div>
                      <div className="p-3 bg-slate-50 dark:bg-slate-900/40 border rounded-2xl flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-500">말하기(발음) 오답</span>
                        <span className="text-xs font-black text-rose-600">{wrongTypeCounts['pronunciation'] || 0}개</span>
                      </div>
                    </div>

                    {/* Preview of latest wrong questions */}
                    <div className="bg-rose-50/20 dark:bg-rose-950/10 border border-rose-100/30 rounded-2xl p-4 space-y-2.5 max-h-[180px] overflow-y-auto">
                      {courseWrongAnswers.slice(-3).reverse().map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center text-xs gap-4 pb-2 border-b border-rose-150/10 last:border-0 last:pb-0">
                          <div className="space-y-0.5 text-left">
                            <span className="text-[10px] font-black text-rose-500 block uppercase">
                              {item.question.type === 'multiple-choice' ? '선택형' : item.question.type === 'word-reorder' ? '단어 배열' : '발음 연습'}
                            </span>
                            <p className="font-extrabold text-slate-700 dark:text-slate-200">{item.question.targetSentence}</p>
                            <p className="text-slate-400 text-[11px] font-semibold">{item.question.koreanMeaning}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      id="retry-wrong-answers-btn"
                      onClick={startWrongAnswersPractice}
                      className="w-full py-3 bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 text-white font-black text-sm rounded-2xl shadow-md flex items-center justify-center gap-2 transition-all hover:scale-101 cursor-pointer"
                    >
                      <RotateCcw size={15} />
                      오답 노트 오답 격파 (재도전) 시작하기 🔥
                    </button>
                  </div>
                )}
              </div>
            );
          })()}

          {/* List of 10 Units inside selected Section */}
          <div className="space-y-6">
            {sections[selectedSectionIdx].units.map((unit, uIdx) => {
              // Calculate completion score
              const completedLessonsInUnit = unit.lessons.filter(lesson => 
                userProfile.completedLessons.includes(`${course}-${lesson.id}`)
              );
              const progressPct = Math.round((completedLessonsInUnit.length / unit.lessons.length) * 100);

              return (
                <div
                  key={unit.id}
                  id={`unit-card-${unit.id}`}
                  className={`p-6 rounded-3xl border transition-all ${
                    theme === 'dark' 
                      ? 'bg-slate-800/30 border-slate-800/80 hover:border-blue-900/40' 
                      : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.01)] hover:border-blue-200 hover:shadow-md'
                  }`}
                >
                  {/* Unit Title Header */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-blue-50/50 dark:border-slate-800/50 pb-4 mb-6">
                    <div>
                      <span className="text-[10px] bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 font-extrabold px-2 py-0.5 rounded-lg uppercase">
                        단원 {unit.number}
                      </span>
                      <h3 className="text-base font-black text-slate-800 dark:text-slate-100 mt-1.5">
                        {unit.title}
                      </h3>
                      <p className="text-xs text-slate-400 mt-0.5">{unit.subtitle}</p>
                    </div>

                    {/* Progress indicator */}
                    <div className="text-right flex items-center gap-3">
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">진행도</div>
                        <div className="text-sm font-black text-blue-600 dark:text-blue-400">
                          {completedLessonsInUnit.length} / {unit.lessons.length} 완료 ({progressPct}%)
                        </div>
                      </div>
                      <div className="w-12 h-12 rounded-full border-4 border-blue-100 dark:border-slate-800 flex items-center justify-center relative">
                        <span className="text-[11px] font-black text-blue-600 dark:text-blue-400">{completedLessonsInUnit.length}</span>
                      </div>
                    </div>
                  </div>

                  {/* Horizontal Linear Pathway of 5 Lesson Nodes */}
                  <div className="grid grid-cols-5 gap-3 relative py-2">
                    
                    {/* Background connector line */}
                    <div className="absolute top-1/2 left-[10%] right-[10%] h-1 bg-slate-100 dark:bg-slate-800 -translate-y-1/2 z-0" />

                    {unit.lessons.map((lesson, lIdx) => {
                      const lessonKey = `${course}-${lesson.id}`;
                      const isCompleted = userProfile.completedLessons.includes(lessonKey);
                      
                      // Calculate unlock status
                      // Unlocked if:
                      // 1. It is the very first lesson of the entire course (Section 1, Unit 1, Lesson 1)
                      // 2. OR the previous lesson in this same unit is completed.
                      // 3. OR if it's Lesson 1 of Unit N, and Lesson 5 of Unit N-1 is completed.
                      let isUnlocked = false;
                      if (selectedSectionIdx === 0 && uIdx === 0 && lIdx === 0) {
                        isUnlocked = true;
                      } else if (lIdx > 0) {
                        const prevLessonKey = `${course}-${unit.lessons[lIdx - 1].id}`;
                        isUnlocked = userProfile.completedLessons.includes(prevLessonKey);
                      } else if (lIdx === 0) {
                        // First lesson of unit. Check last lesson of previous unit.
                        if (uIdx > 0) {
                          const prevUnit = sections[selectedSectionIdx].units[uIdx - 1];
                          const lastLessonKey = `${course}-${prevUnit.lessons[4].id}`;
                          isUnlocked = userProfile.completedLessons.includes(lastLessonKey);
                        } else if (selectedSectionIdx > 0) {
                          const prevSection = sections[selectedSectionIdx - 1];
                          const lastUnit = prevSection.units[9];
                          const lastLessonKey = `${course}-${lastUnit.lessons[4].id}`;
                          isUnlocked = userProfile.completedLessons.includes(lastLessonKey);
                        }
                      }

                      return (
                        <div key={lesson.id} className="relative z-10 flex flex-col items-center text-center">
                          <button
                            id={`lesson-node-${lesson.id}`}
                            onClick={() => startLesson(lesson)}
                            disabled={!isUnlocked}
                            className={`w-12 h-12 rounded-full border-2 flex items-center justify-center transition-all ${
                              isCompleted
                                ? 'bg-gradient-to-br from-green-400 to-emerald-500 border-white dark:border-slate-800 text-white shadow-md cursor-pointer hover:scale-105'
                                : isUnlocked
                                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 border-white dark:border-slate-800 text-white shadow-md cursor-pointer hover:scale-110 active:scale-95'
                                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-750 text-slate-300 dark:text-slate-650 cursor-not-allowed'
                            }`}
                            title={lesson.title}
                          >
                            {isCompleted ? <CheckCircle2 size={20} /> : !isUnlocked ? <Lock size={16} /> : getIcon(lesson.icon)}
                          </button>

                          <div className="mt-2 hidden sm:block">
                            <div className="text-[9px] text-slate-400 font-extrabold line-clamp-1">{lesson.title}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* 🎙️ 3개 유닛마다 특별 레슨 */}
                  {unit.number % 3 === 0 && (
                    <div className="mt-6 p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-200/20 flex flex-col md:flex-row items-center justify-between gap-4 text-left">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400 font-black text-xs uppercase">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                          </span>
                          특별 레슨: Chiri와 실전 AI 상황극 🎙️🦉
                        </div>
                        <h4 className="text-xs font-black text-slate-700 dark:text-slate-300">
                          {unit.number === 3 
                            ? (course === 'zh' ? "베이징 호텔 체크인 수속극" : "Manhattan Hotel Check-In") 
                            : unit.number === 6 
                            ? (course === 'zh' ? "상하이 카페 음료/디저트 주문극" : "London Cafe Food Ordering")
                            : (course === 'zh' ? "지하철역 방향 길거리 길찾기극" : "Manhattan Subway Directions")}
                        </h4>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          지금까지 배운 실제 문장 패턴을 사용하여 치리와 실전 음성 대화 상황극을 풀어보세요.
                        </p>
                      </div>

                      <div className="flex items-center gap-3 w-full md:w-auto flex-shrink-0">
                        {userProfile.completedLessons.includes(`${course}-special-unit-${unit.number}`) ? (
                          <div className="flex items-center gap-1 text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/30 px-3.5 py-2 rounded-xl border border-emerald-200/30 w-full md:w-auto justify-center">
                            완료됨 ✅ (+100 XP 획득 완료)
                          </div>
                        ) : (
                          <button
                            id={`start-special-lesson-btn-${unit.number}`}
                            onClick={() => setSelectedRoleplayUnit(unit.number)}
                            disabled={completedLessonsInUnit.length < unit.lessons.length}
                            className={`w-full md:w-auto px-4 py-2.5 rounded-xl font-black text-xs shadow-sm flex items-center justify-center gap-2 transition-all ${
                              completedLessonsInUnit.length >= unit.lessons.length
                                ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-650 text-white cursor-pointer hover:scale-101'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-750 text-slate-400 cursor-not-allowed'
                            }`}
                          >
                            {completedLessonsInUnit.length >= unit.lessons.length ? (
                              <>
                                <Mic size={14} className="animate-pulse" />
                                AI 상황극 시작하기 (+100 XP) 🎙️
                              </>
                            ) : (
                              <>
                                <Lock size={12} />
                                단원 레슨 완료 시 잠금해제 🔒
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                </div>
              );
            })}
          </div>

          {/* 오늘의 맞춤형 추천 레슨 Card */}
          <div
            id="today-personalized-recommendation-card"
            className={`p-6 rounded-3xl border transition-all ${
              theme === 'dark'
                ? 'bg-gradient-to-br from-slate-900 via-slate-850 to-indigo-950/20 border-slate-800'
                : 'bg-gradient-to-br from-white via-indigo-50/10 to-indigo-100/20 border-indigo-150/40 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
            }`}
          >
            <div className="flex items-center justify-between gap-4 border-b border-indigo-100/50 dark:border-slate-800/50 pb-4 mb-5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600 dark:text-indigo-400">
                  <Sparkles size={20} className="animate-pulse" />
                </div>
                <div className="text-left">
                  <span className="text-[10px] bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-extrabold px-2 py-0.5 rounded-lg uppercase tracking-wider">
                    TODAY'S AI RECOMMENDATION
                  </span>
                  <h3 className="text-base font-black text-slate-800 dark:text-slate-100 mt-1">
                    오늘의 맞춤형 추천 레슨 🦉⚡
                  </h3>
                </div>
              </div>

              <span className="text-xs font-black px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 border border-indigo-100/40 dark:border-indigo-950/50">
                Gemini 3.6 Flash 분석
              </span>
            </div>

            {isRecLoading ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                <div className="space-y-1.5">
                  <p className="text-sm font-black text-slate-600 dark:text-slate-300">
                    치리가 사용자의 오답 노트와 학습 성향을 스마트하게 분석 중입니다... 📝
                  </p>
                  <p className="text-xs text-slate-400">잠시만 기다려 주시면 완벽한 맞춤형 레슨이 생성됩니다.</p>
                </div>
              </div>
            ) : recError ? (
              <div className="py-6 text-center space-y-3">
                <p className="text-sm font-extrabold text-red-500">{recError}</p>
                <button
                  onClick={() => {
                    localStorage.removeItem(`chilish_rec_${course}_${new Date().toISOString().slice(0, 10)}`);
                    setRecommendation(null);
                  }}
                  className="px-4 py-2 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl hover:bg-slate-300"
                >
                  다시 불러오기 🔄
                </button>
              </div>
            ) : recommendation ? (
              <div className="space-y-4 text-left">
                {/* Analysis banner */}
                <div className="p-4 bg-indigo-50/40 dark:bg-indigo-950/15 rounded-2xl border border-indigo-100/20 dark:border-indigo-950/10">
                  <p className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300 leading-relaxed">
                    {recommendation.analysis}
                  </p>
                </div>

                {/* Lesson Info Card */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border rounded-2xl">
                  <div>
                    <h4 className="text-sm font-black text-slate-800 dark:text-slate-100">
                      {recommendation.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {recommendation.subtitle}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[10px] font-black bg-blue-50 dark:bg-slate-850 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md">
                        총 3문항 퀴즈
                      </span>
                      <span className="text-[10px] font-black bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-md">
                        보상: +30 XP 🎁
                      </span>
                    </div>
                  </div>

                  <button
                    id="start-recommended-lesson-btn"
                    onClick={() => {
                      const recLesson: LessonNode = {
                        id: 'custom-recommendation',
                        title: recommendation.title,
                        subtitle: recommendation.subtitle,
                        icon: 'Sparkles',
                        xpReward: 30,
                        questions: recommendation.questions
                      };
                      startRecommendedLesson(recLesson);
                    }}
                    className="w-full sm:w-auto px-5 py-3 bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-blue-700 text-white font-black text-xs rounded-xl shadow-md transition-all hover:scale-102 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Sparkles size={13} />
                    <span>추천 레슨 시작하기 ⚡</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>

        </div>
      )}

      {/* QUIZ WORKSPACE PLAY AREA */}
      <AnimatePresence>
        {activeLesson && lessonState && (
          <div className="fixed inset-0 z-50 flex flex-col bg-[#F0F7FF] dark:bg-slate-900 overflow-y-auto">
            
            {/* Header progress bar */}
            <div className="sticky top-0 z-10 w-full max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-6 bg-[#F0F7FF]/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-blue-100/60 dark:border-slate-800/60">
              <button
                id="quit-lesson-btn"
                onClick={() => setShowQuitConfirm(true)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors flex items-center gap-1 font-bold text-sm"
              >
                <ArrowLeft size={18} />
                <span className="hidden sm:inline">포기하기</span>
              </button>

              <div className="flex-1 max-w-md h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-blue-600 rounded-full"
                  initial={{ width: '0%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              <div className="flex items-center gap-3">
                {/* Autoplay voice toggle button */}
                <button
                  id="toggle-autoplay-btn"
                  onClick={() => setAutoPlayVoice(!autoPlayVoice)}
                  className={`p-2 rounded-xl border flex items-center gap-1.5 transition-all text-xs font-black ${
                    autoPlayVoice
                      ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/40 dark:border-blue-900/40'
                      : 'bg-white border-slate-200 text-slate-400 dark:bg-slate-800 dark:border-slate-700'
                  }`}
                  title={autoPlayVoice ? "자동 발음 재생 켬" : "자동 발음 재생 끔"}
                >
                  {autoPlayVoice ? <Volume2 size={15} /> : <VolumeX size={15} />}
                  <span className="hidden md:inline">{autoPlayVoice ? "소리 자동재생" : "소리 꺼짐"}</span>
                </button>

                <div className="flex items-center gap-1">
                  {[1, 2, 3].map((heartNum) => (
                    <motion.span
                      key={heartNum}
                      animate={heartNum > hearts ? { scale: [1, 1.4, 0.8], opacity: 0.4 } : {}}
                      transition={{ duration: 0.4 }}
                    >
                      <Heart
                        size={20}
                        className={heartNum <= hearts ? 'fill-red-500 text-red-500' : 'text-slate-300 dark:text-slate-800'}
                      />
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>

            {/* Main view container */}
            <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-8 flex flex-col justify-center">
              <AnimatePresence mode="wait">

                {lessonState === 'quiz' && showVocabIntro && activeLesson && (
                  <motion.div
                    key="vocab-intro"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    className="space-y-6 flex flex-col items-center text-center w-full"
                  >
                    {/* Header banner */}
                    <div className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white p-6 sm:p-8 rounded-3xl w-full shadow-md text-left relative overflow-hidden">
                      <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none">
                        <BookOpen size={140} />
                      </div>
                      <span className="text-[10px] bg-white/20 text-white px-2.5 py-1 rounded-md font-black uppercase tracking-widest">
                        PREVIEW STUDY • 단어 및 핵심 문장 예습
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black mt-2 mb-1.5 flex items-center gap-2">
                        오늘 배울 핵심 표현과 문장 예습하기 📖
                      </h3>
                      <p className="text-xs text-blue-100/90 leading-relaxed font-semibold max-w-xl">
                        치리와 함께 오늘 레슨에서 등장할 문장과 표현들의 뜻과 발음을 미리 한번 공부해 둡시다. 퀴즈를 푸는 동안은 기억력을 테스트하므로, 지금 눈과 귀에 꼭 기억해 두세요! 🦉
                      </p>
                    </div>

                    {/* Scrollable vocabulary dictionary grid */}
                    <div className="grid grid-cols-1 gap-4 w-full max-h-[380px] overflow-y-auto px-1 pr-2 py-1 scrollbar-thin">
                      {activeLesson.questions.map((q, idx) => {
                        const isChinese = course === 'zh';
                        return (
                          <div
                            key={idx}
                            className="p-5 bg-white dark:bg-slate-800 rounded-3xl border border-slate-100 dark:border-slate-850 shadow-sm flex items-center justify-between transition-all hover:shadow-md hover:border-blue-100 dark:hover:border-slate-700 gap-4"
                          >
                            <div className="flex items-center gap-4 flex-1">
                              <div className="w-9 h-9 rounded-full bg-blue-50 dark:bg-slate-900 flex items-center justify-center text-xs font-black text-blue-600 dark:text-blue-400 flex-shrink-0">
                                {idx + 1}
                              </div>
                              <div className="text-left space-y-1.5">
                                <p className={`font-black text-blue-600 dark:text-blue-400 font-mono tracking-wide leading-snug ${
                                  isChinese ? 'text-2xl sm:text-3xl' : 'text-lg sm:text-xl'
                                }`}>
                                  {q.targetSentence}
                                </p>
                                <p className="text-sm font-extrabold text-slate-500 dark:text-slate-300">
                                  {q.koreanMeaning}
                                </p>
                              </div>
                            </div>
                            
                            <button
                              onClick={() => speakText(q.targetSentence)}
                              className="p-3 bg-slate-50 hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-850 text-slate-500 hover:text-blue-600 dark:text-slate-400 rounded-2xl transition-all flex-shrink-0 shadow-sm"
                              title="발음 듣기"
                            >
                              <Volume2 size={18} />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    {/* Let's go button */}
                    <button
                      id="start-vocab-quiz-btn"
                      onClick={() => {
                        setShowVocabIntro(false);
                        initQuestion(activeLesson.questions[0]);
                      }}
                      className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black text-base rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      🔥 머릿속에 기억했습니다! 퀴즈 시작하기
                      <ArrowRight size={18} />
                    </button>
                  </motion.div>
                )}

                {lessonState === 'quiz' && !showVocabIntro && (
                  <motion.div
                    key={currentQuestionIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6 flex flex-col justify-between"
                  >
                    
                    {/* Chat Bubble Prompt */}
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border border-blue-100 dark:border-slate-750 shadow-sm">
                      <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
                        <BlueOwlMascot state={mascotState} size={100} />
                        
                        <div className="flex-1 space-y-2 text-center sm:text-left">
                          <span className="inline-block text-[10px] bg-blue-50 dark:bg-slate-900 px-2.5 py-1 rounded-lg text-blue-600 dark:text-blue-400 font-extrabold uppercase">
                            문항 {currentQuestionIndex + 1} / {activeLesson.questions.length}
                          </span>
                          <h3 className="text-xs font-bold text-slate-400 uppercase">
                            {activeLesson.questions[currentQuestionIndex].prompt}
                          </h3>
                          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 mt-1">
                            <span className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100">
                              {activeLesson.questions[currentQuestionIndex].koreanMeaning}
                            </span>
                            <button
                              id="listen-tts-btn"
                              onClick={() => speakText(activeLesson.questions[currentQuestionIndex].targetSentence)}
                              className="p-1.5 bg-blue-50 dark:bg-slate-900 text-blue-600 dark:text-blue-400 rounded-full hover:scale-105 transition-transform"
                              title="원어민 발음 듣기"
                            >
                              <Volume2 size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Question Interactive Panel */}
                    <div className="flex-1 min-h-[180px] flex flex-col justify-center">
                      
                      {/* Multiple choice type */}
                      {activeLesson.questions[currentQuestionIndex].type === 'multiple-choice' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {activeLesson.questions[currentQuestionIndex].options.map((opt, i) => (
                            <button
                              key={i}
                              id={`option-choice-${i}`}
                              disabled={isAnswerChecked}
                              onClick={() => {
                                setSelectedOption(opt);
                                speakText(opt);
                              }}
                              className={`p-5 rounded-2xl border-2 text-left font-black transition-all ${
                                course === 'zh' ? 'text-xl sm:text-2xl tracking-wide' : 'text-sm sm:text-base'
                              } ${
                                selectedOption === opt
                                  ? 'bg-blue-50 border-blue-600 text-blue-700 dark:bg-blue-950/40 dark:border-blue-500 dark:text-blue-200'
                                  : 'bg-white border-blue-50 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 hover:border-blue-300'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Word reorder type */}
                      {activeLesson.questions[currentQuestionIndex].type === 'word-reorder' && (
                        <div className="space-y-4">
                          <div className="p-4 rounded-2xl border-2 border-dashed min-h-[60px] bg-slate-50/50 dark:bg-slate-900/40 flex flex-wrap gap-2 items-center justify-center">
                            {selectedWords.length === 0 ? (
                              <span className="text-xs text-slate-400">단어 조각을 배열해 보세요</span>
                            ) : (
                              selectedWords.map((word, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => deselectWord(word, idx)}
                                  className={`px-4 py-2 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 transition-colors ${
                                    course === 'zh' ? 'text-sm sm:text-base' : 'text-xs'
                                  }`}
                                  disabled={isAnswerChecked}
                                >
                                  {word}
                                </button>
                              ))
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 justify-center">
                            {shuffledPool.map((word, idx) => (
                              <button
                                key={idx}
                                onClick={() => selectWord(word, idx)}
                                className={`px-4 py-2 bg-white dark:bg-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-extrabold border border-slate-200 dark:border-slate-700 rounded-xl transition-transform hover:scale-102 ${
                                  course === 'zh' ? 'text-sm sm:text-base' : 'text-xs'
                                }`}
                                disabled={isAnswerChecked}
                              >
                                {word}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Pronunciation Pronunciation practice type (Lesson 4 Special) */}
                      {activeLesson.questions[currentQuestionIndex].type === 'pronunciation' && (
                        <div className="space-y-6">
                          
                          {/* Main Target Sentence */}
                          <div className="p-6 rounded-3xl border-2 bg-blue-50/20 dark:bg-slate-800/50 border-blue-100 dark:border-slate-750 flex flex-col items-center text-center space-y-3">
                            <span className="text-xs text-slate-400 font-black uppercase tracking-wider">큰소리로 따라서 읽으세요:</span>
                            <div className={`font-mono font-black text-blue-600 dark:text-blue-400 tracking-wide ${
                              course === 'zh' ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'
                            }`}>
                              {activeLesson.questions[currentQuestionIndex].targetSentence}
                            </div>
                            
                            {/* Listening accent box (원어민 발음 리스트) */}
                            <div className="w-full pt-3 border-t border-slate-100 dark:border-slate-750">
                              <div className="text-[10px] font-black text-slate-400 flex items-center justify-center gap-1 mb-2.5">
                                <Headphones size={11} /> 다른 원어민 발음들 들어보기 (accent)
                              </div>
                              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                <button
                                  id="speaker-sophia"
                                  onClick={() => listenToOtherSpeaker('sophia', activeLesson.questions[currentQuestionIndex].targetSentence)}
                                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                                    activeSpeaker === 'sophia'
                                      ? 'bg-blue-600 text-white border-blue-600 animate-pulse'
                                      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  🇺🇸 아나운서 (Sophia)
                                </button>
                                <button
                                  id="speaker-david"
                                  onClick={() => listenToOtherSpeaker('david', activeLesson.questions[currentQuestionIndex].targetSentence)}
                                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                                    activeSpeaker === 'david'
                                      ? 'bg-blue-600 text-white border-blue-600 animate-pulse'
                                      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  🇬🇧 영국 런던 (David)
                                </button>
                                <button
                                  id="speaker-james"
                                  onClick={() => listenToOtherSpeaker('james', activeLesson.questions[currentQuestionIndex].targetSentence)}
                                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                                    activeSpeaker === 'james'
                                      ? 'bg-blue-600 text-white border-blue-600 animate-pulse'
                                      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {course === 'en' ? '🇦🇺 호주 오지 (James)' : '🇨🇳 북경 표준어 (Chen)'}
                                </button>
                                <button
                                  id="speaker-sarah"
                                  onClick={() => listenToOtherSpeaker('sarah', activeLesson.questions[currentQuestionIndex].targetSentence)}
                                  className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                                    activeSpeaker === 'sarah'
                                      ? 'bg-blue-600 text-white border-blue-600 animate-pulse'
                                      : 'bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
                                  }`}
                                >
                                  {course === 'en' ? '🇨🇦 캐나다 (Sarah)' : '🇹🇼 대만 억양 (Lin)'}
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Recording controls */}
                          <div className="flex flex-col items-center justify-center space-y-2">
                            <button
                              id="mic-record-btn"
                              onClick={startSpeechRecognition}
                              className={`w-16 h-16 rounded-full flex items-center justify-center text-white transition-all shadow-lg ${
                                isSpeechListening ? 'bg-red-500 scale-110 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'
                              }`}
                              disabled={isAnswerChecked}
                            >
                              <Mic size={24} />
                            </button>
                            <span className="text-xs font-bold text-slate-400">
                              {isSpeechListening ? '녹음 중... 말해 주세요 🎙️' : '마이크를 누르고 말을 해보세요'}
                            </span>

                            {userSpeechText && (
                              <div className="text-xs font-black text-slate-700 dark:text-slate-300 mt-2 bg-slate-100 dark:bg-slate-800/80 px-4 py-2 rounded-xl border">
                                내 발음 텍스트: <span className="text-blue-600 dark:text-blue-400 font-mono font-extrabold">"{userSpeechText}"</span>
                              </div>
                            )}

                            {speechError && (
                              <div className="text-xs text-red-500 font-bold mt-1">
                                {speechError}
                              </div>
                            )}
                          </div>

                        </div>
                      )}

                    </div>

                    {/* Banner Check Answer Button */}
                    <div className="pt-6">
                      {!isAnswerChecked ? (
                        <button
                          id="submit-answer-btn"
                          disabled={
                            activeLesson.questions[currentQuestionIndex].type === 'multiple-choice'
                              ? !selectedOption
                              : activeLesson.questions[currentQuestionIndex].type === 'word-reorder'
                              ? selectedWords.length === 0
                              : false
                          }
                          onClick={checkAnswer}
                          className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-800 text-white font-black text-md rounded-2xl shadow-lg transition-all"
                        >
                          정답 확인하기
                        </button>
                      ) : (
                        <motion.div
                          id="quiz-result-banner"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`p-5 rounded-3xl border flex flex-col gap-4 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-900/40 dark:text-emerald-300'
                              : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-300'
                          }`}
                        >
                          {/* Top part of banner */}
                          <div className="flex flex-col md:flex-row items-center justify-between gap-4 w-full">
                            <div className="flex items-center gap-3.5">
                              {isCorrect ? <CheckCircle2 size={32} className="text-emerald-500" /> : <XCircle size={32} className="text-red-500" />}
                              <div>
                                <p className="font-black text-base">
                                  {isCorrect ? '정답입니다! 훌륭해요.' : '아쉽지만 오답입니다.'}
                                </p>
                                <p className="text-xs opacity-90 mt-0.5 font-bold font-mono">
                                  올바른 표현: <span className="underline">{activeLesson.questions[currentQuestionIndex].targetSentence}</span>
                                </p>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                              {isCorrect ? (
                                <button
                                  id="next-step-btn"
                                  onClick={handleNext}
                                  className="px-5 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all hover:scale-102 bg-emerald-600 text-white"
                                >
                                  <span>다음 단계로</span>
                                  <ArrowRight size={14} />
                                </button>
                              ) : (
                                <>
                                  {!showSpecialExplanation && (
                                    <button
                                      id="special-explanation-btn"
                                      onClick={fetchSpecialExplanation}
                                      className="px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all hover:scale-102 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow"
                                    >
                                      <Sparkles size={14} />
                                      <span>차이리시의 특별 해설 🦉✨</span>
                                    </button>
                                  )}
                                  <button
                                    id="next-step-skip-btn"
                                    onClick={handleNext}
                                    className="px-4 py-2.5 rounded-xl font-black text-xs flex items-center gap-1.5 transition-all hover:scale-102 bg-slate-200 hover:bg-slate-300 text-slate-800 dark:bg-slate-800 dark:hover:bg-slate-750 dark:text-slate-200"
                                  >
                                    <span>계속하기 (건너뛰기)</span>
                                    <ArrowRight size={14} />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Dynamic AI Special Explanation Area */}
                          {!isCorrect && showSpecialExplanation && (
                            <div className="mt-2 border-t border-red-200/50 dark:border-red-900/30 pt-4 space-y-4">
                              {isExplaining ? (
                                <div className="p-6 bg-white/80 dark:bg-slate-900/60 rounded-2xl flex flex-col items-center justify-center text-center space-y-3 border border-slate-100 dark:border-slate-800">
                                  <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                                  <p className="text-xs font-black text-blue-600 dark:text-blue-400">
                                    치리가 인공지능 특별 과외 해설을 영차영차 준비하고 있습니다... 🦉📝
                                  </p>
                                </div>
                              ) : (
                                <>
                                  {aiExplanation && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      className="p-5 bg-white/95 dark:bg-slate-900/90 border border-slate-100 dark:border-slate-800 rounded-2xl text-sm text-slate-800 dark:text-slate-100 leading-relaxed font-bold shadow-sm space-y-2 text-left"
                                    >
                                      <span className="text-blue-600 dark:text-blue-400 font-black flex items-center gap-1.5 text-xs sm:text-sm">
                                        <Sparkles size={14} className="text-blue-500" />
                                        치리의 1:1 맞춤형 특별 과외 해설:
                                      </span>
                                      <p className="whitespace-pre-line text-xs sm:text-sm font-extrabold leading-relaxed text-slate-700 dark:text-slate-300">
                                        {aiExplanation}
                                      </p>
                                    </motion.div>
                                  )}

                                  {/* Interactive Similar Practice Question inside Explanation */}
                                  {aiSimilarQuestion && (
                                    <motion.div
                                      initial={{ opacity: 0, y: 5 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      transition={{ delay: 0.1 }}
                                      className="p-5 bg-blue-50/40 dark:bg-slate-950/30 border border-blue-100/50 dark:border-blue-950/50 rounded-2xl space-y-4 text-left"
                                    >
                                      <div className="flex items-center gap-1.5 border-b border-blue-100/50 dark:border-blue-950/50 pb-2">
                                        <span className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded-lg font-black uppercase tracking-wider">유사 문제 실전 연습</span>
                                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">방금 배운 규칙을 즉시 적용해 보세요!</span>
                                      </div>

                                      <div className="space-y-1">
                                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider">{aiSimilarQuestion.prompt}</h4>
                                        <div className="flex items-center gap-2">
                                          <p className="text-base font-black text-slate-800 dark:text-slate-100">{aiSimilarQuestion.koreanMeaning}</p>
                                          <button
                                            onClick={() => speakText(aiSimilarQuestion.targetSentence)}
                                            className="p-1 bg-blue-100/50 dark:bg-slate-900 text-blue-600 dark:text-blue-400 rounded-full hover:scale-105 transition-transform"
                                          >
                                            <Volume2 size={13} />
                                          </button>
                                        </div>
                                      </div>

                                      {/* Render similar question controls */}
                                      <div className="py-2">
                                        {aiSimilarQuestion.type === 'multiple-choice' && (
                                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            {aiSimilarQuestion.options.map((opt, idx) => (
                                              <button
                                                key={idx}
                                                disabled={isSimilarAnswerChecked}
                                                onClick={() => {
                                                  setSelectedSimilarOption(opt);
                                                  speakText(opt);
                                                }}
                                                className={`p-3.5 rounded-xl border-2 text-left font-black transition-all text-xs ${
                                                  selectedSimilarOption === opt
                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                    : 'bg-white border-slate-100 text-slate-700 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
                                                }`}
                                              >
                                                {opt}
                                              </button>
                                            ))}
                                          </div>
                                        )}

                                        {aiSimilarQuestion.type === 'word-reorder' && (
                                          <div className="space-y-3">
                                            <div className="p-3 rounded-xl border-2 border-dashed min-h-[50px] bg-white/60 dark:bg-slate-900/40 flex flex-wrap gap-1.5 items-center justify-center">
                                              {selectedSimilarWords.length === 0 ? (
                                                <span className="text-xs text-slate-400">단어를 터치하여 배열하세요</span>
                                              ) : (
                                                selectedSimilarWords.map((word, idx) => (
                                                  <button
                                                    key={idx}
                                                    onClick={() => deselectSimilarWord(word, idx)}
                                                    className="px-3 py-1.5 bg-blue-600 text-white font-black rounded-lg text-xs"
                                                    disabled={isSimilarAnswerChecked}
                                                  >
                                                    {word}
                                                  </button>
                                                ))
                                              )}
                                            </div>

                                            <div className="flex flex-wrap gap-1.5 justify-center">
                                              {shuffledSimilarPool.map((word, idx) => (
                                                <button
                                                  key={idx}
                                                  onClick={() => selectSimilarWord(word, idx)}
                                                  className="px-3 py-1.5 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-extrabold border rounded-lg text-xs hover:bg-slate-50"
                                                  disabled={isSimilarAnswerChecked}
                                                >
                                                  {word}
                                                </button>
                                              ))}
                                            </div>
                                          </div>
                                        )}

                                        {aiSimilarQuestion.type === 'pronunciation' && (
                                          <div className="flex flex-col items-center justify-center space-y-2">
                                            <button
                                              onClick={startSimilarSpeechRecognition}
                                              disabled={isSimilarAnswerChecked}
                                              className={`w-12 h-12 rounded-full flex items-center justify-center text-white transition-all ${
                                                isSimilarSpeechListening ? 'bg-red-500 scale-105 animate-pulse' : 'bg-blue-600 hover:bg-blue-700'
                                              }`}
                                            >
                                              <Mic size={18} />
                                            </button>
                                            <span className="text-[10px] font-bold text-slate-400">
                                              {isSimilarSpeechListening ? '듣고 있어요... 🎙️' : '마이크를 탭하고 정답을 말해보세요'}
                                            </span>

                                            {userSimilarSpeechText && (
                                              <div className="text-[11px] font-black text-slate-700 dark:text-slate-300 mt-1 bg-white/70 dark:bg-slate-900 px-3 py-1.5 rounded-lg border">
                                                내 발음: <span className="text-blue-600 font-mono">"{userSimilarSpeechText}"</span>
                                              </div>
                                            )}

                                            {similarSpeechError && (
                                              <div className="text-xs text-red-500 font-bold">{similarSpeechError}</div>
                                            )}
                                          </div>
                                        )}
                                      </div>

                                      {/* Checking Similar Answer */}
                                      {!isSimilarAnswerChecked ? (
                                        <button
                                          onClick={checkSimilarAnswer}
                                          disabled={
                                            aiSimilarQuestion.type === 'multiple-choice'
                                              ? !selectedSimilarOption
                                              : aiSimilarQuestion.type === 'word-reorder'
                                              ? selectedSimilarWords.length === 0
                                              : false
                                          }
                                          className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-850 text-white font-black text-xs rounded-xl shadow transition-all"
                                        >
                                          유사 문제 정답 확인하기
                                        </button>
                                      ) : (
                                        <div className="space-y-3">
                                          <div className={`p-3.5 rounded-xl border text-xs font-black flex items-center gap-2 ${
                                            isSimilarCorrect
                                              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-300'
                                              : 'bg-rose-50 border-rose-200 text-rose-850 dark:bg-rose-950/20 dark:text-rose-300'
                                          }`}>
                                            {isSimilarCorrect ? (
                                              <span>🎉 와우! 정답입니다. 완벽하게 학습 원리를 마스터하셨군요!</span>
                                            ) : (
                                              <span>
                                                💡 아쉽지만 오답이에요. 올바른 표현은 <span className="underline font-mono">"{aiSimilarQuestion.targetSentence}"</span> 입니다. 다음 학습에서 힘을 내 봐요!
                                              </span>
                                            )}
                                          </div>

                                          <button
                                            onClick={handleNext}
                                            className="w-full py-2.5 bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-900 font-black text-xs rounded-xl transition-all"
                                          >
                                            완료, 진짜 계속하기
                                          </button>
                                        </div>
                                      )}
                                    </motion.div>
                                  )}
                                </>
                              )}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>

                  </motion.div>
                )}

                {/* FAILED / HEARTS 0 */}
                {lessonState === 'failed' && (
                  <motion.div
                    key="failed-view"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-6 py-8"
                  >
                    <BlueOwlMascot state="sad" size={150} />
                    <div>
                      <h3 className="text-2xl font-black text-red-500">생명을 모두 잃었습니다</h3>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto mt-2 leading-relaxed">
                        실수는 성장의 어머니입니다! 아기새 치리와 함께 배운 문장을 한 번 더 복습하고 재도전해 볼까요?
                      </p>
                    </div>

                    <div className="flex justify-center gap-3">
                      <button
                        id="retry-lesson-btn"
                        onClick={() => startLesson(activeLesson)}
                        className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs rounded-xl"
                      >
                        <RotateCcw size={14} /> 재도전하기
                      </button>
                      <button
                        id="exit-fail-btn"
                        onClick={() => setActiveLesson(null)}
                        className="px-5 py-3 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
                      >
                        지도 맵으로 나가기
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* COMPLETED */}
                {lessonState === 'completed' && (
                  <motion.div
                    key="completed-view"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center space-y-6 py-8"
                  >
                    <div className="relative inline-block">
                      <BlueOwlMascot state="celebrate" size={160} />
                      <div className="absolute -top-2 -right-2 bg-yellow-400 p-1.5 rounded-full animate-bounce">
                        <Sparkles size={20} />
                      </div>
                    </div>

                    <div>
                      <h3 className="text-2xl font-black text-green-500">축하합니다! 레슨 완료 🎉</h3>
                      <p className="text-xs text-slate-500 font-bold mt-1">
                        어렵고 먼 외국어 길도 매일 한걸음씩 나아가면 정복할 수 있습니다!
                      </p>
                    </div>

                    {/* Highly gamified interactive streak active panel */}
                    <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-br from-orange-50 to-amber-100/50 dark:from-slate-900 dark:to-orange-950/20 rounded-3xl border border-orange-200 dark:border-orange-900/40 shadow-sm max-w-sm mx-auto relative overflow-hidden">
                      {/* Floating Ember Particles */}
                      <div className="absolute inset-0 pointer-events-none opacity-45">
                        <motion.div
                          animate={{ y: [40, -100], opacity: [0, 1, 0] }}
                          transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                          className="absolute bottom-1 left-1/4 w-2 h-2 bg-orange-500 rounded-full blur-[1px]"
                        />
                        <motion.div
                          animate={{ y: [40, -80], opacity: [0, 1, 0] }}
                          transition={{ repeat: Infinity, duration: 1.6, ease: "linear", delay: 0.5 }}
                          className="absolute bottom-2 right-1/3 w-1.5 h-1.5 bg-yellow-400 rounded-full"
                        />
                        <motion.div
                          animate={{ y: [40, -120], opacity: [0, 1, 0] }}
                          transition={{ repeat: Infinity, duration: 2.7, ease: "linear", delay: 0.2 }}
                          className="absolute bottom-1 left-1/2 w-2.5 h-2.5 bg-red-500 rounded-full blur-[1px]"
                        />
                      </div>

                      {/* Glowing Orange Flame Icon */}
                      <div className="relative z-10 flex items-center justify-center">
                        <div className="absolute inset-0 bg-orange-500/20 blur-xl rounded-full scale-150 animate-pulse" />
                        <motion.div
                          animate={{ scale: [1, 1.15, 1] }}
                          transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                          className="relative text-orange-600 dark:text-orange-400"
                        >
                          <Flame size={64} className="fill-orange-500" />
                        </motion.div>
                      </div>

                      <div className="relative z-10 text-center mt-3 space-y-1">
                        <div className="text-[10px] font-extrabold uppercase tracking-widest text-orange-600 dark:text-orange-400">DAILY LEARNING STREAK</div>
                        <div className="text-2xl font-black text-slate-800 dark:text-orange-100">
                          {userProfile.streak}일 연속 학습 달성!
                        </div>
                        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 max-w-[270px] leading-relaxed mt-1">
                          {streakMessage || "오늘의 영어/중국어 공부를 완료하여 일일 스트릭을 안전하게 사수했습니다!"}
                        </p>
                      </div>

                      {/* 5-day checkmarked calendar row */}
                      <div className="relative z-10 flex justify-center gap-2 mt-4 pt-4 border-t border-orange-200/40 dark:border-orange-950/40 w-full">
                        {Array.from({ length: 5 }).map((_, i) => {
                          const offset = 4 - i; // days ago
                          const dateObj = new Date();
                          dateObj.setDate(dateObj.getDate() - offset);
                          const dayName = dateObj.toLocaleDateString('ko-KR', { weekday: 'short' });
                          
                          // Is this day active? Yes, if it is today, or offset days ago <= streak
                          const isCompleted = offset === 0 || offset < userProfile.streak;
                          
                          return (
                            <div key={i} className="flex flex-col items-center gap-1">
                              <span className="text-[9px] font-black text-slate-400">{dayName}</span>
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                                isCompleted
                                  ? 'bg-orange-500 border-orange-500 text-white shadow-sm'
                                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-300'
                              }`}>
                                {isCompleted ? <Flame size={12} className="fill-white text-white" /> : <span className="text-[9px] font-extrabold">{dateObj.getDate()}</span>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto bg-white dark:bg-slate-800 p-4 rounded-2xl border">
                      <div className="border-r">
                        <div className="text-[10px] text-slate-400 font-bold uppercase">완료 보상</div>
                        <div className="text-lg font-black text-blue-600 dark:text-blue-400">+{activeLesson.xpReward} XP</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-400 font-bold uppercase">오답 노트 저장</div>
                        <div className="text-lg font-black text-slate-500">자동 동기화됨</div>
                      </div>
                    </div>

                    <button
                      id="exit-complete-btn"
                      onClick={() => setActiveLesson(null)}
                      className="w-full max-w-xs py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-1.5 mx-auto transition-all hover:scale-102"
                    >
                      <span>레슨 완료하고 계속하기 ➡️</span>
                    </button>
                  </motion.div>
                )}

              </AnimatePresence>
            </div>

          </div>
        )}
      </AnimatePresence>

      {/* QUIT DIALOG CONFIRM */}
      <AnimatePresence>
        {showQuitConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className={`max-w-sm w-full p-6 rounded-3xl border text-center shadow-xl ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-900'
              }`}
            >
              <BlueOwlMascot state="sad" size={80} />
              <h4 className="text-lg font-black mt-4">정말 포기하시겠습니까?</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                지금 퇴장하면 완료한 퀴즈 진도와 보너스 경험치 {activeLesson!.xpReward} XP를 모두 잃게 됩니다!
              </p>

              <div className="grid grid-cols-2 gap-3 mt-6">
                <button
                  id="quit-confirm-yes-btn"
                  onClick={() => {
                    setActiveLesson(null);
                    setShowQuitConfirm(false);
                  }}
                  className="py-2.5 bg-red-600 text-white font-black text-xs rounded-xl"
                >
                  포기하고 나가기
                </button>
                <button
                  id="quit-confirm-no-btn"
                  onClick={() => setShowQuitConfirm(false)}
                  className="py-2.5 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs rounded-xl"
                >
                  계속 도전하기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CELEBRATION MODAL */}
      {showCelebrationModal && activeLesson && (
        <CelebrationModal
          xpReward={activeLesson.xpReward}
          userProfile={userProfile}
          streakMessage={streakMessage}
          onClose={() => {
            setShowCelebrationModal(false);
            setActiveLesson(null);
          }}
        />
      )}

      {/* AI SPECIAL ROLEPLAY ROOM MODAL */}
      <AnimatePresence>
        {selectedRoleplayUnit !== null && (
          <SpecialRoleplayRoom
            course={course}
            unitNumber={selectedRoleplayUnit}
            userProfile={userProfile}
            onUpdateProfile={onUpdateProfile}
            onClose={() => setSelectedRoleplayUnit(null)}
            theme={theme}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
