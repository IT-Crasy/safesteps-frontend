import type { ModuleId } from '../contracts';
import type { IconName } from '../components/Icon';

/** Card and list copy for each lesson of the Willow Library journey. */
export const lessons: Record<ModuleId, { name: string; brief: string; icon: IconName }> = {
  register: { name: 'Create a practice account', brief: 'Join Willow Library and reserve a book for pickup.', icon: 'profile' },
  password: { name: 'Choose a stronger password', brief: 'Protect your library reservation with a unique practice passphrase.', icon: 'key' },
  mfa: { name: 'Try a second sign-in check', brief: 'Check your pickup notice from a new device.', icon: 'shield' },
  recovery: { name: 'Recover a practice account', brief: 'Recover your library login and retrieve your pickup reference.', icon: 'loop' },
  scams: { name: 'Spot a suspicious message', brief: 'Check three suspicious requests before collecting your book.', icon: 'chat' },
};

/**
 * Short names used in the "Next: …" link at the end of each lesson and in the
 * progress list. Kept separate from `name` because the long card title reads
 * badly inside a sentence.
 */
export const shortNames: Record<ModuleId, string> = {
  register: 'Registration',
  password: 'Passwords',
  mfa: 'Two-step verification',
  recovery: 'Account recovery',
  scams: 'Scam practice',
};
