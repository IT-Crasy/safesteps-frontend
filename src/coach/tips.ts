import type { CoachRequest, CoachResponse, ModuleId } from '../contracts';

/** Derived from the shared contract so the two can never drift apart. */
export type Intent = CoachRequest['helpIntent'];

/** The four questions a learner may ask. There is no free-text input anywhere. */
export const questions: Record<Intent, string> = {
  explain: 'What does this mean?',
  why_important: 'Why does it matter?',
  real_world_example: 'Can you give me an example?',
  next_step: 'What could I try next?',
};

/**
 * The floor of the coach: a hand-written hint for all twenty lesson/question
 * pairs, held locally and uncited.
 *
 * This is what makes the AI strictly optional. If the Worker is unreachable,
 * unconfigured, rate-limited, slow or returns anything the client cannot verify
 * against the approved library, the learner still gets a useful answer and the
 * lesson continues. No request has to succeed for the product to work.
 */
const tips: Record<ModuleId, Record<Intent, string>> = {
  register: {
    explain: 'Signing up creates an account. Invent a nickname, username and email address for your library membership.',
    why_important: 'Checking which details a form really needs helps you protect your privacy.',
    real_world_example: 'Fictional example: Alex pauses at a sign-up form to check which boxes are required.',
    next_step: 'Read the hint under Practice email and check the format of your made-up address.',
  },
  password: {
    explain: 'A password helps keep other people out of an account. Never enter a real one here.',
    why_important: 'If you reuse a password, losing it can put more than one account at risk.',
    real_world_example: 'Fictional example: Alex wants a new account to have a different password from every other account.',
    next_step: 'Look at the practice word list and build a fresh combination for the library account.',
  },
  mfa: {
    explain: 'An extra sign-in check asks for another way to show it is you, beyond a password.',
    why_important: 'An extra check can protect an account even when someone knows its password.',
    real_world_example: 'Fictional example: Alex starts a sign-in and then checks the practice inbox for a message.',
    next_step: 'Check the most recent message in the practice inbox. Keep real sign-in codes private.',
  },
  recovery: {
    explain: 'Account recovery is the process of getting back into your own account when you cannot sign in.',
    why_important: 'Starting from the official app or website helps you avoid fake recovery messages.',
    real_world_example: 'Fictional example: Alex forgets a password and looks for account help in the official app.',
    next_step: 'When the practice inbox opens, compare the time of each message with the reset you requested.',
  },
  scams: {
    explain: 'A scam is an attempt to trick someone into giving away money, access or information.',
    why_important: 'A message that creates pressure can make it harder to stop and check who sent it.',
    real_world_example: 'Fictional example: Alex gets an unexpected delivery message and pauses before acting.',
    next_step: 'Look for pressure or unexpected requests. Think of a way to check without using the message.',
  },
};

export function builtInTip(moduleId: ModuleId, intent: Intent): CoachResponse {
  return { mode: 'offline', answer: tips[moduleId][intent], keyLessons: [], sourceIds: [] };
}

export const noGuidance =
  'No reviewed guidance is available for this lesson yet. You can still practise the activity.';
