import { lessonCard, lessonFallback, supportedHint } from '../coachLessons';
import { intents, modules, type CoachRequest, type CoachResponse, type ModuleId } from '../contracts';
import { articles, reviewedLibrary, type Article } from '../knowledge/library';
import { builtInTip, noGuidance, type Intent } from './tips';

/**
 * Mirrors the Worker's deterministic offline template.
 *
 * The client re-derives the expected string rather than trusting the one it was
 * sent. A valid source ID alone does not make arbitrary text trustworthy, even
 * inside an envelope that labels itself "offline".
 */
function offlineAnswer(doc: Article, intent: Intent): string {
  const { summary, lesson, title, consequences: [first] } = doc;
  const answers: Record<Intent, string> = {
    explain: summary,
    next_step: `One step to consider: ${lesson}`,
    why_important: `${summary} ${first}`,
    real_world_example: doc.type === 'incident'
      ? `Documented incident: ${title}. ${summary} ${first}`
      : `No reviewed incident is available for this lesson. ${summary}`,
  };
  return (doc.type === 'scenario' ? 'Fictional practice: ' : '') + answers[intent];
}

/**
 * Ranks the approved library the same way the Worker does, so both ends agree
 * on which three documents are in scope for a given question.
 */
function retrieve(library: readonly Article[], moduleId: ModuleId, intent: Intent): Article[] {
  const preferred = intent === 'real_world_example' ? 'incident' : 'guidance';
  const rank = (article: Article) =>
    (article.type === preferred ? 4 : article.type === 'scenario' ? 0 : 2) + Number(article.tags.includes(intent));
  return library
    .filter(doc => doc.modules.includes(moduleId))
    .sort((a, b) => rank(b) - rank(a) || a.id.localeCompare(b.id))
    .slice(0, 3);
}

// Generated explanations come from the configured Worker. Verify their citation
// and key lesson against the local library before rendering them as plain text.
function validate(value: unknown, library: readonly Article[], moduleId: ModuleId, intent: Intent): CoachResponse | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 4) return null;
  const { answer, mode, sourceIds, keyLessons } = value as Record<string, unknown>;

  if ((mode !== 'offline' && mode !== 'ai') || typeof answer !== 'string' || !answer.trim() || answer.length > 1200 ||
      !Array.isArray(keyLessons) || keyLessons.length > 3 ||
      !keyLessons.every(item => typeof item === 'string' && !!item.trim() && item.length <= 250) ||
      !Array.isArray(sourceIds) || sourceIds.length > 3 ||
      new Set(sourceIds).size !== sourceIds.length) return null;

  const docs = retrieve(library, moduleId, intent);
  const cited = docs.filter(doc => sourceIds.includes(doc.id));
  if (cited.length !== sourceIds.length) return null;

  const card = lessonCard(moduleId, intent, docs);
  if (mode === 'offline') {
    if (card && cited.length === 1 && cited[0].id === card.id) {
      const expected = lessonFallback(card, intent, cited[0].type);
      if (answer === expected.answer && keyLessons.length === 1 && keyLessons[0] === expected.keyLessons[0]) return expected;
    }
    // An offline envelope must be the exact template, or it is not offline.
    const [doc] = docs;
    const expected = doc
      ? cited.length === 1 && cited[0] === doc && answer === offlineAnswer(doc, intent) &&
        keyLessons.length === 1 && keyLessons[0] === doc.lesson
      : answer === noGuidance && keyLessons.length === 0 && sourceIds.length === 0;
    if (!expected) return null;
  } else {
    const example = intent === 'real_world_example';
    const supports = (doc: Article) => example
      ? doc.type === 'incident' && answer === `Documented incident: ${doc.summary}`
      : [doc.summary, doc.lesson, ...doc.consequences].includes(answer);
    const [source] = cited;
    const prefix = !example ? '' : source?.type === 'incident' ? 'Documented incident: ' : 'Fictional practice: ';
    const focused = card && source?.id === card.id && keyLessons.length === 0 &&
      supportedHint(answer.slice(prefix.length), card.evidence);
    const generated = cited.length === 1 && (focused || (keyLessons.length === 1 && keyLessons[0] === source.lesson)) &&
      answer.startsWith(prefix) && answer.slice(prefix.length).trim().length > 0 &&
      answer.length <= 600 + prefix.length &&
      !/[<>@/]|\b\w+\.\w+\b/u.test(answer);
    if (!cited.length ||
        // Fictional scenarios may never be presented as real-world evidence.
        cited.some(doc => doc.type === 'scenario' || (example && doc.type !== 'incident' && !generated) ||
          doc.consequences.length > 3 || doc.consequences.some(text => text.length > 1200)) ||
        (!generated && !cited.some(supports)) ||
        !keyLessons.every(item => cited.some(doc => doc.lesson === item)) ||
        // Every citation has to carry its weight, so none can be padding.
        (!generated && !cited.every(doc => supports(doc) || keyLessons.includes(doc.lesson)))) return null;
  }
  return { answer, mode, sourceIds, keyLessons };
}

const RESPONSE_LIMIT_BYTES = 16 * 1024;

/**
 * Reads at most 16 KiB and stops at the first sign of trouble.
 *
 * The cap is enforced on the bytes actually received, not just the declared
 * Content-Length, so an unbounded or chunked response cannot exhaust memory on
 * a learner's device. The body is always cancelled rather than left dangling.
 */
async function readResponse(response: Response, signal: AbortSignal): Promise<unknown> {
  const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase();
  if (response.status !== 200 || contentType !== 'application/json' ||
      Number(response.headers.get('content-length')) > RESPONSE_LIMIT_BYTES || signal.aborted) {
    void response.body?.cancel().catch(() => {});
    return null;
  }
  const reader = response.body?.getReader();
  if (!reader) return null;

  const bytes = new Uint8Array(RESPONSE_LIMIT_BYTES);
  let used = 0;
  const stop = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener('abort', stop, { once: true });
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > RESPONSE_LIMIT_BYTES - used) { stop(); return null; }
      bytes.set(value, used);
      used += value.byteLength;
    }
    return signal.aborted
      ? null
      : JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(0, used)));
  } finally {
    signal.removeEventListener('abort', stop);
    reader.releaseLock();
  }
}

export interface CoachOptions {
  endpoint?: string;
  fetcher?: typeof fetch;
  library?: readonly Article[];
  timeoutMs?: number;
  signal?: AbortSignal;
}

const DEFAULT_TIMEOUT_MS = 8000;
const LOCAL_DEV_ENDPOINT = 'http://127.0.0.1:8787/api/coach';

/**
 * Asks the coach, and always resolves.
 *
 * The request body is three enum values and nothing else: no learner input, no
 * practice password, no code, no session identifier. Credentials and referrer
 * are omitted and redirects are refused, so the endpoint cannot be used to
 * carry anything about the learner anywhere.
 *
 * Every failure path — no endpoint, bad URL, plain HTTP outside local dev,
 * timeout, abort, transport error, unverifiable payload — returns the built-in
 * tip. This function never rejects and never throws at the call site.
 */
export async function askCoach(moduleId: ModuleId, intent: Intent, options: CoachOptions = {}): Promise<CoachResponse> {
  if (!modules.includes(moduleId) || !intents.includes(intent)) {
    throw new TypeError('Use a predefined coach question.');
  }
  const fallback = builtInTip(moduleId, intent);
  if (!options.endpoint || options.signal?.aborted) return fallback;

  let url: URL;
  try { url = new URL(options.endpoint); } catch { return fallback; }

  // HTTPS everywhere, with one exception: the documented loopback Worker during
  // local development, recognised by exact origin and exact path.
  const localDev = import.meta.env?.DEV && typeof window !== 'undefined' &&
    window.location.origin === 'http://localhost:5173' && options.endpoint === LOCAL_DEV_ENDPOINT;
  if ((!localDev && url.protocol !== 'https:') || options.endpoint !== `${url.origin}/api/coach`) return fallback;

  const controller = new AbortController();
  const stop = () => controller.abort();
  const cancelled = new Promise<CoachResponse>(resolve =>
    controller.signal.addEventListener('abort', () => resolve(fallback), { once: true }));
  options.signal?.addEventListener('abort', stop, { once: true });
  const timer = setTimeout(stop, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);

  const request = async () => {
    const response = await (options.fetcher ?? fetch)(url.href, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ moduleId, helpIntent: intent, readingLevel: 'beginner' } satisfies CoachRequest),
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer',
      redirect: 'error', signal: controller.signal,
    });
    const library = options.library ? reviewedLibrary(options.library) : articles;
    return validate(await readResponse(response, controller.signal), library, moduleId, intent) ?? fallback;
  };

  try { return await Promise.race([cancelled, request()]); }
  catch { return fallback; }
  finally { clearTimeout(timer); options.signal?.removeEventListener('abort', stop); }
}
