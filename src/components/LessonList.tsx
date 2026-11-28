import { modules, type ModuleId } from '../contracts';
import { lessons } from '../lessons/meta';
import { Icon } from './Icon';

/**
 * The practice path. Completion is carried in the link's own text as well as in
 * the tinted row, so the state is never signalled by colour alone — and the
 * accessible name stays stable for the end-to-end suite.
 */
export function LessonList({ done }: { done: readonly ModuleId[] }) {
  return (
    <ol className="lesson-list">
      {modules.map((id, i) => (
        <li key={id} className={done.includes(id) ? 'is-done' : undefined}>
          <a href={'#' + id}>
            <span className="tile-icon">
              <Icon name={done.includes(id) ? 'check' : lessons[id].icon} />
            </span>
            <div>
              <small>Lesson {i + 1}{done.includes(id) ? ' · Completed' : ''}</small>
              <strong>{lessons[id].name}</strong>
              <span>{lessons[id].brief}</span>
            </div>
            <b className="chev" aria-hidden="true">→</b>
          </a>
        </li>
      ))}
    </ol>
  );
}
