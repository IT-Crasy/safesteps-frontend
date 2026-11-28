import { intents, modules, type CoachRequest, type CoachResponse, type ModuleId } from './contracts.ts';
import { articles, reviewedLibrary, SourceLink, type Article } from './Knowledge.tsx';
import { useEffect, useRef, useState } from 'react';

export type Intent = CoachRequest['helpIntent'];
export const questions: Record<Intent, string> = {
  explain: 'What does this mean?', why_important: 'Why does it matter?',
  real_world_example: 'Can you give me an example?', next_step: 'What could I try next?',
};
const tips: Record<ModuleId, Record<Intent, string>> = {
  register: {
    explain: 'Signing up creates an account. Use only the made-up details supplied in this activity.',
    why_important: 'Checking which details a form really needs helps you protect your privacy.',
    real_world_example: 'Fictional example: Alex pauses at a sign-up form to check which boxes are required.',
    next_step: 'Look for the required fields and compare them with the fictional profile.',
  },
  password: {
    explain: 'A password helps keep other people out of an account. Never enter a real one here.',
    why_important: 'If you reuse a password, losing it can put more than one account at risk.',
    real_world_example: 'Fictional example: Alex wants a new account to have a different password from every other account.',
    next_step: 'Compare the length and uniqueness of the practice choices. Do not reuse an example.',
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
    next_step: 'Read the current recovery instruction. Keep all details inside the practice activity.',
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
const noGuidance = 'No reviewed guidance is available for this lesson yet. You can still practise the activity.';

// Mirror the Worker's deterministic offline formatting. A valid source ID alone
// does not make arbitrary text trustworthy, even in an "offline" envelope.
function offlineAnswer(doc: Article, intent: Intent): string {
  const { summary, lesson, title, consequences: [first] } = doc;
  const answers: Record<Intent,string> = {
    explain: summary, next_step: `One step to consider: ${lesson}`,
    why_important: `${summary} ${first}`,
    real_world_example: doc.type === 'incident' ? `Documented incident: ${title}. ${summary} ${first}`
      : `No reviewed incident is available for this lesson. ${summary}`,
  };
  return (doc.type === 'scenario' ? 'Fictional practice: ' : '') + answers[intent];
}
function validate(value: unknown, library: readonly Article[], moduleId: ModuleId, intent: Intent): CoachResponse | null {
  if (!value || typeof value !== 'object' || Array.isArray(value) || Object.keys(value).length !== 4) return null;
  const { answer, mode, sourceIds, keyLessons } = value as Record<string,unknown>;
  if ((mode !== 'offline' && mode !== 'ai') || typeof answer !== 'string' || !answer.trim() || answer.length > 1200 ||
      !Array.isArray(keyLessons) || keyLessons.length > 3 || !keyLessons.every(s => typeof s === 'string' && !!s.trim() && s.length <= 250) ||
      !Array.isArray(sourceIds) || sourceIds.length > 3 || new Set(sourceIds).size !== sourceIds.length) return null;
  const preferred = intent === 'real_world_example' ? 'incident' : 'guidance';
  const rank = (a: Article) => (a.type === preferred ? 4 : a.type === 'scenario' ? 0 : 2) + Number(a.tags.includes(intent));
  const docs = library.filter(d => d.modules.includes(moduleId)).sort((a,b) => rank(b)-rank(a) || a.id.localeCompare(b.id)).slice(0,3);
  const cited = docs.filter(d => sourceIds.includes(d.id));
  if (cited.length !== sourceIds.length) return null;
  if (mode === 'offline') {
    const [doc] = docs;
    if (doc ? cited.length !== 1 || cited[0] !== doc || answer !== offlineAnswer(doc,intent) || keyLessons.length !== 1 || keyLessons[0] !== doc.lesson
      : answer !== noGuidance || keyLessons.length !== 0 || sourceIds.length !== 0) return null;
  } else {
    const example = intent === 'real_world_example';
    const supports = (d: Article) => example ? answer === `Documented incident: ${d.summary}` : [d.summary,d.lesson,...d.consequences].includes(answer);
    if (!cited.length || cited.some(d => d.type === 'scenario' || (example && d.type !== 'incident') || d.consequences.length > 3 || d.consequences.some(s => s.length > 1200)) ||
        !cited.some(supports) || !keyLessons.every(s => cited.some(d => d.lesson === s)) ||
        !cited.every(d => supports(d) || keyLessons.includes(d.lesson))) return null;
  }
  return { answer, mode, sourceIds, keyLessons };
}

const limit = 16 * 1024;
async function readResponse(res: Response, signal: AbortSignal): Promise<unknown> {
  if (res.status !== 200 || res.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json' ||
      Number(res.headers.get('content-length')) > limit || signal.aborted) {
    void res.body?.cancel().catch(() => {}); return null;
  }
  const reader = res.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(limit);
  let used = 0;
  const stop = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener('abort',stop,{once:true});
  try {
    while (!signal.aborted) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > limit - used) { stop(); return null; }
      bytes.set(value,used); used += value.byteLength;
    }
    return signal.aborted ? null : JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,used)));
  } finally { signal.removeEventListener('abort', stop); reader.releaseLock(); }
}
interface Options {
  endpoint?: string; fetcher?: typeof fetch; library?: readonly Article[]; timeoutMs?: number; signal?: AbortSignal;
}
export async function askCoach(moduleId: ModuleId, intent: Intent, options: Options = {}): Promise<CoachResponse> {
  if (!modules.includes(moduleId) || !intents.includes(intent)) throw new TypeError('Use a predefined coach question.');
  const fallback = builtInTip(moduleId,intent);
  if (!options.endpoint || options.signal?.aborted) return fallback;
  let url: URL;
  try { url = new URL(options.endpoint); } catch { return fallback; }
  const localDev = import.meta.env?.DEV && typeof window !== 'undefined' && window.location.origin === 'http://localhost:5173' && options.endpoint === 'http://127.0.0.1:8787/api/coach';
  if ((!localDev && url.protocol !== 'https:') || options.endpoint !== `${url.origin}/api/coach`) return fallback;
  const controller = new AbortController();
  const stop = () => controller.abort();
  const cancelled = new Promise<CoachResponse>(resolve => controller.signal.addEventListener('abort', () => resolve(fallback), {once:true}));
  options.signal?.addEventListener('abort', stop, {once:true});
  const timer = setTimeout(stop, options.timeoutMs ?? 8000);
  const request = async () => {
    const res = await (options.fetcher ?? fetch)(url.href, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({moduleId, helpIntent:intent, readingLevel:'beginner'} satisfies CoachRequest),
      cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect:'error', signal:controller.signal,
    });
    const library = options.library ? reviewedLibrary(options.library) : articles;
    return validate(await readResponse(res, controller.signal), library, moduleId, intent) ?? fallback;
  };
  try { return await Promise.race([cancelled, request()]); }
  catch { return fallback; }
  finally { clearTimeout(timer); options.signal?.removeEventListener('abort', stop); }
}

type View = {state:'ready'} | {state:'loading';intent:Intent} | {state:'answered';intent:Intent;reply:CoachResponse};
function LessonCoach({moduleId}: {moduleId:ModuleId}) {
  const [view,setView] = useState<View>({state:'ready'});
  const active = useRef<AbortController | null>(null);
  useEffect(() => () => { active.current?.abort(); }, []);
  async function choose(intent:Intent) {
    active.current?.abort();
    const current = new AbortController();
    active.current = current;
    setView({state:'loading',intent});
    const reply = await askCoach(moduleId,intent,{endpoint:import.meta.env.VITE_COACH_URL,signal:current.signal});
    if (!current.signal.aborted) setView({state:'answered',intent,reply});
  }
  return <section aria-label="Practice coach"><h2>Practice coach</h2>
    <p>Choose a question for a hint. You do not need to type or share any details.</p>
    <div className="actions">{intents.map(intent => <button key={intent} type="button" onClick={() => void choose(intent)}>{questions[intent]}</button>)}</div>
    <div role="status" aria-atomic="true">
      {view.state === 'loading' && <p>Getting a hint…</p>}
      {view.state === 'answered' && <><h3>{questions[view.intent]}</h3>
        <p><strong>{view.reply.mode === 'ai' ? 'AI-selected guidance' : 'Offline guidance'}</strong></p>
        <p>{view.reply.answer}</p>
        {view.reply.answer === noGuidance && <p>{builtInTip(moduleId,view.intent).answer}</p>}
        {view.reply.keyLessons.length > 0 && <ul>{view.reply.keyLessons.map((lesson,i) => <li key={i}>{lesson}</li>)}</ul>}
        {view.reply.sourceIds.length > 0 && <><h4>Sources</h4><ul>{articles.filter(a => view.reply.sourceIds.includes(a.id)).map(a => <li key={a.id}><SourceLink article={a}/></li>)}</ul></>}
      </>}
    </div>
  </section>;
}
export function Coach({moduleId}: {moduleId:ModuleId}) {
  return <LessonCoach key={moduleId} moduleId={moduleId}/>;
}
