import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Trophy, Star, X } from 'lucide-react';
import BlueOwlMascot from './BlueOwlMascot';

interface FireworksCelebrationProps {
  dailyGoal: number;
  currentXp: number;
  onClose: () => void;
}

interface Particle {
  id: string;
  x: number;
  y: number;
  tx: number; // target X offset
  ty: number; // target Y offset
  color: string;
  size: number;
}

interface Burst {
  id: string;
  x: number; // percentage width
  y: number; // percentage height
  particles: Particle[];
}

export default function FireworksCelebration({ dailyGoal, currentXp, onClose }: FireworksCelebrationProps) {
  const [bursts, setBursts] = useState<Burst[]>([]);

  // Generate a firework burst at a given coordinate
  const generateBurst = (cx: number, cy: number): Burst => {
    const colors = [
      '#FF2E93', '#FF8A00', '#FFD600', '#00E5FF', '#00FF66', 
      '#7B2CBF', '#FF007A', '#3B82F6', '#10B981', '#F59E0B'
    ];
    const particleCount = 20 + Math.floor(Math.random() * 15);
    const particles: Particle[] = [];
    const burstId = Math.random().toString(36).substring(2, 9);

    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * 2 * Math.PI + (Math.random() * 0.4 - 0.2);
      const distance = 80 + Math.random() * 120; // explosive radius
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance + 40; // add simulated gravity drop
      const color = colors[Math.floor(Math.random() * colors.length)];
      const size = 6 + Math.random() * 8;

      particles.push({
        id: `${burstId}-p-${i}`,
        x: cx,
        y: cy,
        tx,
        ty,
        color,
        size
      });
    }

    return {
      id: burstId,
      x: cx,
      y: cy,
      particles
    };
  };

  // Automatically trigger firework bursts
  useEffect(() => {
    // Initial bursts
    const initialBursts = [
      generateBurst(30, 35),
      generateBurst(70, 40),
      generateBurst(50, 25)
    ];
    setBursts(initialBursts);

    // Keep adding random bursts over time
    const interval = setInterval(() => {
      const rx = 15 + Math.random() * 70; // 15% to 85% width
      const ry = 15 + Math.random() * 45; // 15% to 60% height
      const newBurst = generateBurst(rx, ry);
      setBursts((prev) => [...prev.slice(-4), newBurst]); // Keep max 5 bursts active
    }, 800);

    // Auto close after 7 seconds if the user doesn't close it
    const timeout = setTimeout(() => {
      onClose();
    }, 8000);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [onClose]);

  return (
    <AnimatePresence>
      <div 
        id="fireworks-celebration-overlay"
        className="fixed inset-0 bg-slate-950/90 backdrop-blur-md z-[60] flex flex-col items-center justify-center p-4 overflow-hidden"
      >
        {/* Firework Burst Layer */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {bursts.map((b) => (
            <div 
              key={b.id} 
              className="absolute" 
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
            >
              {b.particles.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ 
                    x: p.tx, 
                    y: p.ty, 
                    scale: [1, 1.2, 0],
                    opacity: [1, 1, 0.8, 0] 
                  }}
                  transition={{ 
                    duration: 1.4 + Math.random() * 0.6,
                    ease: "easeOut"
                  }}
                  className="absolute rounded-full"
                  style={{
                    backgroundColor: p.color,
                    width: p.size,
                    height: p.size,
                    boxShadow: `0 0 12px ${p.color}, 0 0 20px ${p.color}88`,
                    marginLeft: -p.size / 2,
                    marginTop: -p.size / 2
                  }}
                />
              ))}
            </div>
          ))}
        </div>

        {/* Content Box */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          transition={{ type: "spring", damping: 25, stiffness: 180 }}
          className="bg-white/10 dark:bg-slate-900/40 border border-white/20 backdrop-blur-xl rounded-[36px] max-w-md w-full p-8 text-center space-y-6 relative shadow-2xl z-10"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors"
            title="닫기"
          >
            <X size={18} />
          </button>

          {/* Trophy Header */}
          <div className="mx-auto w-16 h-16 rounded-3xl bg-yellow-400 text-slate-950 flex items-center justify-center shadow-lg shadow-yellow-500/20 animate-bounce">
            <Trophy size={32} className="fill-slate-950" />
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-black tracking-widest text-yellow-300 uppercase bg-yellow-400/10 px-3 py-1 rounded-full border border-yellow-400/30">
              DAILY XP GOAL COMPLETED!
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-white mt-3">
              오늘의 일일 목표 달성! 🎉
            </h2>
            <p className="text-xs text-slate-300 font-bold max-w-xs mx-auto">
              꾸준한 노력이 눈부신 결실을 맺었습니다! 하루 하루 차곡차곡 쌓인 실력이 어느새 태산이 될 거예요.
            </p>
          </div>

          {/* Chiri Mascot in Astronaut / Celeb mode */}
          <div className="relative w-32 h-32 mx-auto">
            <BlueOwlMascot state="celebrate" size={120} animate={true} />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 10, ease: "linear", repeat: Infinity }}
              className="absolute inset-0 border border-dashed border-white/20 rounded-full"
            />
            <div className="absolute -top-1 -right-1 text-yellow-300">
              <Sparkles size={18} className="animate-pulse" />
            </div>
          </div>

          {/* Stat indicators */}
          <div className="grid grid-cols-2 gap-3.5 pt-2">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-left">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">나의 목표 XP</span>
              <span className="text-xl font-extrabold text-yellow-400">{dailyGoal} XP</span>
            </div>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 text-left">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">현재 획득 XP</span>
              <span className="text-xl font-extrabold text-blue-400">{currentXp} XP</span>
            </div>
          </div>

          <p className="text-xs font-black text-emerald-400">
            치리가 당신의 위대한 성장을 진심으로 기뻐하고 있어요! 🦉💖
          </p>

          <button
            onClick={onClose}
            className="w-full py-4 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-slate-950 font-black text-sm rounded-2xl shadow-xl transition-all hover:scale-102 active:scale-98"
          >
            기쁜 마음으로 계속하기
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
