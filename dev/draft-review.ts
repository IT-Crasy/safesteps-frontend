// Local Vite middleware only. Never import this module from the learner app.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

type Draft = { id:string; title:string; type:string; summary:string; consequences:string[]; lesson:string; modules:string[]; status:string; reviewedAt:string|null; organisation:string; url:string };
const esc = (s:string) => s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const hosts = ['consumer.ftc.gov','www.ftc.gov','www.ncsc.gov.uk','ico.org.uk','www.nao.org.uk'];
function source(d:Draft){
  try {const u=new URL(d.url); if(u.protocol==='https:' && !u.username && !u.password && !u.port && hosts.includes(u.hostname)) return `<a href="${esc(u.href)}" target="_blank" rel="noreferrer">${esc(d.organisation)}: check source (new tab)</a>`;} catch { /* Invalid source is never linked. */ }
  return 'Source link needs review.';
}
export function renderDrafts(records:Draft[]){
  const drafts=records.filter(d=>d.status==='draft' && d.reviewedAt===null);
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SafeSteps draft articles</title><style>body{max-width:48rem;margin:auto;padding:1.2rem;font:1.1rem/1.55 system-ui;color:#153e36}article{border-top:1px solid #bdd4ca;margin-top:2rem}a{color:#115e59}</style><main><a href="/#knowledge">Back to the learner library</a><h1>Draft knowledge articles (${drafts.length})</h1><p><strong>Not approved for learners.</strong> This local review copy is not used by the coach. Compare each article with its source before signing off.</p><nav aria-label="Article index"><ol>${drafts.map(d=>`<li><a href="#${esc(d.id)}">${esc(d.title)}</a></li>`).join('')}</ol></nav>${drafts.map(d=>`<article id="${esc(d.id)}"><h2>${esc(d.title)}</h2><p>${esc(d.id)} · ${esc(d.type)} · Lessons: ${esc(d.modules.join(', '))}</p><p>${esc(d.summary)}</p><h3>Consequences</h3><ul>${d.consequences.map(c=>`<li>${esc(c)}</li>`).join('')}</ul><h3>What you can do</h3><p>${esc(d.lesson)}</p><p>${source(d)}</p></article>`).join('')}</main></html>`;
}
export function draftReview():Plugin{return {name:'local-draft-review', apply:'serve', configureServer(server){
  const file=resolve(server.config.root,'../safesteps-backend/content/candidates.json');
  server.middlewares.use(async(req,res,next)=>{
    if(req.url?.split('?')[0]!=='/__review/knowledge')return next();
    res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
    if(req.method!=='GET'||!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress??'')||! /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host??'')){res.statusCode=403;return res.end('Local review only.');}
    try{const page=renderDrafts(JSON.parse(await readFile(file,'utf8')));res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");res.end(page);}
    catch {res.statusCode=503;res.end('Local draft catalog unavailable. Check the sibling backend checkout.');}
  });
}};}
