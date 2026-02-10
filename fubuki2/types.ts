
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; 
  thinking?: string;
  timestamp: Date;
  attachments?: Attachment[];
  isError?: boolean;
  reaction?: string;
  userReaction?: string;
  tone?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  lastActive: Date;
}

export interface Attachment {
  name: string;
  mimeType: string;
  data: string;
  isLink?: boolean;
}

export interface PersonaConfig {
  name: string;
  avatar: string;
}

export interface CompanionConfig {
  default: string[];
  coding: string[];
  studying: string[];
  sleeping: string[];
  pool: string[];
  reading: string[];
}

export interface VisualPosition {
  x: number;
  y: number;
  scale: number;
}

export type BackgroundType = 'particles' | 'matrix' | 'stars' | 'custom';
export type ThemeColor = 'noir' | 'rose' | 'midnight' | 'amber';

export interface AestheticConfig {
  scanlines: boolean;
  crtFlicker: boolean;
  noise: boolean;
}

export interface AudioConfig {
  rainVolume: number;
  droneVolume: number;
  crackleVolume: number;
  isMuted: boolean;
}

export interface UserSettings {
  userName: string;
  aiName: string;
  aiAvatar: string;
  theme: ThemeColor;
  preferredModel: 'gemini-3-flash-preview' | 'gemini-3-pro-preview';
  companionImages: CompanionConfig;
  companionBlendMode: 'normal' | 'screen' | 'multiply';
  use3DCompanion: boolean;
  visualPosition?: VisualPosition;
  backgroundMode: BackgroundType;
  customBackgroundUrl?: string;
  backgroundBlur: number; 
  aesthetics: AestheticConfig;
  audio: AudioConfig;
}

export interface KnowledgeItem {
  id: string;
  name: string;
  type: 'file' | 'link';
  source: string;
  data?: string; 
  mimeType?: string;
  isActive: boolean; 
  summary?: string;
}

export interface Deadline {
  id: string;
  title: string;
  date: Date;
  isExam: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
}

export interface JournalEntry {
  id: string;
  content: string;
  timestamp: Date;
  elaraResponse: string;
  mood: 'whining' | 'burnout' | 'neutral' | 'motivated';
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  topic: string;
}

export type ViewMode = 'chat' | 'dsa' | 'drive' | 'protocol' | 'pomodoro' | 'journal' | 'flashcards' | 'manim' | 'bedtime' | 'settings' | 'dashboard' | 'tasks' | 'schedule' | 'knowledge' | 'exam' | 'games';
