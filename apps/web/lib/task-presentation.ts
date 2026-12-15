import type { TaskPriority } from '@nextask/contracts';

export const priorityLabels: Record<TaskPriority, string> = {
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
  urgent: 'Khẩn cấp',
};

export const priorityTone: Record<TaskPriority, { bar: string; chip: string }> = {
  urgent: { bar: 'bg-halt', chip: 'border-halt/30 bg-halt/10 text-halt' },
  high: { bar: 'bg-high', chip: 'border-high/30 bg-high/10 text-high' },
  medium: { bar: 'bg-keep', chip: 'border-keep/30 bg-keep/10 text-keep' },
  low: { bar: 'bg-ink-3/50', chip: 'border-line bg-surface-2 text-ink-2' },
};

export const dueToneClass: Record<'overdue' | 'today' | 'soon' | 'later', string> = {
  overdue: 'text-halt',
  today: 'text-halt',
  soon: 'text-high',
  later: 'text-ink-3',
};

export const priorityOptions: Array<{ value: '' | TaskPriority; label: string }> = [
  { value: '', label: 'Mọi ưu tiên' },
  { value: 'low', label: 'Thấp' },
  { value: 'medium', label: 'Trung bình' },
  { value: 'high', label: 'Cao' },
  { value: 'urgent', label: 'Khẩn cấp' },
];
