import { useState } from 'react';
import published from './articles.json' with { type: 'json' };
import { modules, type ModuleId } from './contracts.ts';

export interface Article {
  id: string; title: string; type: 'incident' | 'guidance' | 'scenario';
  summary: string; consequences: string[]; lesson: string; modules: ModuleId[];
  tags: string[]; organisation: string; url: string; status: 'reviewed'; reviewedAt: string;
}
export const moduleNames: Record<ModuleId,string> = {
  register: 'Registration', password: 'Passwords', mfa: 'Extra sign-in checks (MFA)',
  recovery: 'Account recovery', scams: 'Scam practice',
};
export const articleKinds: Record<Article['type'],string> = {
  incident: 'Documented incident', guidance: 'Safety guidance', scenario: 'Fictional practice',
};
const hosts = new Map([
  ['FTC', ['consumer.ftc.gov','www.ftc.gov']], ['NCSC',['www.ncsc.gov.uk']],
  ['ICO',['ico.org.uk']], ['NAO',['www.nao.org.uk']],
]);
function reviewedArticle(value: unknown): value is Article {
  if (!value || typeof value !== 'object') return false;
  const a = value as Record<string, unknown>;
  const text = (x: unknown, cap: number): x is string => typeof x === 'string' && !!x.trim() && x.length <= cap;
  const list = (x: unknown, cap: number) => Array.isArray(x) && x.length > 0 && x.every(s => text(s, cap));
  if (typeof a.id !== 'string' || !/^KB-\d{3}$/.test(a.id) || a.status !== 'reviewed' ||
      typeof a.reviewedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(a.reviewedAt) ||
      !['incident','guidance','scenario'].some(kind => kind === a.type) ||
      !text(a.title,140) || !text(a.summary,550) || !text(a.lesson,250) || !list(a.consequences,300) || !list(a.tags,64) ||
      !Array.isArray(a.modules) || !a.modules.length || !a.modules.every(id => modules.includes(id)) ||
      typeof a.url !== 'string' || typeof a.organisation !== 'string') return false;
  const date = Date.parse(a.reviewedAt);
  if (!Number.isFinite(date) || date > Date.now() || !new Date(date).toISOString().startsWith(a.reviewedAt)) return false;
  try {
    const url = new URL(a.url);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      hosts.get(a.organisation)?.includes(url.hostname) === true;
  } catch { return false; }
}
/** The backend signs off the export; never substitute drafts if it is empty. */
export function reviewedLibrary(records: unknown): Article[] {
  if (!Array.isArray(records)) return [];
  const valid = records.filter(reviewedArticle);
  const ids = new Set<string>();
  const duplicates = new Set<string>();
  for (const {id} of valid) { if (ids.has(id)) duplicates.add(id); ids.add(id); }
  return valid.filter(({id}) => !duplicates.has(id));
}
export const articles = reviewedLibrary(published);

export function SourceLink({article}: {article:Article}) {
  return <a href={article.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">{article.organisation}: {article.title} (opens in a new tab)</a>;
}
export function Knowledge() {
  const [filter,setFilter] = useState<ModuleId | 'all'>('all');
  const selected = articles.filter(a => filter === 'all' || a.modules.includes(filter));
  return <>
    <p className="lede">Explore safety guidance, documented incidents and clearly labelled fictional examples. You can read the library without contacting the coach.</p>
    <section className="panel" aria-label="Knowledge articles">
      <label htmlFor="library-topic">Filter by lesson</label>{' '}
      <select id="library-topic" value={filter} onChange={event => setFilter(modules.find(id => id === event.target.value) ?? 'all')}>
        <option value="all">All lessons</option>{modules.map(id => <option key={id} value={id}>{moduleNames[id]}</option>)}
      </select>
      <p role="status">{selected.length ? `${selected.length} reviewed ${selected.length === 1 ? 'article' : 'articles'}.` : 'No reviewed articles are available for this selection yet.'}</p>
      {!selected.length && <p>You can still <a href="#learn">practise the lessons</a> and use their built-in hints.</p>}
      {import.meta.env.DEV && ['localhost','127.0.0.1','[::1]'].includes(location.hostname) && <p>For local reviewers: <a href="/__review/knowledge" target="_blank" rel="noreferrer">Read draft articles (new tab)</a>. These are not approved learner guidance.</p>}
    </section>
    {selected.map(article => <article key={article.id} className="panel">
      <span className="eyebrow">{articleKinds[article.type]}</span><h2>{article.title}</h2><p>{article.summary}</p>
      <h3>Possible consequences</h3><ul>{article.consequences.map((item,i) => <li key={i}>{item}</li>)}</ul>
      <h3>What you can do</h3><p>{article.lesson}</p>
      <p>Source: <SourceLink article={article}/></p>
      <p>Reviewed: <time dateTime={article.reviewedAt}>{article.reviewedAt}</time> · {article.id}</p>
    </article>)}
  </>;
}
