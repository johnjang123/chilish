import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Award, Zap, Sparkles, Globe, LogOut, CheckCircle2, Trophy, Flame, FlameKindling, ShieldAlert, Star, ShieldCheck, Bell, BellRing, Target, BarChart2, Calendar, Crown } from 'lucide-react';
import { UserProfile, Badge, ThemeMode } from '../types';
import { BADGES } from '../data/lessons';
import BlueOwlMascot from './BlueOwlMascot';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import { getLevelDetails, getLevelIcon } from '../utils/level';

interface ProfileTabProps {
  userProfile: UserProfile;
  onUpdateProfile: (updatedProfile: UserProfile) => void;
  onLogout: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
}

export default function ProfileTab({
  userProfile,
  onUpdateProfile,
  onLogout,
  theme,
  toggleTheme,
}: ProfileTabProps) {

  const [permissionStatus, setPermissionStatus] = useState<NotificationPermission | 'unsupported'>(() => {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const [notificationTime, setNotificationTime] = useState(userProfile.notificationTime || '20:00');

  // Synchronize internal notification state with profile updates
  useEffect(() => {
    if (userProfile.notificationTime) {
      setNotificationTime(userProfile.notificationTime);
    }
  }, [userProfile.notificationTime]);

  // Convert "HH:MM" to slider value (0 to 95)
  const timeToSliderValue = (timeStr: string): number => {
    if (!timeStr) return 80; // default 20:00
    const [hStr, mStr] = timeStr.split(':');
    const h = parseInt(hStr, 10) || 0;
    const m = parseInt(mStr, 10) || 0;
    const totalMinutes = h * 60 + m;
    return Math.min(95, Math.max(0, Math.round(totalMinutes / 15)));
  };

  // Convert slider value (0 to 95) to "HH:MM"
  const sliderValueToTime = (val: number): string => {
    const totalMinutes = val * 15;
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };

  // Convert "HH:MM" to Korean 12-hour format display (e.g., "오후 08:30")
  const formatTimeKorean = (timeStr: string): string => {
    if (!timeStr) return '오후 08시 00분';
    const [hStr, mStr] = timeStr.split(':');
    const h = parseInt(hStr, 10) || 0;
    const m = parseInt(mStr, 10) || 0;
    const isPm = h >= 12;
    const displayHour = h === 0 ? 12 : h > 12 ? h - 12 : h;
    const amPm = isPm ? '오후' : '오전';
    return `${amPm} ${String(displayHour).padStart(2, '0')}시 ${String(m).padStart(2, '0')}분`;
  };

  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNotificationTime(val);
    onUpdateProfile({
      ...userProfile,
      notificationTime: val
    });
  };

  const handleToggleNotifications = () => {
    const nextVal = !userProfile.notificationsEnabled;
    onUpdateProfile({
      ...userProfile,
      notificationsEnabled: nextVal
    });
  };

  const requestNotificationPermission = () => {
    if (!('Notification' in window)) return;
    Notification.requestPermission().then((permission) => {
      setPermissionStatus(permission);
      if (permission === 'granted') {
        onUpdateProfile({
          ...userProfile,
          notificationsEnabled: true
        });
      }
    });
  };

  const triggerTestNotification = () => {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    try {
      new Notification("Chilish 테스트 알림 🔔", {
        body: `와우, 알림 전송이 정상 연동되었습니다! 매일 ${notificationTime}에 알림으로 인사드릴게요! 🦉`,
      });
    } catch (e) {
      console.error(e);
    }
  };

  // Map badge string to lucide icons
  const getBadgeIcon = (iconName: string, size: number = 24) => {
    switch (iconName) {
      case 'Award':
        return <Award size={size} />;
      case 'Zap':
        return <Zap size={size} />;
      case 'Sparkles':
        return <Sparkles size={size} />;
      case 'Globe':
        return <Globe size={size} />;
      default:
        return <Award size={size} />;
    }
  };

  const levelNumber = Math.floor(userProfile.xp / 100) + 1;
  const currentLevel = getLevelDetails(userProfile.xp);

  return (
    <div className="max-w-4xl mx-auto py-4 space-y-8">
      
      {/* Upper Profile Hero card */}
      <div className={`p-6 md:p-8 rounded-3xl border transition-all duration-300 ${
        theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
      }`}>
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
          {/* Avatar Area with mascot background */}
          <div className="relative">
            <div className="w-28 h-28 rounded-full bg-blue-100 dark:bg-blue-950/50 border-4 border-blue-500/30 flex items-center justify-center overflow-hidden">
              <BlueOwlMascot state="wink" size={100} animate={true} />
            </div>
            <span className={`absolute bottom-0 right-0 p-1.5 rounded-full border-2 border-white dark:border-slate-800 shadow-md flex items-center justify-center ${
              currentLevel.shortName === '브론즈' ? 'bg-amber-600 text-white' :
              currentLevel.shortName === '실버' ? 'bg-slate-500 text-white' :
              currentLevel.shortName === '골드' ? 'bg-yellow-500 text-white' :
              currentLevel.shortName === '플래티넘' ? 'bg-cyan-500 text-white' :
              'bg-indigo-600 text-white animate-bounce'
            }`}>
              {React.cloneElement(getLevelIcon(levelNumber, 14) as React.ReactElement, { className: "text-white fill-white/20 stroke-[3px]" })}
            </span>
          </div>

          <div className="flex-1 space-y-4">
            <div>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                <h2 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-white">
                  {userProfile.name}
                </h2>
                <span className={`text-xs font-black px-2.5 py-1 rounded-full border flex items-center gap-1.5 ${currentLevel.colorClass}`}>
                  {getLevelIcon(levelNumber, 13)}
                  Lv.{levelNumber} • {currentLevel.shortName} 리그 회원
                </span>
              </div>
              <p className="text-sm text-slate-400 mt-1">차이리시와 함께 든든하게 언어를 배우는 중 🦉</p>
            </div>

            {/* Core Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-blue-50/30 dark:bg-slate-900/40 p-3 rounded-2xl text-center border border-blue-100/50 dark:border-slate-800/40">
                <span className="text-xs font-bold text-slate-400 block">학습 경험치</span>
                <span className="text-lg md:text-xl font-black text-blue-600 dark:text-blue-400 flex items-center justify-center gap-1 mt-1">
                  <Trophy size={16} className="text-yellow-500 fill-yellow-500" />
                  {userProfile.xp} <span className="text-xs font-medium text-slate-400">XP</span>
                </span>
              </div>

              <div className="bg-blue-50/30 dark:bg-slate-900/40 p-3 rounded-2xl text-center border border-blue-100/50 dark:border-slate-800/40">
                <span className="text-xs font-bold text-slate-400 block">연속 학습</span>
                <span className="text-lg md:text-xl font-black text-orange-500 flex items-center justify-center gap-1 mt-1">
                  <Flame size={16} className="fill-orange-500 text-orange-500" />
                  {userProfile.streak} <span className="text-xs font-medium text-slate-400">일</span>
                </span>
              </div>

              <div className="bg-blue-50/30 dark:bg-slate-900/40 p-3 rounded-2xl text-center border border-blue-100/50 dark:border-slate-800/40">
                <span className="text-xs font-bold text-slate-400 block">완료한 수업</span>
                <span className="text-lg md:text-xl font-black text-emerald-500 flex items-center justify-center gap-1 mt-1">
                  <CheckCircle2 size={16} />
                  {userProfile.completedLessons.length} <span className="text-xs font-medium text-slate-400">개</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 📊 주간 학습 리포트 */}
      <div className={`p-6 md:p-8 rounded-3xl border transition-all duration-300 ${
        theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6 border-b border-slate-100 dark:border-slate-700/60 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-blue-50 dark:bg-blue-950/40 rounded-2xl text-blue-600 dark:text-blue-400">
              <BarChart2 size={22} />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">주간 학습 리포트 📊</h3>
              <p className="text-xs text-slate-400 mt-0.5">최근 7일 동안의 소중한 내 공부 시간과 획득한 경험치 분석표입니다.</p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 dark:bg-slate-900/40 border rounded-xl text-xs font-bold text-slate-500">
            <Calendar size={13} />
            <span>최근 7일 학습 통계</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-3.5">
            <div className="p-4 bg-blue-50/20 dark:bg-slate-900/20 border border-blue-100/50 dark:border-slate-800 rounded-2xl">
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider">주간 총 학습 시간</span>
              <span className="text-2xl font-black text-slate-850 dark:text-slate-100 mt-1 block">
                {Math.round((userProfile.activityLogs?.reduce((acc, curr) => {
                  const d = new Date(curr.date);
                  const diffTime = Math.abs(new Date().getTime() - d.getTime());
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  if (diffDays <= 7) return acc + curr.studyTimeSeconds;
                  return acc;
                }, 0) || 0) / 60)} <span className="text-xs font-medium text-slate-400">분</span>
              </span>
            </div>

            <div className="p-4 bg-indigo-50/20 dark:bg-slate-900/20 border border-indigo-100/50 dark:border-slate-800 rounded-2xl">
              <span className="text-[10px] font-black text-slate-400 block uppercase tracking-wider">주간 총 획득 경험치</span>
              <span className="text-2xl font-black text-slate-850 dark:text-slate-100 mt-1 block">
                {userProfile.activityLogs?.reduce((acc, curr) => {
                  const d = new Date(curr.date);
                  const diffTime = Math.abs(new Date().getTime() - d.getTime());
                  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                  if (diffDays <= 7) return acc + curr.xpEarned;
                  return acc;
                }, 0) || 0} <span className="text-xs font-medium text-slate-400">XP</span>
              </span>
            </div>

            <div className="p-4 bg-emerald-50/20 dark:bg-slate-900/20 border border-emerald-100/50 dark:border-slate-800 rounded-2xl text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-bold">
              💡 <strong>꾸준함의 힘:</strong> 매일 목표를 달성할 때마다 Streak 불꽃이 타오르고 더 빠르게 레벨업할 수 있습니다!
            </div>
          </div>

          <div className="lg:col-span-2 h-[220px] w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={Array.from({ length: 7 }).map((_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
                  const log = userProfile.activityLogs?.find(l => l.date === dateStr);
                  const displayDate = `${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
                  return {
                    name: displayDate,
                    "학습 시간(분)": log ? Math.round(log.studyTimeSeconds / 60) : 0,
                    "경험치(XP)": log ? log.xpEarned : 0
                  };
                })}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#f1f5f9'} />
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#0f172a' : '#ffffff',
                    borderColor: theme === 'dark' ? '#1e293b' : '#e2e8f0',
                    color: theme === 'dark' ? '#f8fafc' : '#0f172a',
                    borderRadius: '12px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                />
                <Legend iconSize={10} iconType="circle" wrapperStyle={{ fontSize: '11px', fontWeight: 'bold' }} />
                <Bar dataKey="학습 시간(분)" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={20} />
                <Bar dataKey="경험치(XP)" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 👑 학습 레벨 등급 표시 UI */}
      <div className={`p-6 md:p-8 rounded-3xl border transition-all duration-300 relative overflow-hidden bg-gradient-to-br ${currentLevel.bgGradient} ${
        theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
      }`}>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          {/* Level Emblem / Badge */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-md border border-slate-100 dark:border-slate-800 flex-shrink-0 flex items-center justify-center w-20 h-20">
            {currentLevel.iconLarge}
          </div>

          {/* Level Details & Progress */}
          <div className="flex-1 w-full space-y-3">
            <div className="text-center sm:text-left">
              <span className="text-[10px] bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 px-2.5 py-0.5 rounded-full font-black uppercase tracking-wider">
                나의 학습 등급
              </span>
              <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                {currentLevel.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed mt-1">
                {currentLevel.description}
              </p>
            </div>

            {/* Progress calculation */}
            {currentLevel.minXp !== currentLevel.maxXp ? (
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-extrabold text-slate-400">
                  <span>{currentLevel.minXp} XP</span>
                  <span className="text-blue-600 dark:text-blue-400">
                    다음 등급까지 {currentLevel.maxXp - userProfile.xp} XP 남음
                  </span>
                  <span>{currentLevel.maxXp} XP</span>
                </div>
                {/* Progress bar container */}
                <div className="w-full bg-slate-100 dark:bg-slate-700 h-3 rounded-full overflow-hidden p-[2px]">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ 
                      width: `${Math.min(100, Math.max(0, ((userProfile.xp - currentLevel.minXp) / (currentLevel.maxXp - currentLevel.minXp)) * 100))}%` 
                    }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full rounded-full ${currentLevel.progressBg}`}
                  />
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-slate-800 dark:text-slate-300">
                    현재: {userProfile.xp} XP ({Math.floor(((userProfile.xp - currentLevel.minXp) / (currentLevel.maxXp - currentLevel.minXp)) * 100)}%)
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 rounded-xl text-center">
                <span className="text-xs font-black text-indigo-700 dark:text-indigo-300">
                  🎉 축하합니다! 마스터 등급에 도달하여 최고 레벨을 달성했습니다! 🎉
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Badges and Achievement system */}
      <div className="space-y-4">
        <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          <Award className="text-blue-500" size={22} />
          학습 업적 뱃지 컬렉션 ({userProfile.badges.length} / {BADGES.length})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {BADGES.map((badge) => {
            const isUnlocked = userProfile.badges.includes(badge.id);
            return (
              <motion.div
                key={badge.id}
                whileHover={isUnlocked ? { y: -2 } : {}}
                className={`p-5 rounded-2xl border flex gap-4 items-start transition-all duration-300 ${
                  isUnlocked
                    ? theme === 'dark'
                      ? 'bg-slate-800/80 border-blue-900/50 text-white shadow-lg shadow-blue-950/20'
                      : 'bg-white border-blue-200 text-slate-900 shadow-md shadow-blue-50/50'
                    : 'bg-slate-100 dark:bg-slate-850 border-slate-200 dark:border-slate-800 opacity-60 text-slate-400'
                }`}
              >
                {/* Badge Icon circle */}
                <div className={`w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 shadow-inner ${
                  isUnlocked
                    ? `bg-gradient-to-tr ${badge.color} text-white`
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600'
                }`}>
                  {getBadgeIcon(badge.icon, 28)}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className={`text-base font-black ${isUnlocked ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>
                      {badge.name}
                    </h4>
                    {isUnlocked && (
                      <span className="text-[10px] font-black tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 uppercase">
                        해제됨
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* 🎯 일일 목표 XP 설정 */}
      <div className={`p-6 md:p-8 rounded-3xl border transition-all duration-300 ${
        theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
      }`}>
        <div className="flex items-center gap-2.5 mb-5 border-b border-slate-100 dark:border-slate-700 pb-4">
          <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-2xl text-rose-500">
            <Target size={22} />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">일일 목표 경험치(XP) 설정 🎯</h3>
            <p className="text-xs text-slate-400 mt-0.5">매일 꾸준히 달성하고자 하는 목표 경험치를 설정하고 습관을 길러보세요.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { xp: 20, label: '🌱 라이트하게', desc: '매일 1레슨 (20 XP)' },
            { xp: 50, label: '🔥 진지하게', desc: '매일 2~3레슨 (50 XP)' },
            { xp: 100, label: '⚡ 열정 폭발', desc: '매일 5레슨 이상 (100 XP)' }
          ].map((goal) => {
            const isSelected = (userProfile.dailyGoalXp || 20) === goal.xp;
            return (
              <button
                key={goal.xp}
                id={`profile-xp-goal-${goal.xp}`}
                onClick={() => {
                  onUpdateProfile({
                    ...userProfile,
                    dailyGoalXp: goal.xp
                  });
                }}
                className={`p-4 rounded-2xl border text-left transition-all relative ${
                  isSelected
                    ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10'
                    : 'bg-slate-50 dark:bg-slate-900/40 border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-300'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-black">{goal.label}</span>
                  {isSelected && <CheckCircle2 size={14} className="text-white" />}
                </div>
                <span className={`text-base font-black block ${isSelected ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                  {goal.xp} XP
                </span>
                <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-blue-200' : 'text-slate-400'}`}>
                  {goal.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ⏰ 매일 학습 브라우저 알림 설정 */}
      <div className={`p-6 md:p-8 rounded-3xl border transition-all duration-300 ${
        theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
      }`}>
        <div className="flex items-center gap-2.5 mb-5 border-b border-slate-100 dark:border-slate-700 pb-4">
          <div className="p-2.5 bg-blue-50 dark:bg-slate-900 rounded-2xl text-blue-600 dark:text-blue-400">
            <Bell size={22} className="animate-swing" />
          </div>
          <div>
            <h3 className="text-lg font-black text-slate-900 dark:text-white">매일 학습 알림 설정 ⏰</h3>
            <p className="text-xs text-slate-400 mt-0.5">매일 정해진 시간에 잊지 않고 학습을 시작할 수 있도록 브라우저 푸시 알림을 발송합니다.</p>
          </div>
        </div>

        <div className="space-y-6">
          {/* Support status / Permission Request */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-2xl bg-blue-50/50 dark:bg-slate-900/40 border border-blue-100/50 dark:border-slate-800">
            <div className="space-y-1">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">알림 권한 상태</span>
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${permissionStatus === 'granted' ? 'bg-emerald-500' : permissionStatus === 'denied' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                <span className="text-xs font-black text-slate-700 dark:text-slate-200">
                  {permissionStatus === 'granted' && '알림 권한 허용됨 ✅'}
                  {permissionStatus === 'denied' && '알림 권한 차단됨 ❌ (브라우저 주소창 설정에서 해제해 주세요)'}
                  {permissionStatus === 'default' && '알림 권한 아직 설정하지 않음 💬'}
                  {permissionStatus === 'unsupported' && '알림 비지원 브라우저 ⚠️'}
                </span>
              </div>
            </div>

            {permissionStatus !== 'granted' && permissionStatus !== 'unsupported' && (
              <button
                id="request-notification-permission-btn"
                onClick={requestNotificationPermission}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl shadow transition-all flex items-center justify-center gap-1.5"
              >
                권한 허용 요청하기 🔔
              </button>
            )}
          </div>

          {/* Switch & Time Configuration */}
          {permissionStatus === 'granted' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Toggle Enable/Disable */}
              <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 bg-slate-50/30 dark:bg-slate-900/20 flex flex-col justify-between space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-black block text-slate-700 dark:text-slate-300">알림 스위치</span>
                    <span className="text-[10px] text-slate-400">지정된 시간에 브라우저 알림을 활성화할까요?</span>
                  </div>
                  <button
                    id="toggle-notifications-switch"
                    onClick={handleToggleNotifications}
                    className={`w-12 h-6 rounded-full transition-colors relative focus:outline-none ${
                      userProfile.notificationsEnabled ? 'bg-blue-600' : 'bg-slate-300 dark:bg-slate-700'
                    }`}
                  >
                    <span className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${
                      userProfile.notificationsEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`} />
                  </button>
                </div>
              </div>

              {/* Select Time with precision slider (15-min increments) */}
              <div className="p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 bg-slate-50/30 dark:bg-slate-900/20 space-y-3">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs font-black block text-slate-700 dark:text-slate-300">리마인더 정밀 시간 설정 ⏰</span>
                    <span className="text-[10px] text-slate-400">15분 단위로 세밀하게 설정해 보세요.</span>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-black text-blue-600 dark:text-blue-400 block">
                      {formatTimeKorean(notificationTime)}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                      {notificationTime}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <input
                    id="notification-time-slider"
                    type="range"
                    min="0"
                    max="95"
                    step="1"
                    value={timeToSliderValue(notificationTime)}
                    disabled={!userProfile.notificationsEnabled}
                    onChange={(e) => {
                      const sliderVal = parseInt(e.target.value, 10);
                      const timeVal = sliderValueToTime(sliderVal);
                      setNotificationTime(timeVal);
                      onUpdateProfile({
                        ...userProfile,
                        notificationTime: timeVal
                      });
                    }}
                    className="w-full h-1.5 bg-blue-100 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600 disabled:opacity-40 disabled:cursor-not-allowed"
                  />
                  <div className="flex justify-between text-[8px] font-bold text-slate-400">
                    <span>오전 00:00</span>
                    <span>오후 12:00</span>
                    <span>오후 11:45</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-[11px] text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 p-3.5 rounded-2xl font-bold leading-relaxed">
              💡 알림을 활성화하려면 위의 '권한 허용 요청하기' 버튼을 누른 다음 브라우저 팝업 창에서 '허용'을 클릭해 주세요.
            </p>
          )}

          {/* Test Notification trigger */}
          {permissionStatus === 'granted' && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50/50 dark:bg-slate-900/30 border border-dashed border-slate-200 dark:border-slate-850">
              <div className="text-center sm:text-left">
                <span className="text-xs font-black text-slate-400 block uppercase tracking-wider">알림 수신 확인 테스트</span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-0.5">알림이 정상적으로 작동하는지 즉시 테스트해볼 수 있습니다.</p>
              </div>
              <button
                id="test-notification-trigger-btn"
                onClick={triggerTestNotification}
                className="w-full sm:w-auto px-4 py-2.5 bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-blue-950/40 border border-slate-200 dark:border-slate-850 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <BellRing size={14} className="text-blue-600" />
                테스트 알림 즉시 보내기
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 🏆 실시간 글로벌 학습 랭킹 */}
      {(() => {
        // Calculate user's actual weekly XP (past 7 days)
        const calculateWeeklyXp = (): number => {
          if (!userProfile.activityLogs || !Array.isArray(userProfile.activityLogs)) return 0;
          const sevenDaysAgo = new Date();
          sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
          
          return userProfile.activityLogs.reduce((total, log) => {
            const logDate = new Date(log.date);
            if (logDate >= sevenDaysAgo) {
              return total + log.xpEarned;
            }
            return total;
          }, 0);
        };

        const userWeeklyXp = calculateWeeklyXp();

        interface LeaderboardUser {
          name: string;
          xp: number;
          avatar: string;
          isCurrentUser?: boolean;
        }

        // High competitive weekly users list
        const mockGlobalUsers: LeaderboardUser[] = [
          { name: "지구방랑자 🌍", xp: 620, avatar: "🐼" },
          { name: "김정우 🎓", xp: 510, avatar: "🦁" },
          { name: "이소윤 ✨", xp: 440, avatar: "🦊" },
          { name: "치리러버 🦉", xp: 380, avatar: "🐱" },
          { name: "중국어마스터 🇨🇳", xp: 310, avatar: "🐨" },
          { name: "영어야놀자 🇺🇸", xp: 260, avatar: "🐯" },
          { name: "박준서 ⚡", xp: 190, avatar: "🐻" },
          { name: "열공중 📖", xp: 140, avatar: "🐹" },
          { name: "하루두개 ☕", xp: 90, avatar: "🐰" }
        ];

        // Merge user and sort
        const leaderboardData: LeaderboardUser[] = [
          ...mockGlobalUsers,
          { name: `${userProfile.name} (나)`, xp: userWeeklyXp, avatar: "🦉", isCurrentUser: true }
        ]
        .sort((a, b) => b.xp - a.xp)
        .slice(0, 10);

        const userRankIndex = leaderboardData.findIndex(u => u.isCurrentUser);
        const userRank = userRankIndex !== -1 ? userRankIndex + 1 : 11;

        const getChiriMascotAdvice = (rank: number) => {
          if (rank === 1) {
            return `대단해요! 🥇 현재 글로벌 주간 랭킹 1위 왕좌를 차지하고 계십니다! 치리가 감탄을 금치 못하겠네요! 이 기세를 몰아 왕좌를 꼭 수호해 내세요! 🎉`;
          } else if (rank <= 3) {
            return `축하드려요! 🥈🥉 주간 TOP 3의 엄청난 위엄! 조금만 더 달리면 최고 선두에 설 수 있습니다. 치리가 한 번 더 날아오르도록 끝까지 응원할게요!`;
          } else if (rank <= 7) {
            return `굉장해요! 글로벌 상위권인 ${rank}위에 랭크되셨습니다! 매일 1~2개 맞춤 추천 레슨만 더 완료하면 TOP 3 시상대로 진입할 수 있어요! 🦉✨`;
          } else if (rank <= 10) {
            return `훌륭한 흐름입니다! 현재 주간 글로벌 랭킹 ${rank}위로 당당히 TOP 10에 머물고 있습니다. 매일 꾸준한 배움이 큰 변화를 만듭니다! 파이팅!`;
          } else {
            return `포기하지 마세요! 조금만 더 XP를 획득하면 주간 글로벌 TOP 10 명예의 전당에 올라갈 수 있어요. 치리가 곁에서 든든하게 응원할게요! 📢🔥`;
          }
        };

        return (
          <div className={`p-6 md:p-8 rounded-3xl border transition-all duration-300 ${
            theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
          }`}>
            {/* Header */}
            <div className="flex items-center gap-2.5 mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
              <div className="p-2.5 bg-yellow-50 dark:bg-yellow-950/40 rounded-2xl text-yellow-500">
                <Globe size={22} className="animate-spin-slow" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">주간 글로벌 학습 랭킹 🏆</h3>
                  <span className="text-[10px] font-extrabold bg-blue-100 dark:bg-blue-950/80 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                    실시간 집계중
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">전 세계 Chilish 학습자들 중 최근 7일 동안 획득한 경험치(XP) 기준 순위입니다.</p>
              </div>
            </div>

            {/* Chiri's Mascot Cheering Section */}
            <div className="mb-6 p-4 rounded-2xl bg-amber-50/40 dark:bg-slate-900/60 border border-amber-200/50 dark:border-slate-800 flex items-start gap-3.5">
              <div className="flex-shrink-0 bg-white dark:bg-slate-950 p-2.5 rounded-2xl border border-amber-100/60 shadow-sm">
                <BlueOwlMascot state={userRank <= 3 ? "celebrate" : "wink"} size={42} animate={true} />
              </div>
              <div className="space-y-1">
                <span className="text-[10px] font-black text-yellow-600 dark:text-yellow-400 uppercase tracking-widest block">치리의 주간 응원 메시지 🦉</span>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-bold">
                  "{getChiriMascotAdvice(userRank)}"
                </p>
              </div>
            </div>

            {/* Leaderboard Table */}
            <div className="bg-slate-50/50 dark:bg-slate-900/20 border border-slate-100 dark:border-slate-800/80 rounded-2xl overflow-hidden">
              <div className="grid grid-cols-12 gap-2 px-4 py-2.5 bg-slate-100/60 dark:bg-slate-900/60 text-[10px] font-black text-slate-400 uppercase tracking-wider border-b border-slate-150 dark:border-slate-800">
                <div className="col-span-2 text-center">순위</div>
                <div className="col-span-7">학습자</div>
                <div className="col-span-3 text-right">주간 XP</div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {leaderboardData.map((user, idx) => {
                  const rank = idx + 1;
                  const isTop3 = rank <= 3;
                  
                  return (
                    <div 
                      key={user.name} 
                      className={`grid grid-cols-12 gap-2 items-center px-4 py-3.5 transition-colors ${
                        user.isCurrentUser 
                          ? 'bg-blue-50/50 dark:bg-blue-950/20 font-black border-l-4 border-blue-500' 
                          : 'hover:bg-slate-50 dark:hover:bg-slate-900/30'
                      }`}
                    >
                      {/* Rank Column */}
                      <div className="col-span-2 flex items-center justify-center">
                        {rank === 1 ? (
                          <span className="w-6 h-6 rounded-full bg-yellow-400 text-yellow-950 flex items-center justify-center text-xs font-black shadow-sm ring-2 ring-yellow-200">
                            1
                          </span>
                        ) : rank === 2 ? (
                          <span className="w-6 h-6 rounded-full bg-slate-300 text-slate-800 flex items-center justify-center text-xs font-black shadow-sm ring-2 ring-slate-150">
                            2
                          </span>
                        ) : rank === 3 ? (
                          <span className="w-6 h-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-black shadow-sm ring-2 ring-amber-300">
                            3
                          </span>
                        ) : (
                          <span className="text-xs font-black text-slate-400 dark:text-slate-500">
                            {rank}
                          </span>
                        )}
                      </div>

                      {/* User Column */}
                      <div className="col-span-7 flex items-center gap-3">
                        <span className="text-lg bg-white dark:bg-slate-800 w-8 h-8 rounded-full flex items-center justify-center shadow-inner border border-slate-150 dark:border-slate-700">
                          {user.avatar}
                        </span>
                        <div className="truncate">
                          <span className={`text-xs font-black block ${
                            user.isCurrentUser 
                              ? 'text-blue-600 dark:text-blue-400' 
                              : 'text-slate-800 dark:text-slate-200'
                          }`}>
                            {user.name}
                          </span>
                          {user.isCurrentUser && (
                            <span className="text-[9px] font-bold text-slate-400 block -mt-0.5">
                              나의 실시간 위상
                            </span>
                          )}
                        </div>
                      </div>

                      {/* XP Column */}
                      <div className="col-span-3 text-right">
                        <span className={`text-xs font-black flex items-center justify-end gap-1 ${
                          user.isCurrentUser ? 'text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'
                        }`}>
                          <Zap size={12} className={user.isCurrentUser ? "text-blue-500" : "text-amber-500"} />
                          {user.xp} <span className="text-[10px] text-slate-400">XP</span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Account Settings / Log out */}
      <div className={`p-6 rounded-3xl border transition-colors duration-300 ${
        theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
      }`}>
        <h3 className="text-lg font-black mb-4 text-slate-900 dark:text-white">앱 설정 및 관리</h3>
        
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="text-sm font-bold block text-slate-700 dark:text-slate-300">화면 환경설정 (다크 / 라이트)</span>
            <span className="text-xs text-slate-400">환경에 눈이 덜 아픈 테마를 골라보세요.</span>
          </div>

          <button
            id="profile-toggle-theme-btn"
            onClick={toggleTheme}
            className={`w-full sm:w-auto px-5 py-2.5 font-bold text-sm rounded-xl border flex items-center justify-center gap-2 transition-colors ${
              theme === 'dark'
                ? 'bg-slate-900 border-slate-700 text-yellow-400 hover:bg-slate-950'
                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            {theme === 'dark' ? (
              <>
                <Star size={16} className="fill-yellow-400" />
                라이트 모드로 보기
              </>
            ) : (
              <>
                <Star size={16} className="text-slate-500" />
                다크 모드로 보기
              </>
            )}
          </button>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-700/60 my-5" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <span className="text-sm font-bold block text-slate-700 dark:text-slate-300">로그아웃</span>
            <span className="text-xs text-slate-400">현재 브라우저 안전 기록은 저장 상태로 로그아웃합니다.</span>
          </div>

          <button
            id="profile-logout-btn"
            onClick={onLogout}
            className="w-full sm:w-auto px-5 py-2.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-900/60 font-black text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-150"
          >
            <LogOut size={16} />
            기기 로그아웃
          </button>
        </div>
      </div>
    </div>
  );
}
