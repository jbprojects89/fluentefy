export const PRACTICE_SKILLS = ["listening", "speaking", "pronuncia", "reading", "writing"] as const;
export type PracticeSkill = (typeof PRACTICE_SKILLS)[number];
