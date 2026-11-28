import { test } from 'node:test';
import { existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { modules, intents, type CoachResponse } from '../src/contracts.ts';
import { askCoach, builtInTip } from '../src/Coach.tsx';

import { articles } from '../src/knowledge/library.ts';
import { lessonCard, lessonFallback } from '../src/coachLessons.ts';
import { reviewedLibrary, type Article } from '../src/Knowledge.tsx';

const endpoint = 'https://coach.example.invalid/api/coach';
for (const moduleId of modules) {
  for (const helpIntent of intents) {
    test(`${moduleId}/${helpIntent}: useful uncited local tip without an endpoint`, async () => {
      let calls = 0;
      const tip = await askCoach(moduleId, helpIntent, { endpoint: '', fetcher: async () => { calls++; return new Response(); } });
      assert.equal(calls, 0);
      assert.deepEqual(tip, builtInTip(moduleId, helpIntent));
      assert.equal(tip.mode, 'offline');
      assert.deepEqual(tip.sourceIds, []);
      assert.ok(tip.answer.length > 25);
      if (helpIntent === 'real_world_example') assert.match(tip.answer, /Fictional/);
    });
  }
}

// Synthetic records are injected in tests only; never ship as reviewed content.
const article: Article = { id: 'KB-901', type: 'guidance', title: 'Practice guidance', summary: 'Pause and check the sign-in request.', lesson: 'Use only a fictional profile here.', consequences: ['This gives you time to check.'], modules: ['mfa'], tags: ['explain'], organisation: 'NCSC', url: 'https://www.ncsc.gov.uk/', status: 'reviewed', reviewedAt: '2020-01-01' };
const ai: CoachResponse = { mode: 'ai', answer: article.summary, sourceIds: [article.id], keyLessons: [] };
function reply(value: unknown, helpIntent: typeof intents[number] = 'explain', docs: Article[] = [article]) {
  return askCoach('mfa', helpIntent, { endpoint, library: docs, fetcher: async () => Response.json(value) });
}
test('only reviewed records with valid publisher URLs and unambiguous IDs reach the hub', () => {
  const invalid = [{status:'pending'}, {reviewedAt:'2020-02-31'}, {url:'https://www.ncsc.gov.uk.example.invalid/'}, {url:'https://learner@www.ncsc.gov.uk/'}, {organisation:'FTC'}, {url:'javascript:void(0)'}, {modules:['other']}, {consequences:[]}];
  assert.deepEqual(reviewedLibrary([article]), [article]);
  for (const changes of invalid) assert.deepEqual(reviewedLibrary([{...article,...changes}]), []);
  assert.deepEqual(reviewedLibrary([article, article]), []);
});
test('public wire request contains only enums, no credentials or referrer', async () => {
  let request: Request | undefined;
  const result = await askCoach('mfa', 'explain', { endpoint, library:[article], fetcher: async (url, init) => {
    request = new Request(url, init);
    return Response.json(ai);
  }});
  assert.ok(request);
  assert.equal(request.url, endpoint);
  assert.equal(request.method, 'POST');
  assert.deepEqual([...request.headers], [['content-type','application/json']]);
  assert.deepEqual(await request.json(), {moduleId:'mfa', helpIntent:'explain', readingLevel:'beginner'});
  assert.equal(request.credentials, 'omit'); assert.equal(request.redirect, 'error');
  assert.equal(request.referrerPolicy, 'no-referrer'); assert.equal(request.cache, 'no-store');
  assert.deepEqual(result, ai);
});
test('display a generated explanation with its reviewed lesson and citation', async () => {
  const generated = {...ai, answer:'A second check helps protect a practice account.', keyLessons:[article.lesson]};
  assert.deepEqual(await reply(generated), generated);
});

test('reject invented, uncited, unrelated or extra content in either mode', async () => {
  for (const value of [null, {...ai,extra:1}, {...ai,answer:'Send me your details'}, {...ai,mode:'offline',answer:'Send me your details'}, {...ai,keyLessons:['An invented lesson']}, {...ai,sourceIds:['KB-999']}, {...ai,sourceIds:[article.id,article.id]}, {...ai,sourceIds:[]}, {...ai,mode:'online'}]) {
    assert.deepEqual(await reply(value), builtInTip('mfa','explain'));
  }
  assert.deepEqual(await reply(ai, 'explain', [{...article,modules:['register']}]), builtInTip('mfa','explain'));
  assert.deepEqual(await reply(ai, 'real_world_example'), builtInTip('mfa','real_world_example'));
});
test('do not send to invalid endpoints or follow redirects', async () => {
  let calls = 0;
  for (const bad of ['http://example.invalid/api/coach',endpoint+'?x',endpoint+'#x',endpoint+'/other','https://u@host.invalid/api/coach']) {
    assert.deepEqual(await askCoach('mfa','explain',{endpoint:bad, fetcher:async()=>{calls++;return Response.json(ai);}}), builtInTip('mfa','explain'));
  }
  assert.equal(calls,0);
});
test('bad status, malformed, oversized, non-JSON and failed requests use tips', async () => {
  const fake = builtInTip('mfa','explain');
  for (const response of [new Response(null,{status:503}), new Response(JSON.stringify(ai)), new Response('{',{headers:{'content-type':'application/json'}}), new Response(' '.repeat(17000)+JSON.stringify(ai),{headers:{'content-type':'application/json'}})]) {
    assert.deepEqual(await askCoach('mfa','explain',{endpoint,library:[article],fetcher:async()=>response}),fake);
  }
  assert.deepEqual(await askCoach('mfa','explain',{endpoint,fetcher:async()=>{throw new Error('offline');}}),fake);
});
test('deadline aborts a stalled transport and returns a tip', async () => {
  let signal: AbortSignal | null | undefined;
  const tip = await askCoach('mfa','next_step',{endpoint,timeoutMs:15,fetcher:(_url,init)=>{signal=init?.signal;return new Promise(()=>{});}});
  assert.equal(signal?.aborted,true); assert.deepEqual(tip,builtInTip('mfa','next_step'));
});

test('guidance can ground a fictional practice example only with the fictional label', async () => {
  const text = 'A learner pauses to check an unexpected sign-in request.';
  const value = { ...ai, keyLessons: [article.lesson], answer: `Fictional practice: ${text}` };
  assert.deepEqual(await reply(value, 'real_world_example'), value);
  for (const answer of [text, `Documented incident: ${article.summary}`, 'Fictional practice: ']) {
    assert.deepEqual(await reply({ ...value, answer }, 'real_world_example'), builtInTip('mfa','real_world_example'));
  }
});

test('accept the framed incident summary and lesson from a second cited incident', async () => {
  const incident: Article = {...article,type:'incident'};
  const second = {...incident,id:'KB-902',lesson:'Report the unexpected message.'};
  const value = {mode:'ai',answer:`Documented incident: ${incident.summary}`,keyLessons:[second.lesson],sourceIds:[incident.id,second.id]};
  assert.deepEqual(await reply(value,'real_world_example',[incident,second]),value);
  assert.deepEqual(await reply({...value,answer:incident.summary},'real_world_example',[incident,second]),builtInTip('mfa','real_world_example'));
});
test('accept only the exact offline template, including its source and lesson', async () => {
  const value = {mode:'offline',answer:`One step to consider: ${article.lesson}`,keyLessons:[article.lesson],sourceIds:[article.id]};
  assert.deepEqual(await reply(value,'next_step'),value);
  assert.deepEqual(await reply({...value,answer:article.summary},'next_step'),builtInTip('mfa','next_step'));
  assert.deepEqual(await reply({...value,keyLessons:[]},'next_step'),builtInTip('mfa','next_step'));
});
test('an in-module citation outside the retrieved three cannot ground an answer', async () => {
  const docs = [article,...['KB-902','KB-903','KB-904'].map(id => ({...article,id}))];
  assert.deepEqual(await reply({...ai,sourceIds:['KB-904']},'explain',docs), builtInTip('mfa','explain'));
});
test('unmount cancellation releases a stalled response body', async () => {
  const controller = new AbortController();
  let cancelled = false;
  let started!: () => void;
  const reading = new Promise<void>(resolve => {started = resolve;});
  const response = new Response(new ReadableStream({pull:started,cancel:() => { cancelled = true; }}),{headers:{'content-type':'application/json'}});
  const result = askCoach('mfa','explain',{endpoint,signal:controller.signal,fetcher:async () => response});
  await reading; controller.abort();
  assert.deepEqual(await result,builtInTip('mfa','explain')); assert.equal(cancelled,true);
});

// When checked out side by side, exercise the real Worker, not an imitation
// of its endpoint. Only its platform bindings/provider are replaced. A
// frontend-only checkout retains all the standalone boundary tests above.
const pinnedWorker = new URL('../.backend-export/src/index.ts', import.meta.url);
const workerUrl = existsSync(pinnedWorker) ? pinnedWorker : new URL('../../safesteps-backend/src/index.ts', import.meta.url);
test('actual Worker round trips: empty, guidance, incident, scenario and AI output', {
  skip: existsSync(workerUrl) ? false : 'sibling safesteps-backend checkout not present',
}, async () => {
  const {createHandler} = await import(workerUrl.href);
  const origin = 'https://practice.example.invalid';
  const allow = {limit:async () => ({success:true})};
  const env = { ALLOWED_ORIGIN:origin, ENABLE_AI:'true', OPENAI_API_KEY:'mock-only', LIMIT:allow, BUDGET:allow,
    GLOBAL_DAILY_LIMIT:'1', GLOBAL_QUOTA:{ getByName:() => ({fetch:async () => new Response(null,{status:204})}) } };
  for (const moduleId of modules) for (const intent of intents) {
    for (const kind of ['empty','guidance','incident','scenario'] as const) {
      const docs: Article[] = kind === 'empty' ? [] : [{ ...article, type:kind, modules:[moduleId] }];
      for (const enableAI of [false,true]) {
        const handle = createHandler(docs);
        let output: CoachResponse | undefined;
        let calls = 0;
        const reply = await askCoach(moduleId,intent,{endpoint,library:docs,fetcher:async (url, init) => {
          const request = new Request(url, init);
          request.headers.set('Origin',origin); // set automatically by browsers
          const res: Response = await handle(request, {...env,ENABLE_AI:String(enableAI)}, async () => {
            calls++;
            return Response.json({choices:[{finish_reason:'stop',message:{role:'assistant',content:JSON.stringify({answer:article.summary,evidence:article.summary,sourceId:article.id})}}]});
          });
          output = await res.clone().json(); return res;
        }});
        const label = `${moduleId}/${intent}/${kind}/${enableAI}`;
        const usesAI = enableAI && (kind === 'incident' || kind === 'guidance');
        assert.equal(calls, Number(usesAI), label);
        assert.equal(output?.mode, usesAI ? 'ai' : 'offline', label);
        assert.deepEqual(reply, output, label);
      }
    }
  }
});

test('all twenty lesson fallbacks display with their specific passage and practice note', async () => {
  for (const moduleId of modules) for (const intent of intents) {
    const docs = articles.filter(doc => doc.modules.includes(moduleId));
    const card = lessonCard(moduleId, intent, docs)!;
    const source = docs.find(doc => doc.id === card.id)!;
    const offline = lessonFallback(card, intent, source.type);
    const render = (payload: CoachResponse) => askCoach(moduleId, intent, {
      endpoint, fetcher: async () => Response.json(payload),
    });
    assert.deepEqual(await render(offline), offline);
  }
});

test('a generated practice hint needs support from the cited question passage', async () => {
  const hint = {
    mode: 'ai' as const, answer: 'The current code in the practice inbox is for your sign-in.',
    keyLessons: [], sourceIds: ['KB-004'],
  };
  const render = (answer: string) => askCoach('mfa', 'next_step', {
    endpoint, fetcher: async () => Response.json({ ...hint, answer }),
  });
  assert.deepEqual(await render(hint.answer), hint);
  for (const text of ['Look at the bookshelf.', 'Send me your sign-in code.']) {
    assert.deepEqual(await render(text), builtInTip('mfa', 'next_step'));
  }
});
