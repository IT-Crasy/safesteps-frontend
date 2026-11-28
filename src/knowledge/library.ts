import published from '../articles.json' with { type: 'json' };
import { modules, type ModuleId } from '../contracts';

export interface Article {
  id: string;
  title: string;
  type: 'incident' | 'guidance' | 'scenario';
  summary: string;
  consequences: string[];
  lesson: string;
  modules: ModuleId[];
  tags: string[];
  organisation: string;
  url: string;
  status: 'reviewed';
  reviewedAt: string;
}

export const moduleNames: Record<ModuleId, string> = {
  register: 'Registration',
  password: 'Passwords',
  mfa: 'Extra sign-in checks (MFA)',
  recovery: 'Account recovery',
  scams: 'Scam practice',
};

export const articleKinds: Record<Article['type'], string> = {
  incident: 'Documented incident',
  guidance: 'Safety guidance',
  scenario: 'Fictional practice',
};

/**
 * The only hosts a citation may point at, keyed by the organisation that is
 * allowed to claim it. Pairing the two blocks a look-alike domain from passing
 * review by borrowing a trusted publisher's name.
 */
const hosts = new Map([
  ['FTC', ['consumer.ftc.gov', 'www.ftc.gov']],
  ['NCSC', ['www.ncsc.gov.uk']],
  ['ICO', ['ico.org.uk']],
  ['NAO', ['www.nao.org.uk']],
]);

/**
 * Structural review gate for a single record.
 *
 * This checks that a record *claims* review correctly and cites a plausible
 * publisher; it is not the human source review, which happens in the backend
 * repository and is recorded as a signed approval receipt. Anything that fails
 * here is dropped silently rather than shown with a warning: a half-trusted
 * article in a safety library is worse than no article.
 */
function reviewedArticle(value: unknown): value is Article {
  if (!value || typeof value !== 'object') return false;
  const record = value as Record<string, unknown>;
  const text = (x: unknown, cap: number): x is string => typeof x === 'string' && !!x.trim() && x.length <= cap;
  const list = (x: unknown, cap: number) => Array.isArray(x) && x.length > 0 && x.every(item => text(item, cap));

  if (typeof record.id !== 'string' || !/^KB-\d{3}$/.test(record.id) || record.status !== 'reviewed' ||
      typeof record.reviewedAt !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(record.reviewedAt) ||
      !['incident', 'guidance', 'scenario'].some(kind => kind === record.type) ||
      !text(record.title, 140) || !text(record.summary, 550) || !text(record.lesson, 250) ||
      !list(record.consequences, 300) || !list(record.tags, 64) ||
      !Array.isArray(record.modules) || !record.modules.length ||
      !record.modules.every(id => (modules as readonly string[]).includes(id)) ||
      typeof record.url !== 'string' || typeof record.organisation !== 'string') return false;

  // A future review date would mean the record was published ahead of its own
  // sign-off, and a non-round-tripping date means it was never a real calendar day.
  const date = Date.parse(record.reviewedAt);
  if (!Number.isFinite(date) || date > Date.now() ||
      !new Date(date).toISOString().startsWith(record.reviewedAt)) return false;

  try {
    const url = new URL(record.url);
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      hosts.get(record.organisation)?.includes(url.hostname) === true;
  } catch { return false; }
}

/**
 * The backend signs off the export; never substitute drafts if it is empty.
 *
 * A duplicated ID is dropped in both directions rather than de-duplicated: if
 * two records claim one approval receipt, there is no safe way to tell from
 * here which one the reviewer actually read.
 */
export function reviewedLibrary(records: unknown): Article[] {
  if (!Array.isArray(records)) return [];
  const valid = records.filter(reviewedArticle);
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const { id } of valid) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return valid.filter(({ id }) => !duplicates.has(id));
}

/** The approved library the learner and the coach both read. */
export const articles = reviewedLibrary(published);
