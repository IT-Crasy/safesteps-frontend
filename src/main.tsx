import { StrictMode, useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { modules, type ModuleId } from './contracts';
import { Practice, sampleMember } from './Practice';
import { Coach } from './Coach.tsx';
import { Knowledge } from './Knowledge.tsx';
import { Icon } from './Art';
import { lessons } from './lessons';
import { freshSession, routeFor, sessionReducer, type Route, type Session } from './session';
import './style.css';

const nav = [['home','Home'], ['learn','Learn'], ['knowledge','Knowledge'], ['progress','Progress']] as const;
const pageTitles = {home:'Digital confidence starts here.', learn:'Your practice path', knowledge:'Knowledge library', progress:'Your progress', volunteer:'Volunteer toolkit'};
function isLesson(route:Route): route is ModuleId { return modules.some(id => id === route); }

const homeCards = [
  ['register', 'profile', 'Create an account', 'Practise registration'],
  ['password', 'lock', 'Safer passwords', 'Protect your accounts'],
  ['mfa', 'shield', 'Verify your identity', 'Practise MFA'],
  ['recovery', 'key', 'Recover an account', 'Regain access safely'],
  ['scams', 'alert', 'Spot online scams', 'Recognise suspicious requests'],
  ['knowledge', 'book', 'Knowledge hub', 'Explore real cybersecurity events'],
] as const;

function HomeCoach() {
  const [moduleId, selectLesson] = useState<ModuleId>('register');
  return <div className="home-coach">
    <h2><Icon name="chat"/> Your digital coach</h2>
    <p>Get simple explanations, real-world examples and helpful guidance.</p>
    <label>Choose a lesson <select value={moduleId} onChange={event => selectLesson(event.target.value as ModuleId)}>
      {modules.map(id => <option key={id} value={id}>{lessons[id].name}</option>)}
    </select></label>
    <Coach key={moduleId} moduleId={moduleId}/>
  </div>;
}

function Confidence({when,value,choose}:{when:'before'|'after';value:number|null;choose:(n:number)=>void}) {
  const title = when === 'before' ? 'How confident do you feel before practising?' : 'How confident do you feel after practising?';
  return <fieldset className="confidence"><legend>{title}</legend><p>Optional. Choose from 1 (not confident yet) to 5 (very confident).</p>
    <div className="scores">{[1,2,3,4,5].map(n => <label key={n}><input type="radio" name={when} value={n} checked={value===n} onChange={()=>choose(n)}/><span>{n}</span></label>)}</div>
  </fieldset>;
}
function LessonList({done}:{done:ModuleId[]}) {return <ol className="lesson-list">{modules.map((id,i)=><li key={id}><a href={'#'+id}>
  <span className="tile-icon"><Icon name={lessons[id].icon}/></span><div><small>Lesson {i+1}{done.includes(id) ? ' · Completed' : ''}</small><strong>{lessons[id].name}</strong><span>{lessons[id].brief}</span></div><b aria-hidden="true">→</b>
</a></li>)}</ol>;}
function Progress({s,rate}:{s:Session;rate:(n:number)=>void}) {const remaining=modules.filter(id=>!s.done.includes(id));const delta=s.before!==null && s.after!==null ? s.after-s.before : null;return <>
  <div className="panel"><h2>{s.done.length} of 5 lessons complete</h2><progress value={s.done.length} max={5} aria-label="Lessons completed"/><p>{remaining.length ? 'Come back to any lesson while this tab stays open.' : 'You have finished the full practice path. You can revisit any lesson.'}</p>
  {remaining.length>0 && <><h3>Still to practise</h3><ul>{remaining.map(id=><li key={id}><a href={'#'+id}>{lessons[id].name}</a></li>)}</ul></>}
  </div><section className="panel"><h2>Your confidence check</h2><p>Before practice: {s.before===null ? 'Not set' : `${s.before} out of 5`}. {s.before===null && <a href="#home">Set a starting rating</a>}</p><Confidence when="after" value={s.after} choose={rate}/>
  <p role="status">{delta===null ? 'Choose both ratings to see your change.' : `Confidence change: ${delta>0?'+':''}${delta} ${Math.abs(delta)===1?'point':'points'}.`}</p></section></>;}
function Volunteer(){return <><p className="lede">Help someone practise without asking for their details or taking over the controls.</p><section className="panel"><span className="eyebrow">Demonstration only</span><h2>Synthetic group snapshot</h2><p>These numbers are invented examples, not live activity. SafeSteps does not monitor learners.</p><dl className="stats"><div><dt>Example group</dt><dd>5 learners</dd></div><div><dt>Finished the path</dt><dd>3 of 5</dd></div></dl></section><section className="panel"><h2>Try these prompts</h2><ul><li>Ask which activity they would like to try.</li><li>If they pause, ask what they notice before offering a hint.</li><li>Invite them to explain one thing they would do on a real site.</li></ul><a href="#learn">Open the practice lessons →</a></section></>;}

function App(){
  const [route,setRoute]=useState(()=>routeFor(window.location.hash));
  const [s,dispatch]=useReducer(sessionReducer,undefined,freshSession);
  const [member,setMember]=useState(sampleMember);
  const [epoch,setEpoch]=useState(0); const [confirm,setConfirm]=useState(false);
  const main=useRef<HTMLElement>(null); const resetButton=useRef<HTMLButtonElement>(null); const cancelButton=useRef<HTMLButtonElement>(null);
  const title=isLesson(route)?lessons[route].name:pageTitles[route];
  const reset=useCallback(()=>{dispatch({type:'reset'});setMember(sampleMember); setConfirm(false);setEpoch(n=>n+1);window.location.replace('#home');setRoute('home');},[]);
  useEffect(()=>{const change=()=>{setRoute(routeFor(location.hash));setConfirm(false);};const restore=(e:PageTransitionEvent)=>{if(e.persisted) reset();};
    window.addEventListener('hashchange',change);window.addEventListener('pageshow',restore);return ()=>{window.removeEventListener('hashchange',change);window.removeEventListener('pageshow',restore);};},[reset]);
  useLayoutEffect(()=>{document.title=`${title} | SafeSteps`;main.current?.focus({preventScroll:true}); window.scrollTo(0,0);},[route,title,epoch]);
  useLayoutEffect(()=>{ document.documentElement.classList.toggle('large-text', s.large); },[s.large]);
  useEffect(()=>{if(confirm)cancelButton.current?.focus();},[confirm]);
  const complete=useCallback((id:ModuleId)=>dispatch({type:'complete',id}),[]);
  return <><a className="skip" href="#main" onClick={e=>{e.preventDefault();main.current?.focus();}}>Skip to main content</a>
    <header><div className="wrap mast"><a href="#home" className="brand"><span className="brand-icon"><Icon name="shield"/></span>SafeSteps AI</a></div>
    <nav aria-label="Main navigation"><div className="wrap nav-links">{nav.map(([id,label])=><a key={id} href={'#'+id} aria-current={(route===id || (isLesson(route)&&id==='learn'))?'page':undefined}>{label}</a>)}</div></nav></header>
    <div className="notice"><div className="wrap"><span>Practice only — never use your real personal details.</span></div></div>
    <main id="main" className="wrap" tabIndex={-1} ref={main} key={`${route}-${epoch}`}>
    {route==='home'? <><div className="home-intro"><h1>{title}</h1><p>Learn safely. Live confidently.</p><a className="primary" href="#learn">Start learning</a></div>
      <div className="home-cards">{homeCards.map(([id,icon,name,description]) =>
        <a href={'#'+id} key={id}><Icon name={icon}/><strong>{name}</strong><span>{description}</span></a>
      )}</div>
      <HomeCoach/>
      <section className="panel"><span className="eyebrow">Before you begin</span><Confidence when="before" value={s.before} choose={value=>dispatch({type:'before',value})}/></section><p>No real sign-up. No email or text messages. Progress lasts only until you reset or refresh this page.</p></> : <>
      <span className="eyebrow">{isLesson(route)?`Practice path · Lesson ${modules.indexOf(route)+1} of 5`:'SafeSteps workbook'}</span><h1>{title}</h1>
      {route==='learn' && <><p className="lede">Join Willow Library, reserve a book, and follow your reservation through to pickup. Start with registration to use your own fictional identity throughout. Opening a later chapter first gives you a sample reservation.</p><LessonList done={s.done}/></>}
      {isLesson(route) && <><p className="lede">{lessons[route].brief}</p><div className="exercise panel"><Practice member={member} updateMember={setMember} moduleId={route} onComplete={complete}/></div><div className="panel"><Coach moduleId={route}/></div><a href="#learn">← All lessons</a></>}
      {route==='knowledge' && <Knowledge/>}{route==='progress' && <Progress s={s} rate={value=>dispatch({type:'after',value})}/>}{route==='volunteer' && <Volunteer/>}</>}
    </main><footer><div className="wrap"><button className="text-size" onClick={()=>dispatch({type:'text',value:!s.large})} aria-pressed={s.large}><b aria-hidden="true">Aa</b> Larger text</button> <a href="#volunteer">For tutors</a><h2>Private practice</h2><p>Choices and progress stay in this tab. If connected, the coach sends only the lesson, question type and reading level. It never sends practice passwords or codes.</p>
      {confirm?<div className="reset-confirm"><p>Clear this session’s progress, confidence ratings and text setting?</p><button ref={cancelButton} onClick={()=>{setConfirm(false);requestAnimationFrame(()=>resetButton.current?.focus());}}>Keep practising</button> <button onClick={reset}>Yes, reset session</button></div>:<button ref={resetButton} onClick={()=>setConfirm(true)}>Reset session</button>}</div></footer></>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
