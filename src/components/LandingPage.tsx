import React, { useState } from 'react';
import BlueOwlMascot from './BlueOwlMascot';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, ArrowLeft, User, Lock, Key, Sun, Moon, Sparkles } from 'lucide-react';
import { UserProfile, ThemeMode } from '../types';

interface LandingPageProps {
  onAuthenticate: (profile: UserProfile) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
}

export default function LandingPage({ onAuthenticate, theme, toggleTheme }: LandingPageProps) {
  // Navigation states inside landing page
  // 'hero' | 'signup'
  const [view, setView] = useState<'hero' | 'signup'>('hero');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // Form states
  const [signupName, setSignupName] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');
  const [signupError, setSignupError] = useState('');

  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Password strict validator: exactly 6 English alphabetic letters
  const validate6LetterPassword = (pwd: string): boolean => {
    const regex = /^[a-zA-Z]{6}$/;
    return regex.test(pwd);
  };

  // Handle Sign-Up
  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupError('');

    if (!signupName.trim()) {
      setSignupError('이름을 입력해 주세요.');
      return;
    }

    if (!validate6LetterPassword(signupPassword)) {
      setSignupError('비밀번호는 반드시 정확히 6자리의 영문자(A-Z, a-z)여야 합니다.');
      return;
    }

    if (signupPassword !== signupConfirmPassword) {
      setSignupError('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    // Success! Create profile
    const newProfile: UserProfile = {
      name: signupName.trim(),
      streak: 1,
      lastActiveDate: new Date().toISOString().split('T')[0],
      xp: 0,
      completedLessons: [],
      badges: [],
    };

    // Save user credentials in local storage for login simulation
    const savedUsers = JSON.parse(localStorage.getItem('chailish_users') || '{}');
    savedUsers[signupName.trim().toLowerCase()] = {
      name: signupName.trim(),
      password: signupPassword,
      profile: newProfile,
    };
    localStorage.setItem('chailish_users', JSON.stringify(savedUsers));

    onAuthenticate(newProfile);
  };

  // Handle Log-In
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginName.trim()) {
      setLoginError('이름을 입력해 주세요.');
      return;
    }

    if (!loginPassword) {
      setLoginError('비밀번호를 입력해 주세요.');
      return;
    }

    // Simulation of stored credentials or quick guest creation if not exists but correct password
    const savedUsers = JSON.parse(localStorage.getItem('chailish_users') || '{}');
    const userKey = loginName.trim().toLowerCase();
    const existingUser = savedUsers[userKey];

    if (existingUser) {
      if (existingUser.password === loginPassword) {
        // Correct password! Check if streak needs updating
        const todayStr = new Date().toISOString().split('T')[0];
        const profile = existingUser.profile as UserProfile;
        
        let newStreak = profile.streak;
        if (profile.lastActiveDate) {
          const lastActive = new Date(profile.lastActiveDate);
          const today = new Date(todayStr);
          const diffTime = Math.abs(today.getTime() - lastActive.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          
          if (diffDays === 1) {
            newStreak += 1;
          } else if (diffDays > 1) {
            newStreak = 1; // streak reset
          }
        } else {
          newStreak = 1;
        }

        const updatedProfile = {
          ...profile,
          streak: newStreak,
          lastActiveDate: todayStr,
        };

        savedUsers[userKey].profile = updatedProfile;
        localStorage.setItem('chailish_users', JSON.stringify(savedUsers));
        onAuthenticate(updatedProfile);
      } else {
        setLoginError('비밀번호가 올바르지 않습니다. (정확히 6자리 영문자)');
      }
    } else {
      // If user doesn't exist but password is valid 6-letter string, auto-register for ease of testing!
      if (!validate6LetterPassword(loginPassword)) {
        setLoginError('비밀번호는 6자리 영문자여야 합니다.');
        return;
      }

      // Auto-create for a flawless, robust user experience
      const newProfile: UserProfile = {
        name: loginName.trim(),
        streak: 1,
        lastActiveDate: new Date().toISOString().split('T')[0],
        xp: 0,
        completedLessons: [],
        badges: [],
      };

      savedUsers[userKey] = {
        name: loginName.trim(),
        password: loginPassword,
        profile: newProfile,
      };
      localStorage.setItem('chailish_users', JSON.stringify(savedUsers));
      onAuthenticate(newProfile);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-[#F0F7FF] text-slate-900'}`}>
      
      {/* Top Header */}
      <header className={`sticky top-0 z-40 backdrop-blur-md border-b transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-900/80 border-slate-800' : 'bg-white/85 border-blue-100 shadow-sm'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BlueOwlMascot state="neutral" size={40} animate={false} />
            <span className="text-xl font-black tracking-wider text-blue-600 dark:text-blue-400">
              차이리시 <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300">Learnly Blue</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              id="theme-toggle-btn"
              onClick={toggleTheme}
              className={`p-2.5 rounded-xl border transition-all hover:scale-105 ${
                theme === 'dark'
                  ? 'border-slate-800 bg-slate-800 text-yellow-400 hover:bg-slate-700'
                  : 'border-blue-100 bg-white text-slate-600 hover:bg-blue-50/50 shadow-sm'
              }`}
              title={theme === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환'}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Login Trigger Button */}
            <button
              id="header-login-btn"
              onClick={() => setIsLoginModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold rounded-xl border border-blue-200 text-blue-600 hover:bg-blue-50/80 dark:border-blue-900 dark:text-blue-400 dark:hover:bg-blue-950/40 transition-all duration-200 hover:scale-102"
            >
              <LogIn size={16} />
              로그인
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-16 flex flex-col justify-center min-h-[calc(100vh-4rem)]">
        <AnimatePresence mode="wait">
          
          {/* HERO VIEW */}
          {view === 'hero' && (
            <motion.div
              key="hero-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
            >
              {/* Mascot Left (or top on mobile) */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center text-center">
                <div className="relative p-6 rounded-3xl bg-white dark:bg-slate-850 border border-blue-100 dark:border-slate-800 max-w-sm w-full flex justify-center shadow-lg shadow-blue-100/30">
                  <BlueOwlMascot state="neutral" size={240} />
                  
                  {/* Floating speech bubble */}
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-blue-600 text-white font-bold text-sm px-4 py-2.5 rounded-2xl shadow-md whitespace-nowrap after:content-[''] after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-4 after:border-transparent after:border-t-blue-600 animate-pulse">
                    안녕! 나랑 영어와 중국어 공부해볼래? 🦉
                  </div>
                </div>
              </div>

              {/* Tagline & Call to Action Right */}
              <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-800 text-blue-600 dark:text-blue-300 text-sm font-semibold">
                  <Sparkles size={14} className="animate-spin" />
                  100% 평생 무료 외국어 학습
                </div>
                
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-none text-slate-900 dark:text-white">
                  영어와 중국어, <br />
                  <span className="text-blue-600 dark:text-blue-400">차이리시</span>에서 <br />
                  가장 재미있게!
                </h1>

                <p className="text-lg text-slate-600 dark:text-slate-300 max-w-xl mx-auto lg:mx-0 font-medium leading-relaxed">
                  귀여운 파란 부엉이 마스코트와 함께 게임처럼 재밌는 퀴즈를 풀며 기초 단어부터 자연스러운 일상 회화까지 한 번에 끝내보세요! 영어와 중국어를 한 곳에서 무료로 정복하는 기적.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start pt-4">
                  <button
                    id="hero-get-started-btn"
                    onClick={() => setView('signup')}
                    className="px-8 py-4 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-black text-lg rounded-2xl shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 transition-all duration-200 hover:scale-[1.03] active:scale-98"
                  >
                    지금 시작하기 (무료 등록)
                  </button>
                  <button
                    id="hero-login-secondary-btn"
                    onClick={() => setIsLoginModalOpen(true)}
                    className="px-8 py-4 bg-white hover:bg-blue-50/50 dark:bg-slate-800 dark:hover:bg-slate-700 text-blue-700 dark:text-slate-100 font-bold text-lg rounded-2xl transition-all duration-200 hover:scale-[1.03] active:scale-98 border border-blue-100 dark:border-slate-700 shadow-sm"
                  >
                    이미 계정이 있어요
                  </button>
                </div>

                <div className="pt-8 border-t border-blue-100 dark:border-slate-850 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
                  <div className="text-center lg:text-left">
                    <div className="text-2xl font-black text-blue-600 dark:text-blue-400">0원</div>
                    <div className="text-xs text-slate-500 font-medium">광고 없이 전면 무료</div>
                  </div>
                  <div className="text-center lg:text-left">
                    <div className="text-2xl font-black text-blue-600 dark:text-blue-400">2개 국어</div>
                    <div className="text-xs text-slate-500 font-medium">영어 & 중국어 집중 코스</div>
                  </div>
                  <div className="text-center lg:text-left">
                    <div className="text-2xl font-black text-blue-600 dark:text-blue-400">TTS 음성</div>
                    <div className="text-xs text-slate-500 font-medium">원어민 발음 발화 듣기</div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* SIGN-UP VIEW */}
          {view === 'signup' && (
            <motion.div
              key="signup-view"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="max-w-md mx-auto w-full"
            >
              {/* Back Button */}
              <button
                id="signup-back-btn"
                onClick={() => {
                  setView('hero');
                  setSignupError('');
                }}
                className="inline-flex items-center gap-2 mb-6 text-sm font-bold text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 transition-colors"
              >
                <ArrowLeft size={16} />
                메인화면으로 뒤로가기
              </button>

              <div className={`p-8 rounded-3xl border shadow-[0_12px_40px_rgba(0,0,0,0.03)] transition-colors duration-300 ${theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-white border-blue-100'}`}>
                <div className="flex flex-col items-center mb-6 text-center">
                  <BlueOwlMascot state="wink" size={100} />
                  <h2 className="text-2xl font-black mt-3">무료 회원가입</h2>
                  <p className="text-sm text-slate-500 mt-1">간편한 정보 입력으로 즉시 학습을 시작하세요!</p>
                </div>

                <form onSubmit={handleSignUpSubmit} className="space-y-4">
                  {/* Name field */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <User size={15} className="text-blue-500" />
                      사용자 이름
                    </label>
                    <input
                      id="signup-name-input"
                      type="text"
                      placeholder="예: 홍길동"
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-blue-100 text-slate-950 focus:border-blue-400'
                      }`}
                    />
                  </div>

                  {/* Password field */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <Lock size={15} className="text-blue-500" />
                      6자리 영문 비밀번호
                    </label>
                    <input
                      id="signup-password-input"
                      type="password"
                      maxLength={6}
                      placeholder="영문 6글자 (예: chaili)"
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-blue-100 text-slate-950 focus:border-blue-400'
                      }`}
                    />
                    <span className="text-xs text-slate-400 mt-1 block">정확히 6자리의 영문자만 허용됩니다.</span>
                  </div>

                  {/* Confirm Password field */}
                  <div>
                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                      <Key size={15} className="text-blue-500" />
                      비밀번호 확인
                    </label>
                    <input
                      id="signup-confirm-password-input"
                      type="password"
                      maxLength={6}
                      placeholder="영문 6글자 재입력"
                      value={signupConfirmPassword}
                      onChange={(e) => setSignupConfirmPassword(e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-blue-100 text-slate-950 focus:border-blue-400'
                      }`}
                    />
                  </div>

                  {/* Error Box */}
                  {signupError && (
                    <div id="signup-error-box" className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-semibold leading-relaxed">
                      ⚠️ {signupError}
                    </div>
                  )}

                  <button
                    id="signup-submit-btn"
                    type="submit"
                    className="w-full py-4 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-black text-md rounded-xl shadow-lg shadow-blue-500/10 transition-all duration-200 hover:scale-[1.01] active:scale-99 mt-2"
                  >
                    가입하고 바로 시작하기
                  </button>
                </form>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* LOGIN MODAL (AnimatePresence for smooth backdrop overlay) */}
      <AnimatePresence>
        {isLoginModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              id="login-modal-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                setIsLoginModalOpen(false);
                setLoginError('');
              }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />

            {/* Modal Body */}
            <motion.div
              id="login-modal-content"
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className={`relative w-full max-w-md p-8 rounded-3xl border shadow-2xl transition-colors duration-300 z-10 ${
                theme === 'dark' ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-blue-100 text-slate-900 shadow-[0_20px_50px_rgba(0,0,0,0.06)]'
              }`}
            >
              {/* Back / Close button inside modal (모든 화면 뒤로가기) */}
              <button
                id="login-modal-close-btn"
                onClick={() => {
                  setIsLoginModalOpen(false);
                  setLoginError('');
                }}
                className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                title="뒤로가기"
              >
                <ArrowLeft size={18} />
              </button>

              <div className="flex flex-col items-center mb-6 text-center">
                <BlueOwlMascot state="happy" size={80} />
                <h3 className="text-xl font-black mt-3">다시 만나서 반가워요!</h3>
                <p className="text-sm text-slate-500 mt-1">계정 이름과 6자리 패스워드를 입력하세요.</p>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <User size={15} className="text-blue-500" />
                    사용자 이름
                  </label>
                  <input
                    id="login-name-input"
                    type="text"
                    placeholder="이름을 입력하세요"
                    value={loginName}
                    onChange={(e) => setLoginName(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors ${
                      theme === 'dark' ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-blue-100 text-slate-950 focus:border-blue-400'
                    }`}
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Lock size={15} className="text-blue-500" />
                    6자리 영문 비밀번호
                  </label>
                  <input
                    id="login-password-input"
                    type="password"
                    maxLength={6}
                    placeholder="영문 6자리"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className={`w-full px-4 py-3 rounded-xl border font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-colors ${
                      theme === 'dark' ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-blue-100 text-slate-950 focus:border-blue-400'
                    }`}
                  />
                  <span className="text-xs text-slate-400 mt-1 block">존재하지 않는 이름일 경우 가입 및 로그인이 동시에 이루어집니다.</span>
                </div>

                {/* Error Box */}
                {loginError && (
                  <div id="login-error-box" className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 text-xs font-semibold">
                    ⚠️ {loginError}
                  </div>
                )}

                {/* Submit button */}
                <button
                  id="login-submit-btn"
                  type="submit"
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-black text-md rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-99"
                >
                  로그인하기
                </button>
              </form>

              {/* Back / Close button footer */}
              <div className="mt-4 text-center">
                <button
                  id="login-modal-cancel-btn"
                  onClick={() => {
                    setIsLoginModalOpen(false);
                    setLoginError('');
                  }}
                  className="text-sm font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  뒤로가기
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
