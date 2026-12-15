import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Star, Trophy, ArrowRight, Award } from 'lucide-react';
import BlueOwlMascot from './BlueOwlMascot';
import { getLevelIcon, getLevelDetails } from '../utils/level';

interface LevelUpCelebrationModalProps {
  levelNumber: number;
  xp: number;
  onClose: () => void;
}

export default function LevelUpCelebrationModal({
  levelNumber,
  xp,
  onClose
}: LevelUpCelebrationModalProps) {
  const currentLevelDetails = getLevelDetails(xp);

  // Generate confetti sparkles for background
  const [particles] = useState(() =>
    Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100 - 50,
      y: Math.random() * -120 - 40,
      scale: Math.random() * 0.7 + 0.3,
      color: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6', '#F43F5E'][Math.floor(Math.random() * 7)],
      rotation: Math.random() * 360,
      delay: Math.random() * 0.5
    }))
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
        {/* Floating confetti sparkles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ x: `${p.x}vw`, y: '110vh', rotate: 0, opacity: 1 }}
              animate={{
                y: '-20vh',
                x: `${p.x + (Math.random() * 24 - 12)}vw`,
                rotate: p.rotation + 360,
                opacity: [1, 1, 0]
              }}
              transition={{
                duration: 2.2 + Math.random() * 1.8,
                delay: p.delay,
                ease: "easeOut",
                repeat: Infinity
              }}
              className="absolute w-3 h-3 rounded-full"
              style={{
                backgroundColor: p.color,
                transform: `scale(${p.scale})`
              }}
            />
          ))}
        </div>

        {/* Modal Container */}
        <motion.div
          id="level-up-celebration-card"
          initial={{ scale: 0.8, opacity: 0, y: 40 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.8, opacity: 0, y: 40 }}
          transition={{ type: "spring", damping: 20, stiffness: 160 }}
          className="bg-white dark:bg-slate-900 border-2 border-yellow-400 dark:border-yellow-500 rounded-[36px] max-w-md w-full overflow-hidden shadow-2xl relative p-8 text-center space-y-6"
        >
          {/* Glowing Top Aura */}
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-yellow-400 via-orange-500 to-indigo-600" />

          {/* Sparkly Top Corner Accent */}
          <div className="absolute top-5 right-5 text-yellow-500 animate-pulse">
            <Sparkles size={28} className="fill-yellow-500" />
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-black tracking-widest text-yellow-600 dark:text-yellow-400 uppercase bg-yellow-50 dark:bg-yellow-950/40 px-3 py-1.5 rounded-full border border-yellow-200/40 inline-block">
              LEVEL COMPLETED & LEAPED 🚀
            </span>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mt-2">
              축하합니다! 레벨 업 🎉
            </h2>
            <p className="text-xs text-slate-400 font-bold">
              회원님의 지식 성장 속도가 엄청납니다!
            </p>
          </div>

          {/* Dynamic Level Emblem circle container */}
          <div className="relative w-36 h-36 mx-auto bg-gradient-to-tr from-yellow-400/10 to-orange-500/10 rounded-full flex items-center justify-center p-3 border-2 border-yellow-300">
            <div className="absolute inset-0 bg-yellow-400/20 rounded-full animate-ping pointer-events-none" />
            <BlueOwlMascot state="celebrate" size={110} animate={true} />

            {/* Float Badge Level Number */}
            <div className="absolute -bottom-2 -right-1 bg-yellow-500 text-slate-950 px-3.5 py-1.5 rounded-2xl shadow-md border-2 border-white dark:border-slate-900 font-black text-sm flex items-center gap-1">
              <span>Lv.</span>
              <span className="text-base font-black">{levelNumber}</span>
            </div>
          </div>

          {/* New level description card */}
          <div className="p-5 bg-yellow-50/40 dark:bg-slate-950/40 border border-yellow-100 dark:border-slate-800 rounded-3xl space-y-3">
            <div className="flex items-center justify-center gap-2">
              {/* Dynamic Level Icon based on levelNumber */}
              <div className="p-2.5 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-yellow-100">
                {getLevelIcon(levelNumber, 24)}
              </div>
              <div className="text-left">
                <span className="text-[10px] font-black text-yellow-600 dark:text-yellow-400 block uppercase">새로운 지위 등급</span>
                <span className="text-base font-black text-slate-850 dark:text-slate-100">
                  레벨 {levelNumber} 달성! ({currentLevelDetails.shortName} 리그)
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-bold border-t border-slate-100 dark:border-slate-800 pt-2 text-center">
              🦉 <strong>치리의 메세지:</strong> "대단해요! 벌써 레벨 {levelNumber}이라니, 매일 매일 성장하는 모습이 정말 눈부셔요! {levelNumber >= 5 ? '이제 중급 마스터에 진입하셨네요!' : '앞으로도 더 높은 단계까지 저와 함께 도전해 봐요!'}"
            </p>
          </div>

          {/* Action button */}
          <button
            id="level-up-confirm-btn"
            onClick={onClose}
            className="w-full py-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-black rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
          >
            <span>도전 계속하기!</span>
            <ArrowRight size={16} />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
