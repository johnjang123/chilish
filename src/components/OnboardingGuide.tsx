import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Map, 
  Mic, 
  Brain, 
  ArrowRight, 
  X, 
  Volume2, 
  CheckCircle2, 
  Target, 
  User, 
  Compass, 
  Flame, 
  Award,
  BookOpen
} from 'lucide-react';
import BlueOwlMascot from './BlueOwlMascot';
import { UserProfile } from '../types';

interface OnboardingGuideProps {
  userProfile: UserProfile;
  onComplete: (updatedProfile: UserProfile) => void;
}

export default function OnboardingGuide({ userProfile, onComplete }: OnboardingGuideProps) {
  const [step, setStep] = useState(0);

  // Walkthrough interactive states
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [aiSimCorrected, setAiSimCorrected] = useState(false);
  const [selectedMapNode, setSelectedMapNode] = useState<number>(0);

  // Profile personalization states
  const [userName, setUserName] = useState<string>(userProfile.name || '칠리러버');
  const [motivation, setMotivation] = useState<'travel' | 'career' | 'exam' | 'hobby'>('travel');
  const [dailyGoalXp, setDailyGoalXp] = useState<number>(20);
  const [contractChecked, setContractChecked] = useState<boolean>(false);

  const steps = [
    {
      title: "Chilish에 오신 것을 환영합니다! 🦉",
      description: "안녕! 나는 당신의 인공지능 어학 메이트, 파란 부엉이 '치리'야! 앞으로 영어와 중국어의 바다를 재미있고 신나게 탐험해 볼 거야!",
      icon: <Sparkles className="text-yellow-500 fill-yellow-500 w-8 h-8" />,
      mascotState: "wink" as const,
      color: "from-blue-500 to-indigo-600"
    },
    {
      title: "프로필 정보 입력하기 👤",
      description: "너의 예쁜 이름을 알려줘! 그리고 왜 영어나 중국어를 공부하고 싶어하는지도 궁금해. 치리가 맞춤형 피드백을 제공하는 데 필요하거든!",
      icon: <User className="text-indigo-500 w-8 h-8" />,
      mascotState: "happy" as const,
      color: "from-indigo-500 to-purple-600"
    },
    {
      title: "체계적인 5단계 학습 지도 🗺️",
      description: "치리쉬는 5개의 대형 섹션, 총 50개의 주제 유닛으로 나누어져 있어. 아래 맵의 단계를 하나씩 클릭해 미리 확인해 봐!",
      icon: <Map className="text-emerald-500 w-8 h-8" />,
      mascotState: "happy" as const,
      color: "from-emerald-500 to-teal-600"
    },
    {
      title: "원어민 발음 리스닝 & 스피킹 🗣️",
      description: "레슨 중간중간에 내 목소리를 직접 녹음하는 '말하기 퀴즈'가 등장해. 아래 샘플 재생 버튼을 눌러 내 발음 성조를 직접 테스트해 봐!",
      icon: <Mic className="text-blue-500 w-8 h-8" />,
      mascotState: "neutral" as const,
      color: "from-blue-500 to-cyan-600"
    },
    {
      title: "AI 오답 노트 & 나만의 피드백 🧠",
      description: "공부하다 틀린 문제는 치리가 기억해 뒀다가 '연습 탭'에서 전용 오답 노트를 만들어 줘. 아래 버튼을 눌러 AI 피드백을 체험해 봐!",
      icon: <Brain className="text-purple-500 w-8 h-8" />,
      mascotState: "wink" as const,
      color: "from-purple-500 to-indigo-600"
    },
    {
      title: "매일 지속할 일일 목표 정하기 🎯",
      description: "꾸준한 습관이 언어 마스터의 유일한 지름길이야! 매일 가볍게라도 채울 경험치(XP) 목표를 직접 골라 보자.",
      icon: <Target className="text-rose-500 w-8 h-8" />,
      mascotState: "neutral" as const,
      color: "from-rose-500 to-pink-600"
    },
    {
      title: "치리와의 생생 서약하기 🤝",
      description: "모든 설정이 완료되었어! 매일 치리와 함께 5분만 눈 딱 감고 공부해서 연속 학습 불꽃(Streak)을 키워 보자고!",
      icon: <Flame className="text-orange-500 fill-orange-500 w-8 h-8" />,
      mascotState: "celebrate" as const,
      color: "from-orange-500 to-red-600"
    }
  ];

  const playSampleAudio = (lang: 'en' | 'zh', text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'en' ? 'en-US' : 'zh-CN';
      utterance.rate = 0.85;
      setPlayingAudio(lang);
      utterance.onend = () => setPlayingAudio(null);
      utterance.onerror = () => setPlayingAudio(null);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleNext = () => {
    if (step < steps.length - 1) {
      setStep(prev => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    // Save all onboarding customizations into the profile object
    onComplete({
      ...userProfile,
      name: userName.trim() || userProfile.name || '칠리러버',
      dailyGoalXp: dailyGoalXp,
      studyMotivation: motivation,
      hasCompletedOnboarding: true
    });
  };

  const mapNodes = [
    { title: "섹션 1: 왕기초 마스터", desc: "인사, 알파벳/성조 기초 및 간단한 자기소개 정복" },
    { title: "섹션 2: 일상 회화 정복", desc: "주문하기, 쇼핑하기, 대중교통 등 실전 회화 체험" },
    { title: "섹션 3: 비즈니스 & 여행", desc: "공항, 호텔 체크인 및 실무용 기초 어휘 훈련" },
    { title: "섹션 4: 학술 토론 교양", desc: "시사 트렌드, 우주과학, 독서 토론 교양 확장" },
    { title: "섹션 5: 원어민 관용 표현", desc: "고급 원어민 뉘앙스, 관용구 및 설득 협상 비법 완성" }
  ];

  const motivations = [
    { id: 'travel', label: '✈️ 해외 여행', desc: '해외 여행 시 막힘없는 프리토킹' },
    { id: 'career', label: '💼 취업 & 비즈니스', desc: '이직, 직장 내 메일 및 회의 리드' },
    { id: 'exam', label: '📝 학교 & 시험대비', desc: '어학 자격증 고득점 및 내신 대비' },
    { id: 'hobby', label: '🎨 취미 & 자기계발', desc: '자막 없이 영화 감상 및 두뇌 운동' }
  ] as const;

  const goals = [
    { xp: 20, label: '🌱 라이트하게', desc: '매일 1레슨 (20 XP)', color: 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30' },
    { xp: 50, label: '🔥 진지하게', desc: '매일 2~3레슨 (50 XP)', color: 'bg-blue-50 text-blue-800 dark:bg-blue-950/30' },
    { xp: 100, label: '⚡ 열정 폭발', desc: '매일 5레슨 이상 (100 XP)', color: 'bg-rose-50 text-rose-800 dark:bg-rose-950/30' }
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
        <motion.div
          id="onboarding-modal"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative"
        >
          {/* Close button */}
          <button
            id="onboarding-close"
            onClick={handleFinish}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors z-10"
          >
            <X size={20} />
          </button>

          {/* Color Banner Header */}
          <div className={`h-3 bg-gradient-to-r ${steps[step].color} transition-all duration-300 w-full`} />

          <div className="p-8 flex flex-col items-center text-center">
            {/* Step Counter */}
            <div className="text-[10px] font-black tracking-widest text-blue-600 dark:text-blue-400 uppercase mb-1">
              디테일 가이드 투어 • STEP {step + 1} OF {steps.length}
            </div>

            {/* Mascot Container */}
            <div className="w-28 h-28 flex items-center justify-center mb-4 bg-blue-50/50 dark:bg-slate-800/40 rounded-full p-4 relative">
              {step === 0 && (
                <div className="absolute inset-0 bg-blue-500/10 dark:bg-blue-500/20 rounded-full animate-ping pointer-events-none" />
              )}
              <BlueOwlMascot state={steps[step].mascotState} size={85} animate={true} />
              <div className="absolute -top-1 -right-1 bg-white dark:bg-slate-900 p-2 rounded-2xl shadow-md border border-blue-50 dark:border-slate-800">
                {steps[step].icon}
              </div>
            </div>

            {/* Title */}
            <h3 className="text-lg sm:text-xl font-black mb-1.5 text-slate-800 dark:text-slate-100">
              {steps[step].title}
            </h3>

            {/* Description */}
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mb-5">
              {steps[step].description}
            </p>

            {/* CUSTOM STEP INTERACTION CONTAINER */}
            <div className="w-full bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-2xl p-4 min-h-[160px] flex flex-col justify-center mb-5">
              
              {/* Step 1 Interaction: Floating Welcoming Particles */}
              {step === 0 && (
                <div className="text-center space-y-2 py-1">
                  <span className="text-[10px] bg-yellow-100 dark:bg-yellow-950/40 text-yellow-700 dark:text-yellow-400 px-2.5 py-0.5 rounded-lg font-extrabold uppercase">치리의 평생 약속</span>
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">"Chilish의 전 교육 과정은 완벽히 무료야! 💖"</p>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    광고와 유료 요금제 결제를 절대 유도하지 않는 청정 학습지 맵 구조. 영어 & 중국어를 둘 다 원할 때 스위칭할 수 있어!
                  </p>
                </div>
              )}

              {/* Step 2 Interaction: Profile Customization (New!) */}
              {step === 1 && (
                <div className="space-y-4 text-left">
                  {/* Name field */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">나의 학습 닉네임</label>
                    <input
                      type="text"
                      value={userName}
                      onChange={(e) => setUserName(e.target.value)}
                      maxLength={10}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold focus:outline-none focus:border-blue-500"
                      placeholder="학습 시 사용할 이름을 써줘!"
                    />
                  </div>

                  {/* Motivation field */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">가장 중점을 두는 공부 목표</label>
                    <div className="grid grid-cols-2 gap-2">
                      {motivations.map((mot) => (
                        <button
                          key={mot.id}
                          onClick={() => setMotivation(mot.id)}
                          className={`p-2 rounded-xl text-[11px] font-bold border transition-all text-left flex flex-col justify-between ${
                            motivation === mot.id
                              ? 'bg-blue-600 border-blue-600 text-white'
                              : 'bg-white dark:bg-slate-900 border-slate-200 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <span>{mot.label}</span>
                          <span className={`text-[9px] mt-0.5 ${motivation === mot.id ? 'text-blue-100' : 'text-slate-400'}`}>
                            {mot.desc}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3 Interaction: Map nodes selector */}
              {step === 2 && (
                <div className="space-y-3">
                  <div className="flex justify-center gap-1.5">
                    {mapNodes.map((node, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedMapNode(idx)}
                        className={`w-7 h-7 rounded-full text-[10px] font-black border transition-all ${
                          selectedMapNode === idx
                            ? 'bg-emerald-500 border-emerald-500 text-white scale-110 shadow-sm'
                            : 'bg-white dark:bg-slate-900 border-slate-200 text-slate-400 dark:border-slate-750'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                  <div className="text-center p-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl">
                    <h4 className="text-xs font-black text-emerald-600 dark:text-emerald-400">{mapNodes[selectedMapNode].title}</h4>
                    <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300 mt-0.5">{mapNodes[selectedMapNode].desc}</p>
                  </div>
                </div>
              )}

              {/* Step 4 Interaction: TTS Audio tester */}
              {step === 3 && (
                <div className="space-y-3">
                  <div className="text-[10px] font-extrabold text-slate-400">치리의 발음 샘플 들어보기 (Click)</div>
                  <div className="flex gap-2.5 justify-center">
                    <button
                      onClick={() => playSampleAudio('en', "Hello! Welcome to Chilish. Let's practice speaking everyday.")}
                      className={`px-3 py-2.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
                        playingAudio === 'en'
                          ? 'bg-blue-600 border-blue-600 text-white animate-pulse'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-100 border-slate-200 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Volume2 size={13} />
                      🇺🇸 영어 발음 재생
                    </button>
                    <button
                      onClick={() => playSampleAudio('zh', "你好！今天跟七里一起练习标准的汉语发音吧。")}
                      className={`px-3 py-2.5 rounded-xl text-xs font-extrabold border flex items-center gap-1.5 transition-all ${
                        playingAudio === 'zh'
                          ? 'bg-blue-600 border-blue-600 text-white animate-pulse'
                          : 'bg-white dark:bg-slate-900 hover:bg-slate-100 border-slate-200 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <Volume2 size={13} />
                      🇨🇳 중국어 성조 재생
                    </button>
                  </div>
                </div>
              )}

              {/* Step 5 Interaction: AI Grammar proofing simulator */}
              {step === 4 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-extrabold text-slate-400">
                    <span>학습 후 틀린 문제</span>
                    <span className={aiSimCorrected ? 'text-emerald-500 font-bold' : 'text-slate-400'}>
                      {aiSimCorrected ? '치리의 AI 피드백 완료 ✨' : '치리의 분석 필요'}
                    </span>
                  </div>
                  <div className="p-2.5 bg-white dark:bg-slate-900 border rounded-xl text-center">
                    {aiSimCorrected ? (
                      <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                        "I <span className="bg-emerald-100 dark:bg-emerald-950 px-1 py-0.5 rounded font-mono font-bold line-through text-red-500">goes</span> <span className="underline font-mono font-bold bg-emerald-100 dark:bg-emerald-950 px-1 py-0.5 rounded">went</span> to school yesterday."
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-red-500 font-mono">
                        "I goes to school yesterday."
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => setAiSimCorrected(!aiSimCorrected)}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-extrabold rounded-lg shadow-sm transition-colors"
                  >
                    {aiSimCorrected ? '초기화하고 다시보기' : '치리에게 피드백 요청하기! 🦉'}
                  </button>
                </div>
              )}

              {/* Step 6 Interaction: Daily Goals (New!) */}
              {step === 5 && (
                <div className="space-y-2.5 text-left">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">일일 경험치 설정</span>
                  <div className="flex flex-col gap-2">
                    {goals.map((g) => (
                      <button
                        key={g.xp}
                        onClick={() => setDailyGoalXp(g.xp)}
                        className={`p-2.5 rounded-xl text-left border flex items-center justify-between transition-all ${
                          dailyGoalXp === g.xp
                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                            : 'bg-white dark:bg-slate-900 border-slate-200 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-black">{g.label}</p>
                          <p className={`text-[10px] mt-0.5 ${dailyGoalXp === g.xp ? 'text-blue-100' : 'text-slate-400'}`}>
                            {g.desc}
                          </p>
                        </div>
                        {dailyGoalXp === g.xp && <CheckCircle2 size={16} className="text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 7 Interaction: Commitment Promise (New!) */}
              {step === 6 && (
                <div className="space-y-3 text-left py-1">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 space-y-2 shadow-sm font-semibold">
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-black flex items-center gap-1">
                      🤝 Chilish 학습 서약서
                    </p>
                    <div className="text-[11px] text-slate-700 dark:text-slate-300 space-y-1 font-mono">
                      <p>• 서약인 : <span className="font-extrabold underline text-slate-900 dark:text-slate-100">{userName}</span></p>
                      <p>• 학습 동기 : <span className="font-extrabold text-slate-950 dark:text-slate-100">{motivations.find(m => m.id === motivation)?.label}</span></p>
                      <p>• 일일 목표치 : <span className="font-extrabold text-rose-500">{dailyGoalXp} XP</span></p>
                    </div>
                  </div>

                  <label className="flex items-center gap-2 cursor-pointer p-1">
                    <input
                      type="checkbox"
                      checked={contractChecked}
                      onChange={(e) => setContractChecked(e.target.checked)}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                    />
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      매일 빼먹지 않고 치리와 공부하기로 서약합니다. 🤝
                    </span>
                  </label>
                </div>
              )}

            </div>

            {/* Progress Dots & Buttons */}
            <div className="w-full flex items-center justify-between mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
              {/* Dots */}
              <div className="flex gap-1.5">
                {steps.map((_, idx) => (
                  <button
                    key={idx}
                    id={`onboarding-dot-${idx}`}
                    onClick={() => setStep(idx)}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === step ? 'w-5 bg-blue-600' : 'w-2 bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <button
                  id="onboarding-skip-btn"
                  onClick={handleFinish}
                  className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  건너뛰기
                </button>
                <button
                  id="onboarding-next-btn"
                  onClick={handleNext}
                  disabled={step === 6 && !contractChecked}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black shadow-md transition-colors ${
                    step === 6 && !contractChecked
                      ? 'bg-slate-200 text-slate-400 dark:bg-slate-800 dark:text-slate-600 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700 text-white animate-pulse'
                  }`}
                >
                  {step === steps.length - 1 ? '치리와 학습 시작!' : '다음 단계'}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
