import React from 'react';
import { Award, Zap, Star, ShieldCheck, Flame, Sparkles, Trophy, Crown } from 'lucide-react';

export interface LevelDetails {
  id: string;
  name: string;
  shortName: string;
  colorClass: string;
  bgGradient: string;
  progressBg: string;
  description: string;
  minXp: number;
  maxXp: number;
  iconSmall: React.ReactNode;
  iconLarge: React.ReactNode;
}

// Map level number (from XP) to dynamic icons
export function getLevelIcon(levelNumber: number, size: number = 24) {
  if (levelNumber === 1) {
    return <Award size={size} className="text-amber-600 fill-amber-500/10" />;
  } else if (levelNumber === 2) {
    return <Zap size={size} className="text-blue-500 fill-blue-500/10" />;
  } else if (levelNumber === 3) {
    return <Star size={size} className="text-indigo-500 fill-indigo-500/10" />;
  } else if (levelNumber === 4) {
    return <ShieldCheck size={size} className="text-emerald-500 fill-emerald-500/10" />;
  } else if (levelNumber === 5) {
    return <Flame size={size} className="text-orange-500 fill-orange-500/10" />;
  } else if (levelNumber === 6) {
    return <Sparkles size={size} className="text-cyan-500 fill-cyan-400/10" />;
  } else if (levelNumber === 7) {
    return <Trophy size={size} className="text-yellow-500 fill-yellow-400/10" />;
  } else {
    return <Crown size={size} className="text-purple-600 fill-purple-500/10 animate-pulse" />;
  }
}

export function getLevelDetails(xp: number): LevelDetails {
  if (xp <= 150) {
    return {
      id: 'bronze',
      name: '브론즈 (Bronze)',
      shortName: '브론즈',
      colorClass: 'bg-amber-50/80 border-amber-200 text-amber-800 dark:bg-amber-950/30 dark:border-amber-900/40 dark:text-amber-300',
      bgGradient: 'from-amber-500/10 via-amber-600/5 to-transparent',
      progressBg: 'bg-amber-600',
      description: '학습의 시작단계입니다. 꾸준히 XP를 쌓아 실버 등급으로 레벨업하세요! 🌱',
      minXp: 0,
      maxXp: 150,
      iconSmall: <Award size={12} className="text-amber-700 fill-amber-600/30" />,
      iconLarge: <Award size={44} className="text-amber-600 fill-amber-500/10" />
    };
  } else if (xp <= 400) {
    return {
      id: 'silver',
      name: '실버 (Silver)',
      shortName: '실버',
      colorClass: 'bg-slate-100 border-slate-200 text-slate-700 dark:bg-slate-800/60 dark:border-slate-750 dark:text-slate-200',
      bgGradient: 'from-slate-400/10 via-slate-500/5 to-transparent',
      progressBg: 'bg-slate-500',
      description: '어엿한 중급 학습자입니다! 매일 성실한 공부로 멋진 골드 등급을 향해 나아가세요! ✨',
      minXp: 150,
      maxXp: 400,
      iconSmall: <Award size={12} className="text-slate-400 fill-slate-300" />,
      iconLarge: <Award size={44} className="text-slate-400 fill-slate-300/30" />
    };
  } else if (xp <= 800) {
    return {
      id: 'gold',
      name: '골드 (Gold)',
      shortName: '골드',
      colorClass: 'bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-950/20 dark:border-yellow-900/40 dark:text-yellow-300',
      bgGradient: 'from-yellow-400/10 via-yellow-500/5 to-transparent',
      progressBg: 'bg-yellow-500',
      description: '빛나는 골드 등급! 치리가 감탄할 만한 열정을 가지고 계시네요. 플래티넘에 도전하세요! 🔥',
      minXp: 400,
      maxXp: 800,
      iconSmall: <Trophy size={12} className="text-yellow-500 fill-yellow-400/40" />,
      iconLarge: <Trophy size={44} className="text-yellow-500 fill-yellow-400/10" />
    };
  } else if (xp <= 1500) {
    return {
      id: 'platinum',
      name: '플래티넘 (Platinum)',
      shortName: '플래티넘',
      colorClass: 'bg-cyan-50 border-cyan-200 text-cyan-800 dark:bg-cyan-950/20 dark:border-cyan-900/40 dark:text-cyan-300',
      bgGradient: 'from-cyan-400/10 via-cyan-500/5 to-transparent',
      progressBg: 'bg-cyan-500',
      description: '최상위 학습자 등급인 플래티넘! 전 세계 칠리쉬 학습자 중 최고의 모범생입니다. 다이아몬드가 코앞이에요! ⚡',
      minXp: 800,
      maxXp: 1500,
      iconSmall: <Sparkles size={12} className="text-cyan-500 fill-cyan-400/20" />,
      iconLarge: <Sparkles size={44} className="text-cyan-500 fill-cyan-400/10" />
    };
  } else {
    return {
      id: 'diamond',
      name: '다이아몬드 (Diamond)',
      shortName: '다이아몬드',
      colorClass: 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/20 dark:border-indigo-900/40 dark:text-indigo-300',
      bgGradient: 'from-indigo-500/15 via-purple-500/5 to-transparent',
      progressBg: 'bg-indigo-600',
      description: '전설적인 신의 등급, 다이아몬드! 치리와 온 세상이 경의를 표합니다. 당신이 바로 칠리쉬 마스터입니다! 👑',
      minXp: 1500,
      maxXp: 1500,
      iconSmall: <Trophy size={12} className="text-indigo-500 fill-indigo-400/20" />,
      iconLarge: <Trophy size={44} className="text-indigo-600 fill-indigo-500/20 animate-pulse" />
    };
  }
}
