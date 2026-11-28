import { useState } from 'react';
import { modules, type ModuleId } from '../contracts';
import { articleKinds, articles, moduleNames, type Article } from './library';

/**
 * Citations always open in a new tab with the referrer suppressed, so reading a
 * source never tells the publisher which lesson the learner came from.
 */
export function SourceLink({ article }: { article: Article }) {
  return (
    <a href={article.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
      {article.organisation}: {article.title} (opens in a new tab)
    </a>
  );
}

export function Knowledge() {
  const [filter, setFilter] = useState<ModuleId | 'all'>('all');
  const selected = articles.filter(article => filter === 'all' || article.modules.includes(filter));
  const isLocalReview = import.meta.env.DEV &&
    ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);

  return (
    <>
      <p className="lede">Explore safety guidance, documented incidents and clearly labelled
        fictional examples. You can read the library without contacting the coach.</p>

      <section className="panel" aria-label="Knowledge articles">
        <div className="library-filter">
          <div>
            <label htmlFor="library-topic">Filter by lesson</label>{' '}
            <select id="library-topic" value={filter}
              onChange={event => setFilter(modules.find(id => id === event.target.value) ?? 'all')}>
              <option value="all">All lessons</option>
              {modules.map(id => <option key={id} value={id}>{moduleNames[id]}</option>)}
            </select>
          </div>
        </div>
        <p role="status">
          {selected.length
            ? `${selected.length} reviewed ${selected.length === 1 ? 'article' : 'articles'}.`
            : 'No reviewed articles are available for this selection yet.'}
        </p>
        {!selected.length && <p>You can still <a href="#learn">practise the lessons</a> and use
          their built-in hints.</p>}
        {/* Drafts are reachable only from a local dev server, never from a build. */}
        {isLocalReview && <p>For local reviewers:{' '}
          <a href="/__review/knowledge" target="_blank" rel="noreferrer">Read draft articles (new tab)</a>.
          These are not approved learner guidance.</p>}
      </section>

      {selected.map(article => (
        <article key={article.id} className="panel article">
          <span className={`badge badge-${article.type}`}>{articleKinds[article.type]}</span>
          <h2>{article.title}</h2>
          <p>{article.summary}</p>
          <h3>Possible consequences</h3>
          <ul>{article.consequences.map((item, i) => <li key={i}>{item}</li>)}</ul>
          <h3>What you can do</h3>
          <p>{article.lesson}</p>
          <p className="article-meta">Source: <SourceLink article={article} /></p>
          <p className="article-meta">
            Reviewed: <time dateTime={article.reviewedAt}>{article.reviewedAt}</time> · {article.id}
          </p>
        </article>
      ))}
    </>
  );
}
