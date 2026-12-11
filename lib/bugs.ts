// Bug report categories; keep in sync with the bug_reports.category check constraint.
export const BUG_CATEGORIES = [
  { key: 'bug', label: 'Something doesn’t work' },
  { key: 'crash', label: 'Game froze or crashed' },
  { key: 'visual', label: 'Looks wrong' },
  { key: 'audio', label: 'Sound problem' },
  { key: 'controls', label: 'Controls / input' },
  { key: 'other', label: 'Other' },
] as const;

export type BugCategory = (typeof BUG_CATEGORIES)[number]['key'];
export type BugStatus = 'open' | 'resolved';

export const bugCategoryLabel = (key: string) => BUG_CATEGORIES.find((c) => c.key === key)?.label ?? key;

