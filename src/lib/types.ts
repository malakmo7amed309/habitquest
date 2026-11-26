export type Difficulty = 'easy' | 'medium' | 'hard'
export interface Habit { id: string; name: string; icon: string; color: string; days: number[]; difficulty: Difficulty; createdAt: string }
export interface User { id: string; name: string; email: string; hash: string; handle: string; createdAt: string }
export interface UserData { habits: Habit[]; log: Record<string, string[]>; claimed: string[]; friends: string[]; bonus: number }
export const XP_BY_DIFFICULTY: Record<Difficulty, number> = { easy: 10, medium: 20, hard: 35 }
export const PERFECT_DAY_BONUS = 20
export const COLORS = ['#8b5cf6', '#b4f34d', '#38bdf8', '#fb7185', '#fbbf24', '#2dd4bf', '#f472b6']
export const ICONS = ['Dumbbell', 'BookOpen', 'Droplets', 'Moon', 'Brain', 'Footprints', 'Apple', 'PenLine', 'Music', 'Sun', 'Code2', 'Coffee']
