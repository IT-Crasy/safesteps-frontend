import { modules, type ModuleId } from '../contracts';
import { Coach } from '../coach/CoachPanel';
import { Practice } from '../lessons/Practice';
import { lessons } from '../lessons/meta';
import type { Member } from '../lessons/member';

export function LessonPage({ moduleId, member, updateMember, onComplete }: {
  moduleId: ModuleId;
  member: Member;
  updateMember: (member: Member) => void;
  onComplete: (id: ModuleId) => void;
}) {
  return (
    <>
      <p className="lede">{lessons[moduleId].brief}</p>
      <div className="exercise panel">
        <Practice member={member} updateMember={updateMember} moduleId={moduleId} onComplete={onComplete} />
      </div>
      <div className="panel">
        <Coach moduleId={moduleId} />
      </div>
      <a className="back-link" href="#learn">← All lessons</a>
    </>
  );
}

/** "Lesson 3 of 5" for the eyebrow above the heading. */
export function lessonPosition(moduleId: ModuleId) {
  return `Practice path · Lesson ${modules.indexOf(moduleId) + 1} of ${modules.length}`;
}
