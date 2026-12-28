import { Difficulty } from './types';

export const APP_NAME = "Understand-First Chat";
export const COACH_AVATAR = "🎓";
export const USER_AVATAR = "👤";

export const DEFAULT_SETTINGS = {
  strictModeDefault: true,
  quizLengthDefault: 5,
  timerDefault: 45,
  difficultyDefault: Difficulty.MEDIUM,
  triggerThreshold: 8
};

export const COLORS = {
  primary: '#6366f1', // Indigo 500
  secondary: '#14b8a6', // Teal 500
  accent: '#f59e0b', // Amber 500
  background: '#f8fafc',
  error: '#ef4444',
  success: '#22c55e'
};
