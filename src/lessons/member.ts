/**
 * The learner's fictional library identity. Every value is invented and lives
 * in memory for the lifetime of the tab only: there is no storage, no network
 * and nothing here is ever sent to the coach.
 *
 * Registration replaces these with the learner's own invented details, and the
 * later lessons read them so the journey stays continuous. Opening a lesson
 * before registering leaves the sample values in place, which is what makes
 * any chapter a valid starting point.
 */
export const sampleMember = {
  display: 'Night Owl',
  username: 'night-owl',
  email: 'owl@example.com',
  book: 'The Moonlit Garden',
  password: 'Book-Club-12',
} as const;

export type Member = {
  display: string;
  username: string;
  email: string;
  book: string;
  password: string;
};

export const books = ['The Moonlit Garden', 'The Clockwork Lighthouse'] as const;

/** The pickup reference quoted by the recovery and scam lessons. */
export const pickupReference = 'WIL-27';
