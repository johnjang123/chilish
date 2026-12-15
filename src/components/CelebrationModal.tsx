import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy, Flame, Award, Star, ArrowRight, CheckCircle2 } from 'lucide-react';
import BlueOwlMascot from './BlueOwlMascot';
import { UserProfile } from '../types';

interface CelebrationModalProps {
  xpReward: number;
  userProfile: UserProfile;
  streakMessage: string;
  onClose: () => void;
}

export default function CelebrationModal({ xpReward, userProfile, streakMessage, onClose }: CelebrationModalProps) {
  const [displayedXp, setDisplayedXp] = useState(0);
  const dailyGoal = userProfile.dailyGoalXp || 20;

  // Animate XP counter ticking upwards!
  useEffect(() => {
    let start = 0;
    const end = xpReward;
    if (start === end) return;

    const totalDuration = 1000; // 1 second
    const incrementTime = Math.floor(totalDuration / end);

    const timer = setInterval(() => {
      start += 1;
      setDisplayedXp(start);
      if (start >= end) {
        clearInterval(timer);
      }
    }, Math.max(incrementTime, 20));

    return () => clearInterval(timer);
  }, [xpReward]);

  // Generate lightweight floating confetti positions for elegant CSS-free background sparkles
  const [particles] = useState(() => 
    Array.from({ length: 24 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100 - 50, // -50vw to 50vw
      y: Math.random() * -100 - 50, // offset upwards
      scale: Math.random() * 0.6 + 0.4,
      color: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6'][Math.floor(Math.random() * 6)],
      rotation: Math.random() * 360,
      delay: Math.random() * 0.4
    }))
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
        {/* Floating Confetti Layer */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ x: `${p.x}vw`, y: '110vh', rotate: 0, opacity: 1 }}
              animate={{ 
                y: '-20vh', 
                x: `${p.x + (Math.random() * 20 - 10)}vw`,
                rotate: p.rotation + 360, 
                opacity: [1, 1, 0] 
              }}
              transition={{ 
                duration: 2.5 + Math.random() * 1.5, 
                delay: p.delay,
                ease: "easeOut",
                repeat: Infinity 
              }}
              className="absolute w-3.5 h-3.5 rounded-sm"
              style={{ 
                backgroundColor: p.color,
                transform: `scale(${p.scale})`
              }}
            />
          ))}
        </div>

        {/* Modal container */}
        <motion.div
          id="celebration-modal-card"
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 30 }}
          transition={{ type: "spring", damping: 25, stiffness: 180 }}
          className="bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-[32px] max-w-md w-full overflow-hidden shadow-2xl relative p-8 text-center space-y-6"
        >
          {/* Sparkles element */}
          <div className="absolute top-4 right-4 text-yellow-400 animate-spin-slow">
            <Sparkles size={28} className="fill-yellow-400" />
          </div>

          {/* Title Header */}
          <div className="space-y-1">
            <span className="text-[10px] font-black tracking-widest text-emerald-600 dark:text-emerald-400 uppercase bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full">
              LESSON COMPLETED SUCCESSFULLY
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
              참 잘했어요! 🦉
            </h2>
            <p className="text-xs text-slate-500 font-bold">
              치리와 함께 완벽하게 레슨 세션을 정복했습니다!
            </p>
          </div>

          {/* Chiri Mascot Celebration Animation */}
          <div className="relative w-36 h-36 mx-auto bg-gradient-to-tr from-blue-50 to-indigo-50/50 dark:from-slate-800/60 dark:to-slate-900/40 rounded-full p-4 flex items-center justify-center border border-blue-50 dark:border-slate-800">
            <div className="absolute inset-0 bg-blue-400/10 dark:bg-blue-400/20 rounded-full animate-ping pointer-events-none" />
            <BlueOwlMascot state="celebrate" size={110} animate={true} />
            
            <div className="absolute -bottom-2 right-1 bg-yellow-400 text-slate-950 p-2 rounded-2xl shadow-md border-2 border-white dark:border-slate-900 animate-bounce">
              <Star size={18} className="fill-slate-950" />
            </div>
          </div>

          {/* XP Earnings Display */}
          <div className="bg-blue-50/30 dark:bg-slate-950/30 border border-blue-50 dark:border-slate-850 rounded-2xl p-5 space-y-2">
            <span className="text-[11px] font-black text-slate-400 uppercase tracking-wider block">획득한 보상</span>
            <div className="flex items-center justify-center gap-2">
              <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-950/60 flex items-center justify-center shadow-inner">
                <Trophy size={20} className="text-yellow-600 fill-yellow-500" />
              </div>
              <span className="text-3xl font-black text-blue-600 dark:text-blue-400">
                +{displayedXp} <span className="text-lg font-bold text-slate-400">XP</span>
              </span>
            </div>

            {/* Daily Goal Progress Bar */}
            <div className="pt-2.5 space-y-1">
              <div className="flex justify-between items-center text-[11px] font-bold text-slate-500">
                <span>오늘 일일 목표 진척도</span>
                <span className="text-blue-600 dark:text-blue-400 font-black">
                  목표 {dailyGoal} XP
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min((userProfile.xp / dailyGoal) * 100, 100)}%` }}
                  transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 h-full rounded-full"
                />
              </div>
              <p className="text-[10px] text-slate-400 font-semibold text-left pt-0.5">
                현재 총 누적 {userProfile.xp} XP • {userProfile.xp >= dailyGoal ? '오늘의 일일 목표 달성! 축하해요 🎉' : `목표 달성까지 ${Math.max(0, dailyGoal - userProfile.xp)} XP 남음`}
              </p>
            </div>
          </div>

          {/* Streak message display */}
          <div className="p-4 bg-orange-50/50 dark:bg-orange-950/10 border border-orange-100 dark:border-orange-900/30 rounded-2xl flex items-center gap-3 text-left">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/40 rounded-xl text-orange-600 dark:text-orange-400 flex-shrink-0 animate-pulse">
              <Flame size={20} className="fill-orange-500 text-orange-500" />
            </div>
            <div>
              <span className="text-[10px] font-black text-orange-600 dark:text-orange-400 uppercase tracking-widest block">STREAK UPDATE</span>
              <p className="text-xs font-black text-slate-800 dark:text-orange-100 leading-normal">
                {userProfile.streak}일 연속 공부 달성! 🔥
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal mt-0.5">
                {streakMessage || "내일도 치리와 함께 영/중공부를 이어가요!"}
              </p>
            </div>
          </div>

          {/* Confirm/Continue Action Button */}
          <button
            id="celebration-confirm-btn"
            onClick={onClose}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 transform active:scale-98"
          >
            멋져요, 계속 공부하기!
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
