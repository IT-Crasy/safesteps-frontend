import { modules, type ModuleId } from '../contracts';
import { LessonList } from '../components/LessonList';

export function LearnPage({ done }: { done: readonly ModuleId[] }) {
  const remaining = modules.length - done.length;
  return (
    <>
      <p className="lede">Join Willow Library, reserve a book, and follow your reservation through
        to pickup. Start with registration to use your own fictional identity throughout. Opening a
        later chapter first gives you a sample reservation.</p>

      {/* Plain text and a native progress bar, not a live region: the progress
          page owns the only status announcement in the app. */}
      <div className="path-summary">
        <progress value={done.length} max={modules.length} aria-label="Lessons completed" />
        <strong>
          {done.length} of {modules.length} complete
          {remaining > 0 ? ` · ${remaining} to go` : ' · the whole path'}
        </strong>
      </div>

      <LessonList done={done} />
    </>
  );
}
