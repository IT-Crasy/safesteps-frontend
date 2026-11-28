import type { ReactElement } from 'react';
import type { ModuleId } from '../contracts';
import type { Member } from './member';
import { Registration } from './Registration';
import { PasswordChange } from './PasswordChange';
import { TwoStepCheck } from './TwoStepCheck';
import { AccountRecovery } from './AccountRecovery';
import { ScamSpotting } from './ScamSpotting';

type LessonProps = {
  complete: () => void;
  member: Member;
  updateMember: (member: Member) => void;
};

const registry: Record<ModuleId, (props: LessonProps) => ReactElement> = {
  register: Registration,
  password: PasswordChange,
  mfa: TwoStepCheck,
  recovery: AccountRecovery,
  scams: ScamSpotting,
};

/**
 * Frames a lesson as a fictional service screen.
 *
 * The visible chrome is the point: a learner must be able to tell at a glance
 * where SafeSteps' own guidance stops and the imitation service begins, which
 * is what makes it safe to practise entering details at all.
 *
 * Keying on moduleId remounts the exercise whenever the lesson changes, so a
 * part-finished attempt is never carried into another lesson.
 */
export function Practice({ moduleId, onComplete, member, updateMember }: {
  moduleId: ModuleId;
  onComplete: (id: ModuleId) => void;
  member: Member;
  updateMember: (member: Member) => void;
}) {
  const Lesson = registry[moduleId];
  return (
    <div className="service-window">
      <div className="service-heading">
        <strong>{moduleId === 'scams' ? 'Library pickup messages' : 'Willow Library'}</strong>
        <span>Practice service</span>
      </div>
      <Lesson key={moduleId} member={member} updateMember={updateMember}
        complete={() => onComplete(moduleId)} />
    </div>
  );
}
