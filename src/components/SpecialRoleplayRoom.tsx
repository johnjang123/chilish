import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, Volume2, ArrowLeft, ArrowRight, Check, Award, AlertCircle, Info, Sparkles } from 'lucide-react';
import { Course, UserProfile } from '../types';
import BlueOwlMascot from './BlueOwlMascot';

interface SpecialRoleplayRoomProps {
  course: Course;
  unitNumber: number;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onClose: () => void;
  theme: 'light' | 'dark';
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  translation?: string;
  feedback?: string | null;
}

export default function SpecialRoleplayRoom({
  course,
  unitNumber,
  userProfile,
  onUpdateProfile,
  onClose,
  theme
}: SpecialRoleplayRoomProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [ended, setEnded] = useState(false);
  
  // Voice & Speech states
  const [isListening, setIsListening] = useState(false);
  const [userTranscript, setUserTranscript] = useState('');
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scenario details
  const isChinese = course === 'zh';
  let scenarioTitle = "";
  let scenarioDetail = "";
  let situationGoal = "";

  if (unitNumber === 3) {
    scenarioTitle = isChinese ? "베이징 호텔 체크인 🏨" : "Manhattan Hotel Check-In 🏨";
    scenarioDetail = isChinese
      ? "베이징의 고급 호텔 프런트 데스크에서 직원을 만나 체크인을 진행하는 상황입니다."
      : "You just arrived at a premium hotel in Manhattan and need to check in at the front desk.";
    situationGoal = isChinese
      ? "예약 내역을 확인하고, 방 열쇠(房卡)를 성공적으로 수령해 대화를 마무리해 보세요."
      : "Confirm your booking details, ask for your room key, and successfully finish the check-in.";
  } else if (unitNumber === 6) {
    scenarioTitle = isChinese ? "상하이 카페 주문 ☕" : "London Cafe Ordering ☕";
    scenarioDetail = isChinese
      ? "상하이의 세련된 카페에서 바리스타에게 음료와 디저트를 주문하는 상황입니다."
      : "You are ordering coffee and a warm pastry at a cozy cafe in London.";
    situationGoal = isChinese
      ? "원하는 커피와 디저트를 주문하고 가격을 확인하여 결제 요청까지 완성해 보세요."
      : "Order your favorite coffee and dessert, confirm the price, and request to pay.";
  } else {
    scenarioTitle = isChinese ? "길거리 지하철역 길찾기 🗺️" : "Subway Station Directions 🗺️";
    scenarioDetail = isChinese
      ? "길을 잃은 상황에서 지나가는 베이징 시민에게 지하철역으로 가는 길을 물어보는 상황입니다."
      : "You are a lost tourist in Manhattan and need to ask a friendly local passerby for directions to the nearest subway station.";
    situationGoal = isChinese
      ? "지하철역이 어디 있는지 공손하게 질문하고, 고마움을 표해 대화를 아름답게 마쳐 보세요."
      : "Politely ask where the subway station is, understand the route, and thank them to wrap up the conversation.";
  }

  // Text-To-Speech
  const speak = (text: string) => {
    if (isMuted || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.replace(/\([^)]*\)/g, '').trim());
    utterance.lang = isChinese ? 'zh-CN' : 'en-US';
    utterance.rate = 0.85;
    window.speechSynthesis.speak(utterance);
  };

  // Start Scenario
  useEffect(() => {
    const initRoleplay = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/roleplay/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            course,
            unitNumber,
            messages: [] // empty sends starting turn
          })
        });

        if (!response.ok) throw new Error("Failed to start roleplay");
        const data = await response.json();
        
        const initialMessage: ChatMessage = {
          role: 'assistant',
          content: data.reply,
          translation: data.translation,
          feedback: data.feedback
        };
        
        setMessages([initialMessage]);
        speak(data.reply);
      } catch (err) {
        console.error(err);
        const fallbackMsg: ChatMessage = {
          role: 'assistant',
          content: isChinese ? "您好！请问有什么我可以帮您的吗？" : "Hello! Welcome! How can I assist you today?",
          translation: isChinese ? "안녕하세요! 무엇을 도와드릴까요?" : "안녕하세요! 오늘 무엇을 도와드릴까요?"
        };
        setMessages([fallbackMsg]);
        speak(fallbackMsg.content);
      } finally {
        setLoading(false);
      }
    };

    initRoleplay();
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [course, unitNumber]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Web Speech API
  const startSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setSpeechError("이 브라우저에서는 음성 인식을 지원하지 않습니다. 텍스트 시뮬레이터로 전송합니다.");
      
      // Fallback text input simulation
      const text = prompt("음성 인식이 미지원되어 키보드로 답변을 입력할 수 있습니다:", "");
      if (text) {
        handleUserResponse(text);
      }
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRec();
    rec.lang = isChinese ? 'zh-CN' : 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    setIsListening(true);
    setSpeechError(null);
    rec.start();

    rec.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript;
      setUserTranscript(speechToText);
      handleUserResponse(speechToText);
    };

    rec.onerror = (e: any) => {
      console.error(e);
      setSpeechError("음성 입력 중 오류가 발생했습니다. 다시 클릭하고 말씀해 주세요.");
    };

    rec.onend = () => {
      setIsListening(false);
    };
  };

  const handleUserResponse = async (text: string) => {
    if (!text.trim()) return;
    
    const userMsg: ChatMessage = {
      role: 'user',
      content: text
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setLoading(true);

    try {
      // Map message format for Gemini API
      const apiMessages = newMessages.map(m => ({
        role: m.role,
        content: m.content
      }));

      const response = await fetch('/api/roleplay/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          course,
          unitNumber,
          messages: apiMessages
        })
      });

      if (!response.ok) throw new Error("Roleplay communication failed");
      const data = await response.json();

      const aiMsg: ChatMessage = {
        role: 'assistant',
        content: data.reply,
        translation: data.translation,
        feedback: data.feedback,
      };

      setMessages(prev => [...prev, aiMsg]);
      speak(data.reply);

      if (data.ended) {
        setEnded(true);
      }
    } catch (err) {
      console.error(err);
      const aiErrorMsg: ChatMessage = {
        role: 'assistant',
        content: isChinese ? "太好了！今天的对话非常成功，祝您旅途愉快！" : "Amazing! Today's practice was highly successful. Have a wonderful rest of your day!",
        translation: isChinese ? "정말 훌륭합니다! 오늘의 대화가 매우 성공적이었어요. 즐거운 여행 되세요!" : "놀랍습니다! 오늘의 연습이 아주 성공적이었어요. 좋은 하루 보내세요!"
      };
      setMessages(prev => [...prev, aiErrorMsg]);
      speak(aiErrorMsg.content);
      setEnded(true);
    } finally {
      setLoading(false);
    }
  };

  const finishRoleplay = () => {
    // Award 100 XP to the user
    const rewardXP = 100;
    
    // Add custom activity log
    const todayStr = new Date().toISOString().split('T')[0];
    const currentActivityLogs = userProfile.activityLogs || [];
    
    // Check if entry for today exists
    const todayLogIndex = currentActivityLogs.findIndex(log => log.date === todayStr);
    let updatedLogs = [...currentActivityLogs];
    
    if (todayLogIndex >= 0) {
      updatedLogs[todayLogIndex] = {
        ...updatedLogs[todayLogIndex],
        xpEarned: updatedLogs[todayLogIndex].xpEarned + rewardXP,
        studyTimeSeconds: updatedLogs[todayLogIndex].studyTimeSeconds + 300 // estimate 5 mins for roleplay
      };
    } else {
      updatedLogs.push({
        date: todayStr,
        studyTimeSeconds: 300,
        xpEarned: rewardXP
      });
    }

    // Mark unit special lesson as completed
    const completedSpecialKey = `${course}-special-unit-${unitNumber}`;
    const alreadyCompleted = userProfile.completedLessons.includes(completedSpecialKey);
    const updatedCompletedLessons = alreadyCompleted 
      ? userProfile.completedLessons 
      : [...userProfile.completedLessons, completedSpecialKey];

    const updatedProfile = {
      ...userProfile,
      xp: userProfile.xp + rewardXP,
      activityLogs: updatedLogs,
      completedLessons: updatedCompletedLessons
    };

    onUpdateProfile(updatedProfile);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#F9FBFF] dark:bg-slate-950 overflow-hidden">
      {/* Upper Navigation Bar */}
      <div className="sticky top-0 z-10 w-full px-6 py-4 flex items-center justify-between border-b border-blue-50 dark:border-slate-800 bg-white dark:bg-slate-900/90 backdrop-blur-md">
        <button
          onClick={onClose}
          className="p-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-2 font-black text-xs text-slate-500"
        >
          <ArrowLeft size={16} />
          <span>대화 포기하기</span>
        </button>

        <div className="flex items-center gap-2">
          <Sparkles className="text-amber-500 animate-pulse" size={18} />
          <span className="font-black text-xs px-3 py-1.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400">
            유닛 {unitNumber} 특별 상황극 레슨 🎙️
          </span>
        </div>

        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`p-2.5 rounded-2xl border transition-all text-xs font-black ${
            isMuted 
              ? 'bg-slate-100 border-slate-200 text-slate-400' 
              : 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950/40 dark:border-blue-900/40'
          }`}
        >
          <Volume2 size={16} />
        </button>
      </div>

      {/* Scenario Overview Header */}
      <div className="px-6 py-5 bg-gradient-to-r from-blue-500/5 to-indigo-500/5 border-b border-blue-100/20 text-center max-w-4xl mx-auto w-full mt-4 rounded-3xl">
        <h2 className="text-lg font-black text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2">
          <span>{scenarioTitle}</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          {scenarioDetail}
        </p>
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] font-bold text-blue-600 bg-white dark:bg-slate-900/40 px-3 py-1.5 rounded-2xl w-fit mx-auto shadow-sm border border-blue-50">
          <Info size={13} />
          <span>미션 목표: {situationGoal}</span>
        </div>
      </div>

      {/* Chat Conversation Logs */}
      <div className="flex-1 overflow-y-auto px-6 py-6 max-w-4xl mx-auto w-full space-y-5">
        {messages.map((msg, index) => {
          const isAi = msg.role === 'assistant';
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3.5 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {isAi && (
                <div className="self-end pb-1">
                  <BlueOwlMascot state={ended ? 'happy' : 'neutral'} size={38} />
                </div>
              )}

              <div className="space-y-1.5 max-w-[80%]">
                <div className={`p-4 rounded-3xl text-sm font-semibold leading-relaxed relative ${
                  isAi 
                    ? 'bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none shadow-sm'
                    : 'bg-blue-600 text-white rounded-br-none shadow-md'
                }`}>
                  <p className={isAi ? "font-black text-base tracking-wide" : "font-extrabold tracking-wide"}>
                    {msg.content}
                  </p>
                  
                  {isAi && msg.translation && (
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5 border-t border-slate-50 dark:border-slate-800/50 pt-1.5">
                      {msg.translation}
                    </p>
                  )}

                  {isAi && (
                    <button
                      onClick={() => speak(msg.content)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <Volume2 size={15} />
                    </button>
                  )}
                </div>

                {/* Chiri's helpful correction feedback */}
                {isAi && msg.feedback && (
                  <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 text-xs text-amber-800 dark:text-amber-400 font-extrabold flex items-start gap-2 text-left"
                  >
                    <Info size={14} className="mt-0.5 flex-shrink-0 text-amber-600" />
                    <div>
                      <span className="text-[10px] uppercase font-black tracking-wider text-amber-600 block mb-0.5">치리의 맞춤 코칭 💡</span>
                      <span>{msg.feedback}</span>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          );
        })}

        {loading && (
          <div className="flex gap-3">
            <BlueOwlMascot state="wink" size={38} />
            <div className="bg-white dark:bg-slate-900 border p-4 rounded-3xl rounded-bl-none shadow-sm text-xs font-black text-slate-400 flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.2s]" />
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:0.4s]" />
              <span>치리가 답변을 생각하는 중...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Speech input & Status footer controls */}
      <div className="sticky bottom-0 z-10 w-full p-6 border-t border-slate-200/60 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col items-center justify-center gap-4">
        {speechError && (
          <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/30 text-rose-700 dark:text-rose-400 text-xs font-black flex items-center gap-2 max-w-lg">
            <AlertCircle size={15} />
            <span>{speechError}</span>
          </div>
        )}

        {ended ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-xl text-center space-y-4"
          >
            <div className="p-6 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-3xl shadow-xl flex flex-col items-center gap-3">
              <Award className="text-yellow-200 animate-bounce" size={48} />
              <div>
                <h3 className="text-xl font-black">상황극 완료! 🎙️🎉</h3>
                <p className="text-xs text-yellow-100 font-extrabold mt-1">치리와의 실제 대화를 성공적으로 끝냈습니다. 실력이 쑥쑥 늘었어요!</p>
              </div>
              <div className="text-base font-black px-4 py-1.5 rounded-full bg-white text-orange-600 shadow-sm mt-1">
                +100 XP 보너스 획득! ⚡
              </div>
            </div>

            <button
              id="finish-roleplay-btn"
              onClick={finishRoleplay}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl text-base shadow-lg transition-transform hover:scale-101 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>완료하고 학습 맵으로 복귀하기</span>
              <ArrowRight size={18} />
            </button>
          </motion.div>
        ) : (
          <div className="w-full max-w-xl flex flex-col items-center gap-3">
            <p className="text-xs font-black text-slate-400">
              {isListening 
                ? "듣고 있습니다... 말씀해 보세요! 🎙️" 
                : "마이크 버튼을 클릭하여 상대방에게 답변을 말해보세요."}
            </p>

            <div className="flex items-center gap-4 w-full">
              <button
                id="mic-roleplay-btn"
                disabled={loading}
                onClick={startSpeechRecognition}
                className={`flex-1 py-4 px-6 rounded-2xl font-black text-sm shadow-md flex items-center justify-center gap-3 transition-all ${
                  isListening
                    ? 'bg-amber-500 hover:bg-amber-600 text-white animate-pulse'
                    : 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer disabled:bg-slate-200'
                }`}
              >
                {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                <span>{isListening ? "녹음 종료하기" : "마이크 켜고 말하기 🎙️"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
