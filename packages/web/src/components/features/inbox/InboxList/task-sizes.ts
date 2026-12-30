import { BatteryFull, BatteryLow, BatteryMedium } from 'lucide-react';

const QUICK_MINUTES = 15;
const MEDIUM_MINUTES = 45;
const BIG_MINUTES = 120;

export const TASK_SIZES = [
  { label: 'Quick', icon: BatteryLow, estimateMinutes: QUICK_MINUTES, effort: 'low' },
  { label: 'Medium', icon: BatteryMedium, estimateMinutes: MEDIUM_MINUTES, effort: 'medium' },
  { label: 'Big', icon: BatteryFull, estimateMinutes: BIG_MINUTES, effort: 'high' },
] as const;

export const SIZES_EXPLAINED =
  'Quick is about 15 minutes, medium is about 45, and big is a couple of hours.';
