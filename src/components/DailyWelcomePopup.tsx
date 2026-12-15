import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, Calendar, Flame } from 'lucide-react';
import BlueOwlMascot from './BlueOwlMascot';
import { UserProfile, ThemeMode } from '../types';

interface DailyWelcomePopupProps {
  userProfile: UserProfile;
  theme: ThemeMode;
}

const GREETINGS = [
  {
    text: "안녕하세요! 오늘도 치리와 함께 영어와 중국어를 마스터해볼까요? 화이팅! 🦉",
    state: "happy" as const
  },
  {
    text: "오늘도 언어 정복을 향해 한 걸음 더! 치리와 즐겁게 학습해봐요! ✨",
    state: "wink" as const
  },
  {
    text: "꾸준함은 배신하지 않아요! 오늘도 칠리쉬와 함께 보람찬 하루를 만들어요! 🔥",
    state: "celebrate" as const
  },
  {
    text: "공부할 준비 되셨나요? 치리가 언제나 곁에서 든든하게 응원하고 있답니다! 💖",
    state: "happy" as const
  },
  {
    text: "똑똑똑! 치리가 기분 좋은 학습 에너지를 가득 품고 기다렸어요. 지금 시작해보세요! 🌱",
    state: "wink" as const
  }
];

export default function DailyWelcomePopup({ userProfile, theme }: DailyWelcomePopupProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [greeting, setGreeting] = useState(GREETINGS[0]);
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    // Determine the local date
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const today = `${year}-${month}-${day}`;
    
    // Check if the popup has been shown today
    const welcomeKey = `chailish_welcome_shown_${userProfile.name.toLowerCase()}_${today}`;
    const isShown = localStorage.getItem(welcomeKey);

    if (!isShown) {
      // Pick a random greeting based on the day of month to keep it stable yet dynamic, or pure random
      const index = now.getDate() % GREETINGS.length;
      setGreeting(GREETINGS[index]);
      
      const formattedDate = now.toLocaleDateString('ko-KR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long'
      });
      setDateStr(formattedDate);
      setIsOpen(true);
      
      // Mark as shown for today
      localStorage.setItem(welcomeKey, 'true');
    }
  }, [userProfile.name]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-x-0 top-0 z-50 flex justify-center p-4 pointer-events-none">
        <motion.div
          id="daily-welcome-popup"
          initial={{ y: -100, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -100, opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", damping: 20, stiffness: 120 }}
          className={`pointer-events-auto flex flex-col sm:flex-row items-center gap-4 p-5 rounded-3xl border shadow-2xl max-w-2xl w-full ${
            theme === 'dark' 
              ? 'bg-slate-800/95 border-slate-700 text-white backdrop-blur-md' 
              : 'bg-white/95 border-blue-100 text-slate-800 shadow-blue-500/5 backdrop-blur-md'
          }`}
        >
          {/* Chiri Mascot with Ping effect */}
          <div className="relative flex-shrink-0 bg-blue-50 dark:bg-slate-900 p-2.5 rounded-full border border-blue-100/50 dark:border-slate-800">
            <BlueOwlMascot state={greeting.state} size={50} animate={true} />
            <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse" />
          </div>

          {/* Core Content */}
          <div className="text-center sm:text-left flex-1 space-y-1">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="text-[10px] bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 px-2.5 py-0.5 rounded-full font-black tracking-wider flex items-center gap-1">
                <Calendar size={10} />
                {dateStr}
              </span>
              {userProfile.streak > 0 && (
                <span className="text-[10px] bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-300 px-2.5 py-0.5 rounded-full font-black flex items-center gap-1">
                  <Flame size={10} className="fill-orange-500 text-orange-500" />
                  {userProfile.streak}일 연속 달리는 중!
                </span>
              )}
            </div>
            
            <h4 className="text-sm font-black text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-1">
              반가워요, {userProfile.name}님! <Sparkles size={14} className="text-yellow-500 fill-yellow-400" />
            </h4>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 leading-relaxed">
              {greeting.text}
            </p>
          </div>

          {/* Close Action Buttons */}
          <div className="flex-shrink-0 flex items-center gap-2">
            <button
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl shadow-md shadow-blue-500/10 transition-colors"
            >
              공부하러 가기
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl transition-colors text-slate-400 dark:text-slate-500"
              title="닫기"
            >
              <X size={16} />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
