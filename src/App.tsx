import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Trophy, Flame, User, BookOpen, Brain, Sparkles, Sun, Moon, ArrowLeft, LogOut } from 'lucide-react';
import { Course, Tab, UserProfile, ThemeMode } from './types';
import { ENGLISH_SECTIONS, CHINESE_SECTIONS } from './data/lessons';
import LandingPage from './components/LandingPage';
import LearnTab from './components/LearnTab';
import PracticeTab from './components/PracticeTab';
import ProfileTab from './components/ProfileTab';
import OnboardingGuide from './components/OnboardingGuide';
import BlueOwlMascot from './components/BlueOwlMascot';
import DailyWelcomePopup from './components/DailyWelcomePopup';
import FireworksCelebration from './components/FireworksCelebration';
import LevelTestModal from './components/LevelTestModal';
import LevelUpCelebrationModal from './components/LevelUpCelebrationModal';
import { getLevelIcon, getLevelDetails } from './utils/level';

export default function App() {
  // Load initial states from Local Storage
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('chailish_theme');
    return (saved as ThemeMode) || 'light';
  });

  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('chailish_user_profile');
    if (saved) {
      try {
        return JSON.parse(saved) as UserProfile;
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [activeCourse, setActiveCourse] = useState<Course>(() => {
    const saved = localStorage.getItem('chailish_active_course');
    return (saved as Course) || 'en';
  });

  const [activeTab, setActiveTab] = useState<Tab>('learn');

  // Sync theme class to document
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('chailish_theme', theme);
  }, [theme]);

  // Sync user profile changes to local storage
  useEffect(() => {
    if (userProfile) {
      localStorage.setItem('chailish_user_profile', JSON.stringify(userProfile));
      
      // Also update in our user list database for future logins
      const savedUsers = JSON.parse(localStorage.getItem('chailish_users') || '{}');
      const key = userProfile.name.toLowerCase();
      if (savedUsers[key]) {
        savedUsers[key].profile = userProfile;
        localStorage.setItem('chailish_users', JSON.stringify(savedUsers));
      }
    } else {
      localStorage.removeItem('chailish_user_profile');
    }
  }, [userProfile]);

  // Sync course selection
  useEffect(() => {
    localStorage.setItem('chailish_active_course', activeCourse);
  }, [activeCourse]);

  // Background Browser Notification Checker
  useEffect(() => {
    if (!userProfile || !userProfile.notificationsEnabled) return;

    const checkAndTriggerNotification = () => {
      if (!('Notification' in window) || Notification.permission !== 'granted') return;

      const now = new Date();
      const localYear = now.getFullYear();
      const localMonth = String(now.getMonth() + 1).padStart(2, '0');
      const localDay = String(now.getDate()).padStart(2, '0');
      const todayDate = `${localYear}-${localMonth}-${localDay}`;

      const currentHour = String(now.getHours()).padStart(2, '0');
      const currentMinute = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${currentHour}:${currentMinute}`;

      const targetTime = userProfile.notificationTime || '20:00';

      if (currentTime === targetTime && userProfile.lastNotificationTriggeredDate !== todayDate) {
        try {
          const notification = new Notification("오늘의 Chilish 학습 알림 🦉", {
            body: `${userProfile.name}님, 오늘의 언어 학습 목표를 달성할 시간입니다! 치리가 기다리고 있어요. 🔥`,
            tag: 'chilish-daily-reminder'
          });

          notification.onclick = () => {
            window.focus();
          };

          // Record that we triggered notification for today
          setUserProfile(prev => {
            if (!prev) return null;
            return {
              ...prev,
              lastNotificationTriggeredDate: todayDate
            };
          });
        } catch (err) {
          console.error("Failed to trigger Notification:", err);
        }
      }
    };

    // Check on mount/update, then run interval check every 30 seconds
    checkAndTriggerNotification();
    const interval = setInterval(checkAndTriggerNotification, 30000);

    return () => clearInterval(interval);
  }, [userProfile?.notificationsEnabled, userProfile?.notificationTime, userProfile?.lastNotificationTriggeredDate, userProfile?.name]);

  const [showFireworks, setShowFireworks] = useState(false);
  const [hasCelebratedDailyGoal, setHasCelebratedDailyGoal] = useState(false);
  const [initialXp, setInitialXp] = useState<number | null>(null);

  // Level Up Tracking States
  const [prevLevel, setPrevLevel] = useState<number | null>(null);
  const [showLevelUpModal, setShowLevelUpModal] = useState<number | null>(null);

  // Initialize initialXp and prevLevel when userProfile is loaded
  useEffect(() => {
    if (userProfile) {
      if (initialXp === null) {
        setInitialXp(userProfile.xp);
      }
      if (prevLevel === null) {
        setPrevLevel(Math.floor(userProfile.xp / 100) + 1);
      }
    }
  }, [userProfile, initialXp, prevLevel]);

  // Monitor level up
  useEffect(() => {
    if (userProfile && prevLevel !== null) {
      const currentLevelNum = Math.floor(userProfile.xp / 100) + 1;
      if (currentLevelNum > prevLevel) {
        setShowLevelUpModal(currentLevelNum);
        setPrevLevel(currentLevelNum);

        // Send local browser push notification
        if (userProfile.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification("Chilish 레벨업 달성! 🏆🦉", {
              body: `축하합니다! ${userProfile.name}님이 레벨 ${currentLevelNum}에 도달했습니다! 새로운 등급 배지와 함께 공부를 이어나가세요! 🎉`,
            });
          } catch (err) {
            console.error("Failed to show level up notification:", err);
          }
        }
      } else if (currentLevelNum < prevLevel) {
        setPrevLevel(currentLevelNum);
      }
    }
  }, [userProfile?.xp, prevLevel, userProfile?.notificationsEnabled, userProfile?.name]);

  // Monitor daily goal XP completion to trigger firework animation
  useEffect(() => {
    if (userProfile && initialXp !== null) {
      const dailyGoal = userProfile.dailyGoalXp || 20;
      if (userProfile.xp >= dailyGoal && initialXp < dailyGoal && !hasCelebratedDailyGoal) {
        setShowFireworks(true);
        setHasCelebratedDailyGoal(true);
      }
    }
  }, [userProfile?.xp, userProfile?.dailyGoalXp, initialXp, hasCelebratedDailyGoal]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleAuthenticate = (profile: UserProfile) => {
    setUserProfile(profile);
    setActiveTab('learn');
    // Reset session trackers for fireworks & levels
    setInitialXp(profile.xp);
    setHasCelebratedDailyGoal(false);
    setShowFireworks(false);
    setPrevLevel(Math.floor(profile.xp / 100) + 1);
    setShowLevelUpModal(null);
  };

  const handleLogout = () => {
    setUserProfile(null);
    setActiveTab('learn');
    setInitialXp(null);
    setHasCelebratedDailyGoal(false);
    setShowFireworks(false);
    setPrevLevel(null);
    setShowLevelUpModal(null);
  };

  // Sections according to selected course
  const currentSections = activeCourse === 'en' ? ENGLISH_SECTIONS : CHINESE_SECTIONS;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-[#F0F7FF] text-slate-900'}`}>
      
      {!userProfile ? (
        // Unauthenticated Landing Page
        <LandingPage
          onAuthenticate={handleAuthenticate}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      ) : (
        // Authenticated App Dashboard
        <div className="flex flex-col min-h-screen pb-20 md:pb-0 animate-fade-in">
          
          {/* Daily Welcome Popup from Chiri */}
          <DailyWelcomePopup userProfile={userProfile} theme={theme} />

          {/* Onboarding Guide Tour */}
          {userProfile && !userProfile.hasCompletedOnboarding && (
            <OnboardingGuide
              userProfile={userProfile}
              onComplete={setUserProfile}
            />
          )}

          {/* Dashboard Header Bar */}
          <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${
            theme === 'dark' ? 'bg-slate-900/95 border-slate-800' : 'bg-white/85 border-blue-100 shadow-sm'
          }`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
              
              {/* Left Brand Area */}
              <div className="flex items-center gap-2.5">
                <BlueOwlMascot state="wink" size={38} animate={false} />
                <span className="text-lg font-black tracking-wider text-blue-600 dark:text-blue-400">
                  chilish
                </span>
              </div>

              {/* Middle Course Language Toggle Segmented Control */}
              <div className="flex items-center gap-2">
                <div className="bg-blue-50/50 dark:bg-slate-800 p-1 rounded-xl flex items-center border border-blue-100 dark:border-slate-700/50">
                  <button
                    id="course-en-btn"
                    onClick={() => setActiveCourse('en')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                      activeCourse === 'en'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    🇬🇧 영어 (English)
                  </button>
                  <button
                    id="course-zh-btn"
                    onClick={() => setActiveCourse('zh')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all ${
                      activeCourse === 'zh'
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                    }`}
                  >
                    🇨🇳 중국어 (Chinese)
                  </button>
                </div>
              </div>

              {/* Right Side Statistics & Theme Toggle */}
              <div className="flex items-center gap-3">
                
                {/* Streak count */}
                <div
                  id="dashboard-streak"
                  className="flex items-center gap-1 px-3 py-1.5 bg-orange-50 dark:bg-orange-950/20 text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/40 rounded-xl text-xs font-extrabold"
                  title="오늘까지 연속 학습 일수"
                >
                  <Flame size={15} className="fill-orange-500 text-orange-500 animate-pulse" />
                  <span>🔥 {userProfile.streak}일 연속</span>
                </div>

                {/* Total XP */}
                <div
                  id="dashboard-xp"
                  className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/40 rounded-xl text-xs font-extrabold"
                  title="누적 획득 경험치"
                >
                  <Trophy size={14} className="text-yellow-500 fill-yellow-500" />
                  <span>{userProfile.xp} XP</span>
                </div>

                {/* Theme Toggle Button */}
                <button
                  id="dashboard-theme-toggle"
                  onClick={toggleTheme}
                  className={`p-2 rounded-xl border transition-colors ${
                    theme === 'dark'
                      ? 'border-slate-850 bg-slate-850 text-yellow-400'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                  title="테마 변경"
                >
                  {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                </button>
              </div>

            </div>
          </header>

          {/* Core Content Layout with Tabs navigation */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Desktop Left navigation Sidebar */}
            <nav className="hidden md:block md:col-span-3 space-y-2">
              <div className={`p-4 rounded-3xl border ${
                theme === 'dark' ? 'bg-slate-800/40 border-slate-800' : 'bg-white border-blue-100 shadow-[0_8px_30px_rgb(0,0,0,0.02)]'
              }`}>
                <div className="flex items-center gap-3 px-3 py-2 mb-4 border-b border-blue-50 dark:border-slate-800 pb-3">
                  <BlueOwlMascot state="happy" size={34} animate={false} />
                  <div>
                    <div className="font-black text-sm">{userProfile.name}</div>
                    <div className="text-[10px] text-slate-400">학습자로 로그인됨</div>
                  </div>
                </div>

                <button
                  id="sidebar-tab-learn"
                  onClick={() => setActiveTab('learn')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-black transition-all ${
                    activeTab === 'learn'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <BookOpen size={18} />
                  학습 지도 맵 (Learn)
                </button>

                <button
                  id="sidebar-tab-practice"
                  onClick={() => setActiveTab('practice')}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-black transition-all mt-1 ${
                    activeTab === 'practice'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Brain size={18} />
                    AI 오답 연습 (Practice)
                  </span>
                  <span className="bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase scale-90">
                    AI
                  </span>
                </button>

                <button
                  id="sidebar-tab-profile"
                  onClick={() => setActiveTab('profile')}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-black transition-all mt-1 ${
                    activeTab === 'profile'
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <User size={18} />
                  내 프로필 (Profile)
                </button>

                <div className="border-t border-slate-100 dark:border-slate-800 my-4 pt-3">
                  <button
                    id="sidebar-logout"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors"
                  >
                    <LogOut size={14} />
                    치리쉬 로그아웃
                  </button>
                </div>
              </div>
            </nav>

            {/* Main Tabs view container */}
            <main className="md:col-span-9">
              <AnimatePresence mode="wait">
                {activeTab === 'learn' && (
                  <motion.div
                    key="learn-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <LearnTab
                      course={activeCourse}
                      userProfile={userProfile}
                      onUpdateProfile={setUserProfile}
                      sections={currentSections}
                      theme={theme}
                    />
                  </motion.div>
                )}

                {activeTab === 'practice' && (
                  <motion.div
                    key="practice-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <PracticeTab
                      userProfile={userProfile}
                      course={activeCourse}
                      onUpdateProfile={setUserProfile}
                      theme={theme}
                    />
                  </motion.div>
                )}

                {activeTab === 'profile' && (
                  <motion.div
                    key="profile-tab"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ProfileTab
                      userProfile={userProfile}
                      onUpdateProfile={setUserProfile}
                      onLogout={handleLogout}
                      theme={theme}
                      toggleTheme={toggleTheme}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </main>

          </div>

          {/* Mobile Bottom Navigation Tab bar (모바일 최적화) */}
          <nav className={`fixed bottom-0 left-0 right-0 z-40 border-t md:hidden h-16 flex items-center justify-around transition-colors duration-300 ${
            theme === 'dark' ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200'
          }`}>
            <button
              id="mobile-tab-learn"
              onClick={() => setActiveTab('learn')}
              className={`flex flex-col items-center justify-center w-20 h-full transition-colors ${
                activeTab === 'learn'
                  ? 'text-blue-600 dark:text-blue-400 font-bold'
                  : 'text-slate-400 dark:text-slate-650'
              }`}
            >
              <BookOpen size={20} className={activeTab === 'learn' ? 'stroke-[2.5px]' : 'stroke-2'} />
              <span className="text-[10px] mt-1 font-bold">지도</span>
            </button>

            <button
              id="mobile-tab-practice"
              onClick={() => setActiveTab('practice')}
              className={`flex flex-col items-center justify-center w-20 h-full transition-colors relative ${
                activeTab === 'practice'
                  ? 'text-blue-600 dark:text-blue-400 font-bold'
                  : 'text-slate-400 dark:text-slate-650'
              }`}
            >
              <Brain size={20} className={activeTab === 'practice' ? 'stroke-[2.5px]' : 'stroke-2'} />
              <span className="text-[10px] mt-1 font-bold">AI 연습</span>
              <span className="absolute top-2.5 right-3.5 bg-red-500 text-white text-[8px] font-black w-2.5 h-2.5 rounded-full flex items-center justify-center" />
            </button>

            <button
              id="mobile-tab-profile"
              onClick={() => setActiveTab('profile')}
              className={`flex flex-col items-center justify-center w-20 h-full transition-colors ${
                activeTab === 'profile'
                  ? 'text-blue-600 dark:text-blue-400 font-bold'
                  : 'text-slate-400 dark:text-slate-650'
              }`}
            >
              <User size={20} className={activeTab === 'profile' ? 'stroke-[2.5px]' : 'stroke-2'} />
              <span className="text-[10px] mt-1 font-bold">프로필</span>
            </button>
          </nav>

          {/* Level Test Modal */}
          {userProfile && !userProfile.hasCompletedLevelTest && userProfile.completedLessons.length === 0 && (
            <LevelTestModal
              course={activeCourse}
              userProfile={userProfile}
              onUpdateProfile={setUserProfile}
              onClose={() => {
                setUserProfile(prev => {
                  if (!prev) return null;
                  return { ...prev, hasCompletedLevelTest: true };
                });
              }}
            />
          )}

          {/* Fullscreen Fireworks Celebration */}
          {showFireworks && userProfile && (
            <FireworksCelebration
              dailyGoal={userProfile.dailyGoalXp || 20}
              currentXp={userProfile.xp}
              onClose={() => setShowFireworks(false)}
            />
          )}

          {/* Level Up Celebration Modal */}
          {showLevelUpModal !== null && userProfile && (
            <LevelUpCelebrationModal
              levelNumber={showLevelUpModal}
              xp={userProfile.xp}
              onClose={() => setShowLevelUpModal(null)}
            />
          )}

        </div>
      )}

    </div>
  );
}
