export type Course = 'en' | 'zh';

export type Tab = 'learn' | 'practice' | 'profile';

export type QuestionType = 'multiple-choice' | 'word-reorder' | 'pronunciation';

export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;         // e.g. "다음 문장을 번역하세요" or "단어를 올바른 순서로 배열하세요"
  koreanMeaning: string;  // e.g. "안녕, 잘 지내?" (Korean display translation)
  targetSentence: string; // The correct sentence in the target language (e.g. "Hello, how are you?")
  options: string[];      // Array of words or full sentence options
  answer: string;         // For multiple-choice: the exact option. For word-reorder: the joined words in correct order, e.g., "Hello how are you"
  explanation?: string;   // Explanations/Commentary/Hints for this question
}

export interface LessonNode {
  id: string; // e.g. 'basics', 'greetings', 'food' or 'sec1-u1-l1'
  title: string;
  subtitle: string;
  icon: string; // lucide icon name
  xpReward: number;
  questions: Question[];
}

export interface UnitNode {
  id: string; // e.g. 'u1'
  number: number;
  title: string;
  subtitle: string;
  lessons: LessonNode[];
}

export interface SectionNode {
  id: string; // e.g. 's1'
  number: number;
  title: string;
  subtitle: string;
  units: UnitNode[];
}

export interface WrongAnswerInfo {
  question: Question;
  course: Course;
  timestamp: number;
}

export interface DailyActivity {
  date: string; // e.g. "2026-08-07"
  studyTimeSeconds: number;
  xpEarned: number;
}

export interface UserProfile {
  name: string;
  streak: number;
  lastActiveDate: string | null;
  xp: number;
  completedLessons: string[]; // e.g. ['en-basics', 'zh-basics']
  badges: string[]; // Badge IDs
  hasCompletedOnboarding?: boolean;
  wrongAnswers?: Record<string, WrongAnswerInfo>; // Record of questionId -> WrongAnswerInfo
  dailyGoalXp?: number; // e.g., 20, 50, 100
  studyMotivation?: string; // e.g., "travel" | "career" | "exam" | "hobby"
  notificationsEnabled?: boolean;
  notificationTime?: string; // e.g., "20:00" (24-hour style)
  lastNotificationTriggeredDate?: string; // e.g., "2026-08-04"
  hasCompletedLevelTest?: boolean;
  activityLogs?: DailyActivity[]; // Daily study logs for charts
}

export type ThemeMode = 'light' | 'dark';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}
