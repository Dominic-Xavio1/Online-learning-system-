export type NavView = 'dashboard' | 'course' | 'projects' | 'circuits' | 'notebook';

export type CircuitScenario = 'led_pwm' | 'button_isr' | 'i2c_bme_oled' | 'relay_driver' | 'esp_now' | 'pinout';

export type ProjectStatus = 'planned' | 'in_progress' | 'completed';

export interface QuizQuestion {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface NotebookSummaryPoint {
  heading: string;
  detail: string;
  formula?: string;
}

export interface PinMapping {
  espPin: string;
  target: string;
  note: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  durationMin: number;
  xpReward: number;
  rntUrl: string;
  circuitScenario: CircuitScenario;
  overview: string;
  concepts: {
    title: string;
    body: string;
  }[];
  notebookSummary: NotebookSummaryPoint[];
  wiringTable: PinMapping[];
  cppCode: string;
  cCode: string;
  codeCaption: string;
  quiz: QuizQuestion;
}

export interface Module {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  phase: string;
  estimatedHours: string;
  lessons: Lesson[];
}

export interface HardwareProject {
  id: string;
  title: string;
  summary: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  buildTime: string;
  moduleId: string;
  xpReward: number;
  rntUrl: string;
  imageUrl?: string;
  circuitScenario: CircuitScenario;
  bom: string[];
  wiring: PinMapping[];
  starterCode: string;
  learningGoals: string[];
}

export interface AchievementBadge {
  id: string;
  title: string;
  criteria: string;
  icon: 'zap' | 'flame' | 'cpu' | 'book' | 'wrench' | 'award' | 'wifi' | 'layers';
}

export interface UserProfile {
  uid: string;
  displayName: string;
  xp: number;
  streakCount: number;
  longestStreak: number;
  lastStudyDate: string;
  studyDates: string[];
  themePref: 'light' | 'dark';
}

export interface LessonProgressRecord {
  lessonId: string;
  moduleId: string;
  completed: boolean;
  notebookCopied: boolean;
  quizPassed: boolean;
  languagePref: 'cpp' | 'c';
  ownerId: string;
}

export interface ProjectProgressRecord {
  projectId: string;
  status: ProjectStatus;
  checkedBom: string[];
  notes: string;
  ownerId: string;
}

export interface NotebookEntry {
  id: string;
  title: string;
  moduleId: string;
  lessonId: string;
  body: string;
  writtenInBook: boolean;
  ownerId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface EspPinInfo {
  gpio: number | string;
  label: string;
  side: 'left' | 'right';
  position: number;
  category: 'power' | 'safe' | 'input_only' | 'strapping' | 'flash' | 'uart';
  capabilities: string[];
  note: string;
}
