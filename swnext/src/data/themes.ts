/** Starter “Counseling Theme” taxonomy. Leaves are matched (case-insensitively, by prefix) against Easton term labels.
 *  Edit freely, or replace with a taxonomy served by your backend (README → Factbook themes). */
export interface ThemeNode { name: string; children?: ThemeNode[]; terms?: string[] }
export const COUNSELING: ThemeNode[] = [
  { name: 'Internal Self', terms: ['Conscience', 'Heart', 'Soul', 'Spirit', 'Mind', 'Will', 'Understanding', 'Knowledge'] },
  { name: 'Mood', terms: ['Anger', 'Joy', 'Fear', 'Peace', 'Sorrow', 'Hope', 'Comfort', 'Grief', 'Rejoic', 'Patience'] },
  { name: 'Physical', terms: ['Sickness', 'Disease', 'Health', 'Sleep', 'Hunger', 'Fasting', 'Death', 'Life'] },
  { name: 'Principles', terms: ['Wisdom', 'Righteousness', 'Truth', 'Justice', 'Faith', 'Love', 'Grace', 'Mercy', 'Holiness', 'Humility'] },
  { name: 'Relationships', children: [
    { name: 'Boundaries', terms: ['Stranger', 'Neighbour', 'Hospitality'] },
    { name: 'Commitment', terms: ['Covenant', 'Vow', 'Oath', 'Betrothal'] },
    { name: 'Conflict', terms: ['Strife', 'Peace', 'Reconciliation', 'Enemy', 'Revenge'] },
    { name: 'Family', terms: ['Marriage', 'Divorce', 'Father', 'Mother', 'Brother', 'Sister', 'Child', 'Widow', 'Adoption', 'Family'] },
    { name: 'Friendship', terms: ['Friend', 'Companion'] },
  ] },
  { name: 'Religious Concerns', terms: ['Prayer', 'Repentance', 'Forgiveness', 'Sin', 'Salvation', 'Atonement', 'Baptism', 'Worship', 'Sabbath', 'Sacrifice'] },
  { name: 'Work', terms: ['Labour', 'Steward', 'Wages', 'Servant', 'Merchant', 'Poor', 'Rich'] },
];
