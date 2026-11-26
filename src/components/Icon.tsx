import { Dumbbell, BookOpen, Droplets, Moon, Brain, Footprints, Apple, PenLine, Music, Sun, Code2, Coffee, Swords, Crown, Flame, CalendarCheck, PartyPopper, Target, type LucideProps } from 'lucide-react'
const MAP = { Dumbbell, BookOpen, Droplets, Moon, Brain, Footprints, Apple, PenLine, Music, Sun, Code2, Coffee, Swords, Crown, Flame, CalendarCheck, PartyPopper, Target }
export function Icon({ name, ...p }: { name: string } & LucideProps) {
  const C = MAP[name as keyof typeof MAP] || Target
  return <C {...p} />
}
