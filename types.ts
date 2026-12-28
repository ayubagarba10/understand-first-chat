export enum QuizStatus {
  NONE = 'none',
  PENDING = 'pending',
  PASSED = 'passed',
  FAILED = 'failed'
}

export enum Difficulty {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard'
}

export type SessionStatus = 'active' | 'paused' | 'completed' | 'archived';

export interface User {
  userId: string;
  displayName: string;
  email: string;
  createdAt: number;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface Session {
  sessionId: string;
  userId: string;
  topic: string;
  createdAt: number;
  lastActivityAt: number;
  status: SessionStatus;
  transcript: Message[];
  aiSummary: string;
}

export interface Question {
  id: string;
  text: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  attemptsCount: number;
}

// Added missing Quiz interface
export interface Quiz {
  quizId: string;
  sessionId: string;
  status: QuizStatus;
  config: {
    numQuestions: number;
    timer: number;
    difficulty: Difficulty;
    strictMode: boolean;
  };
  questions: Question[];
  score: number;
  createdAt: number;
  passedAt?: number;
}

export interface Flashcard {
  id: string;
  userId: string;
  sessionId: string;
  topic: string;
  front: string;
  back: string;
  nextReviewAt: number;
  interval: number; // Days
  repetitions: number;
}

export interface Settings {
  userId: string;
  strictModeDefault: boolean;
  quizLengthDefault: number;
  timerDefault: number; // seconds
  difficultyDefault: Difficulty;
  triggerThreshold: number; // messages
  debugMode: boolean;
}
