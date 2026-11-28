import { useEffect, useRef, useState, type ReactNode } from 'react';
import { modules, type ModuleId } from './contracts';
import { MfaMedia } from './MfaMedia';
import { nextPracticeCode } from './practiceCode';
import { scenarios } from './scenarios';

type Finish = () => void;
const names = { register:'Registration', password:'Passwords', mfa:'Two-step verification', recovery:'Account recovery', scams:'Scam practice' };

// Remount the heading on each new step, not when the learner changes a field.
// The shell handles initial focus when arriving at a lesson.
function Step({title, initial = false, children}: {title:string; initial?:boolean; children:ReactNode}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (!initial) heading.current?.focus(); }, [title, initial]);
  return <section><h2 tabIndex={-1} ref={heading}>{title}</h2>{children}</section>;
}
function Intro({children, begin}: {children:ReactNode; begin:Finish}) {
  return <Step title="Before you start" initial><p>{children}</p><button onClick={begin}>Start practice</button></Step>;
}
function Done({id, title, children}: {id:ModuleId; title:string; children:ReactNode}) {
  const next = modules[modules.indexOf(id)+1];
  return <Step title={title}><p>{children}</p><a href={'#'+(next ?? 'progress')}>{next ? `Next: ${names[next]}` : 'See my progress'}</a></Step>;
}
function Choices({label, values, value, select, invalid=false, describedBy}: {
  label:string; values:readonly string[]; value:string; select:(value:string)=>void; invalid?:boolean; describedBy?:string;
}) {
  return <p><label>{label}<br/><select value={value} onChange={e => select(e.target.value)} aria-invalid={invalid || undefined} aria-describedby={describedBy}>
    <option value="">Choose an option</option>{values.map(v=><option key={v}>{v}</option>)}
  </select></label></p>;
}
const profile = {name:'Alex Example', email:'alex@example.com'};
function Registration({complete}: {complete:Finish}) {
  const [step, setStep] = useState('intro');
  const [name, setName] = useState(''), [email, setEmail] = useState('');
  const [error, setError] = useState('');
  if (step==='intro') return <Intro begin={()=>setStep('form')}>Practise opening a pretend account. Use the supplied profile, never your own details.</Intro>;
  if (step==='done') return <Done id="register" title="Practice account created">You matched both fields to Alex’s profile. No account was opened and no email was sent.</Done>;
  function check() {
    if (!name && !email) setError('Choose a name and an email from the lists.');
    else if (name !== profile.name) setError('Check the name against the fictional profile and try again.');
    else if (email !== profile.email) setError('Check the email against the fictional profile and try again.');
    else { setStep('done'); complete(); }
  }
  return <Step title="Use the fictional profile"><p>Practice name: <strong>{profile.name}</strong><br/>Practice email: <strong>{profile.email}</strong></p>
    <Choices label="Practice name" values={['Robin Example', profile.name]} value={name} select={v=>{setName(v);setError('');}} invalid={!!error && name!==profile.name} describedBy={error?'registration-error':undefined}/>
    <Choices label="Practice email" values={[profile.email, 'robin@example.com']} value={email} select={v=>{setEmail(v);setError('');}} invalid={!!error && email!==profile.email} describedBy={error?'registration-error':undefined}/>
    <button onClick={check}>Create practice account</button>{error && <p role="alert" id="registration-error">{error}</p>}
  </Step>;
}
const passwordExamples:Record<string,string> = {
  'A short number':'123456', 'A password already used elsewhere':'Lantern-Pond-Moon-11', 'New, unrelated words':'Piano-Cloud-Pebble-48',
};
function Password({complete}: {complete:Finish}) {
  const [step,setStep]=useState('intro'), [choice,setChoice]=useState(''), [error,setError]=useState(''), [shown,setShown]=useState(false);
  if(step==='intro') return <Intro begin={()=>setStep('choose')}>Compare three made-up passwords. Never use a practice example for a real account.</Intro>;
  if(step==='done') return <Done id="password" title="Password practice complete">Long, unrelated words are harder to guess. Use a different password for each account. Do not reuse this public example.</Done>;
  function check() {
    if (!choice) setError('Choose one of the fictional examples first.');
    else if(choice==='A short number') setError('A short number is easy to guess. Try a longer example.');
    else if(choice==='A password already used elsewhere') setError('Even a long password is unsafe if reused. Try an example unique to this account.');
    else { setStep('done'); complete(); }
  }
  return <Step title="Which example is safest for a new account?"><Choices label="Password example" values={Object.keys(passwordExamples)} value={choice} select={v=>{setChoice(v);setShown(false);setError('');}}/>
    {choice && <><p>Practice password: <strong>{shown? passwordExamples[choice] : 'Hidden'}</strong></p><button aria-pressed={shown} onClick={()=>setShown(!shown)}>{shown?'Hide':'Show'} example</button></>}
    <button onClick={check}>Check password choice</button>{error && <p role="alert">{error}</p>}
  </Step>;
}
function Mfa({complete}: {complete:Finish}) {
  const [step,setStep]=useState<'introduction'|'practice'|'incorrect'|'correct'|'done'>('introduction');
  const [code,setCode]=useState('482613'), [issued,setIssued]=useState(1), [entry,setEntry]=useState('');
  const [open,setOpen]=useState(false), [notice,setNotice]=useState('');
  if(step==='done') return <Done id="mfa" title="Two-step verification complete">You used the current code as a second check. Never share a sign-in code with someone who asks for it.</Done>;
  if(step!=='practice') return <Step initial={step==='introduction'} title={{introduction:'Why use a second check?',incorrect:'The codes did not match',correct:'Code accepted'}[step]}>
    <MfaMedia key={step} stage={step} onContinue={()=>{ setStep(step==='correct'?'done':'practice'); setEntry(''); setNotice(''); }}/></Step>;
  function verify() {
    if(entry.length!==6) { setNotice('Enter all six digits, then check your code.'); return; }
    if(entry===code) { setStep('correct'); complete(); } else setStep('incorrect');
  }
  function regenerate() {
    setCode(nextPracticeCode(code));setIssued(issued+1);setEntry('');setOpen(true);setNotice('A new practice code is ready. The old one no longer works.');
  }
  return <Step title="Check your practice inbox"><p>No message leaves this page. Open the inbox and copy its six digits using the keypad.</p>
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close':'Open'} practice inbox</button>
    {open && <aside aria-label="Practice inbox"><p>Current practice code: <strong>{code}</strong></p></aside>}
    <button disabled={issued>=1_000_000} onClick={regenerate}>Get a new code</button>
    <p aria-live="polite">Digits entered: <strong>{entry || 'None'}</strong></p>
    <fieldset><legend>Practice keypad</legend>{Array.from('1234567890',d=><button key={d} disabled={entry.length===6} onClick={()=>{setEntry(s=>s.length<6?s+d:s);setNotice('');}}>{d}</button>)}</fieldset>
    <button disabled={!entry} onClick={()=>{setEntry(entry.slice(0,-1));setNotice('');}}>Delete last digit</button> <button onClick={verify}>Check code</button>
    <p role="status">{notice}</p>
  </Step>;
}
const newPasswords=['Apricot-Wheel-River-45','Cedar-Lamp-Spoon-82'];
function Recovery({complete}: {complete:Finish}) {
  const [step,setStep]=useState('intro'), [password,setPassword]=useState(''), [attempt,setAttempt]=useState(''), [error,setError]=useState('');
  if(step==='intro') return <Intro begin={()=>setStep('forgot')}>Help Alex get back into a pretend account. In real life, start at the official app or website, not a link in an unexpected message.</Intro>;
  if(step==='forgot') return <Step title="Alex cannot sign in"><p>Alex has forgotten the password. Start recovery on the pretend site.</p><button onClick={()=>setStep('sent')}>Forgot password</button></Step>;
  if(step==='sent') return <Step title="Practice reset message ready"><p>A fictional reset message is waiting for {profile.email}. No real email was sent.</p><button onClick={()=>setStep('message')}>Open reset message</button></Step>;
  if(step==='message') return <Step title="Alex’s practice inbox"><p>You requested this reset just now. If you did not ask for a real reset, do not follow the message.</p><button onClick={()=>setStep('new')}>Reset practice password</button></Step>;
  if(step==='new') return <Step title="Set a new practice password"><p>Remember the example you choose. You will use it at the next step. Never use it on a real site.</p>
    <Choices label="New practice password" values={newPasswords} value={password} select={v=>{setPassword(v);setError('');}}/>
    <button onClick={()=>{if(!password) setError('Choose a practice password first.');else {setStep('signin');setError('');}}}>Save practice password</button>{error && <p role="alert">{error}</p>}</Step>;
  if(step==='signin') return <Step title="Sign back in as Alex"><p>Select the same practice password you just saved for {profile.email}.</p>
    <Choices label="Sign-in password" values={[...newPasswords].reverse()} value={attempt} select={v=>{setAttempt(v);setError('');}}/>
    <button onClick={()=>{if(attempt!==password) setError('That does not match the saved practice password. Try signing in again.');else {setStep('done');complete();}}}>Sign in to practice account</button>{error && <p role="alert">{error}</p>}</Step>;
  return <Done id="recovery" title="Practice sign-in complete">You recovered Alex’s pretend account and signed in with the new password. No real password was changed.</Done>;
}
function Scams({complete}: {complete:Finish}) {
  const [step,setStep]=useState('intro'), [index,setIndex]=useState(0), [choice,setChoice]=useState(''), [error,setError]=useState('');
  const item=scenarios[index];
  if(step==='intro') return <Intro begin={()=>setStep('question')}>Practise responding to three fictional messages. None contains a working link or phone number.</Intro>;
  if(step==='done') return <Done id="scams" title="Scam practice complete">You checked three suspicious requests without giving away information, money or access.</Done>;
  if(step==='right') return <Step title="Safe choice"><p>{item.why}</p><button onClick={()=>{setChoice('');if(index===scenarios.length-1) setStep('done');else {setIndex(index+1);setStep('question');}}}>{index===scenarios.length-1?'Finish scam practice':'Next scenario'}</button></Step>;
  return <Step title={`Scenario ${index+1} of ${scenarios.length}: ${item.title}`}><p>{item.message}</p><fieldset><legend>What would you do?</legend>{item.choices.map(v=><p key={v}><label><input type="radio" name="response" checked={v===choice} onChange={()=>{setChoice(v);setError('');}}/> {v}</label></p>)}</fieldset>
    <button onClick={()=>{if(!choice) setError('Choose a response first.');else if(choice!==item.safe) setError(item.hint);else {setStep('right');if(index===scenarios.length-1) complete();}}}>Check response</button>{error && <p role="alert">{error}</p>}</Step>;
}
const lessons = {register:Registration, password:Password, mfa:Mfa, recovery:Recovery, scams:Scams};
export function Practice({moduleId,onComplete}:{moduleId:ModuleId;onComplete:(id:ModuleId)=>void}) {
  const Lesson = lessons[moduleId];
  return <Lesson key={moduleId} complete={()=>onComplete(moduleId)}/>;
}
