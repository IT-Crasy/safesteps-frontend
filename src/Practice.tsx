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
export const sampleMember = {display:'Night Owl', username:'night-owl', email:'owl@example.com', book:'The Moonlit Garden', password:'Book-Club-12'};
type Member = typeof sampleMember;
type LessonProps = {complete:Finish; member:Member; updateMember:(member:Member)=>void};
const books = ['The Moonlit Garden','The Clockwork Lighthouse'];
const registrationFields = ['Display name','Member username','Practice email'] as const;
function Registration({complete,updateMember}:LessonProps) {
  const [step,setStep]=useState<'intro'|'form'|'result'|'reserved'>('intro');
  const [entries,setEntries]=useState(['','','']);
  const [attempts,setAttempts]=useState(0);
  const [book,setBook]=useState(books[0]);
  const [display,username,email]=entries.map(x=>x.trim());
  const problems=[
    display.length>=2 ? '' : 'Invent a nickname with at least two characters.',
    ['admin','librarian','willow'].includes(username.toLowerCase()) ? 'That username is taken. Try a different one.'
      : /^[a-z][a-z0-9-]{2,19}$/i.test(username) ? '' : 'Use 3–20 letters, digits or hyphens, starting with a letter.',
    /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email) ? '' : 'Include a name, an @ sign and a domain, like moonfox@example.com.',
  ];
  const score=Math.round(100*problems.filter(p=>!p).length/3);
  if(step==='intro') return <Intro begin={()=>setStep('form')}>You found a book you want to borrow from Willow Library. Join its online reading club to reserve a copy for pickup. Invent a nickname and account details for practice.</Intro>;
  if(step==='reserved') return <Done id="register" title="Book reserved">A copy of {book} is on hold for {display}. The library issued a temporary practice password. Next, secure your new account.</Done>;
  if(step==='result') return <Step title={score===100?'Practice account created':'Review your application'}>
    <p>Attempt {attempts} · {score} / 100 points</p>
    <ul>{registrationFields.map((label,i)=><li key={label}>{label}: {problems[i] || 'Accepted'}</li>)}</ul>
    {score===100 ? <><h3>Reserve your first book</h3><label>Available for pickup <select value={book} onChange={e=>setBook(e.target.value)}>{books.map(b=><option key={b}>{b}</option>)}</select></label>
      <button onClick={()=>{updateMember({display,username,email:email.toLowerCase(),book,password:sampleMember.password});complete();setStep('reserved');}}>Reserve book</button></> :
      <button onClick={()=>setStep('form')}>Edit and try again</button>}
  </Step>;
  return <Step title="Join Willow Library"><p>Choose a made-up display name and username. Invent an email address, such as moonfox@example.com. Keep your real email private. All three fields must pass. Nothing is sent.</p>
    <form className="membership-form" noValidate autoComplete="off" onSubmit={e=>{e.preventDefault();setAttempts(n=>n+1);setStep('result');}}>
      {registrationFields.map((label,i)=><div key={label}><label htmlFor={'member-'+i}>{label}</label>
        <input id={'member-'+i} type={i===2?'email':'text'} maxLength={64} value={entries[i]} spellCheck={false}
          aria-describedby={'hint-'+i} onChange={e=>setEntries(entries.map((old,j)=>i===j?e.target.value:old))}/>
        <small id={'hint-'+i} aria-live="polite">{entries[i] && (problems[i] || 'Available for practice.')}</small></div>)}
      <button type="submit">Submit practice application</button>
    </form></Step>;
}
const practiceWords=['cedar','orbit','kettle','tulip','bridge'];
function validPassphrase(value:string) {
  const words=value.toLowerCase().split('-');
  return words.length===3 && new Set(words).size===3 && words.every(w=>practiceWords.includes(w));
}
function ServiceField({label,value,change,secret=false,email=false}:{label:string;value:string;change:(v:string)=>void;secret?:boolean;email?:boolean}) {
  return <label>{label}<input type={secret?'password':email?'email':'text'} value={value} autoComplete="off"
    spellCheck={false} maxLength={80} onChange={event=>change(event.target.value)}/></label>;
}

function Password({complete,member,updateMember}:LessonProps) {
  const [step,setStep]=useState('intro'), [current,setCurrent]=useState(''), [next,setNext]=useState(''), [repeat,setRepeat]=useState('');
  const [shown,setShown]=useState(false), [submitted,setSubmitted]=useState(false);
  const old=member.password;
  const strong=validPassphrase(next) && next.toLowerCase()!==old.toLowerCase();
  const checks=[current===old,strong,strong && next===repeat];
  const score=checks.filter(Boolean).length;
  if(step==='intro') return <Intro begin={()=>setStep('settings')}>Your reservation for {member.book} is saved. The library issued a temporary password. Replace it with a unique practice passphrase before checking your pickup notice.</Intro>;
  if(step==='settings') return <Step title="Your library settings"><p>Signed in as {member.username}. Your password protects your reading list and reservations.</p><button onClick={()=>setStep('change')}>Change password</button></Step>;
  if(step==='done') return <Done id="password" title="Password practice complete">Security settings updated. Score: 3 / 3. You verified the current password, built a new passphrase and confirmed it.</Done>;
  return <Step title="Change your library password"><aside className="membership-card"><h3>Your practice password manager</h3>
    <details><summary>Look up the saved library password</summary><p>Current practice password: <strong>{old}</strong></p></details><p>Build the replacement using any three different words from Cedar, Orbit, Kettle, Tulip and Bridge. Join them with hyphens. Use only these practice words.</p></aside>
    <form className="membership-form" noValidate onSubmit={e=>{e.preventDefault();setSubmitted(true);if(score===3){updateMember({...member,password:next});setStep('done');complete();}}}>
      <ServiceField label="Current practice password" value={current} change={setCurrent} secret={!shown}/>
      <ServiceField label="New practice passphrase" value={next} change={setNext} secret={!shown}/>
      <small aria-live="polite">{next && (strong?'Three different practice words.':next.toLowerCase()===old.toLowerCase()?'Choose a different password for this account.':'Use three different card words with hyphens.')}</small>
      <ServiceField label="Confirm new passphrase" value={repeat} change={setRepeat} secret={!shown}/>
      <small aria-live="polite">{repeat && (repeat===next?'Entries match.':'Check both entries, including capitals.')}</small>
      <button type="button" aria-pressed={shown} onClick={()=>setShown(!shown)}>{shown?'Hide':'Show'} practice passwords</button>
      <button type="submit">Update password</button>
      {submitted && <p role="status">Checks met: {score} / 3. {!checks[0] && 'Look up the saved library password and check your entry.'} Correct any remaining fields and submit again.</p>}
    </form></Step>;
}
function Mfa({complete,member}:LessonProps) {
  const [step,setStep]=useState<'introduction'|'login'|'practice'|'incorrect'|'correct'|'done'>('introduction');
  const [code,setCode]=useState('482613'), [issued,setIssued]=useState(1), [entry,setEntry]=useState('');
  const [open,setOpen]=useState(false), [notice,setNotice]=useState('');
  const [login,setLogin]=useState(''), [password,setPassword]=useState('');
  if(step==='login') return <Step title="Sign in to Willow Library"><p>Your pickup notice for {member.book} is ready. On this new device, enter your member username, {member.username}, then enter the password you set. You can use your practice password manager.</p>
    <form className="membership-form" onSubmit={e=>{e.preventDefault();if(login.trim().toLowerCase()===member.username.toLowerCase() && password===member.password){setNotice('');setStep('practice');}else setNotice('Check your username and practice password, then try again.');}}>
      <ServiceField label="Member username" value={login} change={setLogin}/>
      <ServiceField label="Library practice password" value={password} change={setPassword} secret/>
      <button type="button" onClick={()=>{setPassword(member.password);setNotice('Saved practice password filled in.');}}>Fill saved password</button>
      <button type="submit">Sign in</button>
      <p role="status">{notice}</p></form></Step>;
  if(step==='done') return <Done id="mfa" title="Two-step verification complete">Welcome back, {member.display}. Your reservation for {member.book} is ready for pickup. Score: 2 / 2. You signed in and verified the current code. Never share a sign-in code with someone who asks for it.</Done>;
  if(step!=='practice') return <Step initial={step==='introduction'} title={{introduction:'Why use a second check?',incorrect:'The codes did not match',correct:'Code accepted'}[step]}>
    <MfaMedia key={step} stage={step} onContinue={()=>{ setStep(step==='correct'?'done':step==='introduction'?'login':'practice'); setEntry(''); setNotice(''); }}/></Step>;
  function verify() {
    if(entry.length!==6) { setNotice('Enter all six digits, then check your code.'); return; }
    if(entry===code) { setStep('correct'); complete(); } else setStep('incorrect');
  }
  function regenerate() {
    setCode(nextPracticeCode(code));setIssued(issued+1);setEntry('');setOpen(true);setNotice('A new practice code is ready. The old one no longer works.');
  }
  return <Step title="Check your practice inbox"><p>No message leaves this page. Open the inbox and type its six digits or use the practice keypad.</p>
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Close':'Open'} practice inbox</button>
    {open && <aside aria-label="Practice inbox"><p>Current practice code: <strong>{code}</strong></p></aside>}
    <button disabled={issued>=1_000_000} onClick={regenerate}>Get a new code</button>
    <p><label>Verification code<br/><input inputMode="numeric" autoComplete="off" value={entry}
      onChange={e=>{setEntry(e.target.value.replace(/[^0-9]/g,'').slice(0,6));setNotice('');}}
      onKeyDown={e=>{if(e.key==='Enter') verify();}}/></label></p>
    <p aria-live="polite">Digits entered: <strong>{entry || 'None'}</strong></p>
    <fieldset><legend>Practice keypad</legend>{Array.from('1234567890',d=><button key={d} disabled={entry.length===6} onClick={()=>{setEntry(s=>s.length<6?s+d:s);setNotice('');}}>{d}</button>)}</fieldset>
    <button disabled={!entry} onClick={()=>{setEntry(entry.slice(0,-1));setNotice('');}}>Delete last digit</button> <button onClick={verify}>Check code</button>
    <p role="status">{notice}</p>
  </Step>;
}

function Recovery({complete,member,updateMember}:LessonProps) {
  const [step,setStep]=useState('intro'), [password,setPassword]=useState(''), [attempt,setAttempt]=useState(''), [error,setError]=useState('');
  const [account,setAccount]=useState(''), [confirmation,setConfirmation]=useState('');
  if(step==='intro') return <Intro begin={()=>setStep('forgot')}>It is pickup day for {member.book}, but your saved login is unavailable. Recover your account to retrieve your pickup reference. In real life, start at the official app or website, not a link in an unexpected message.</Intro>;
  if(step==='account') return <Step title="Find the account to recover"><p>Your reservation is linked to {member.email}. Type its address to request a reset.</p>
    <div className="membership-form"><ServiceField email label="Account email" value={account} change={v=>{setAccount(v);setError('');}}/></div>
    <button onClick={()=>{if(account.trim().toLowerCase()!==member.email) setError('Check the address on your account and try again.');else {setError('');setStep('sent');}}}>Send practice reset message</button>
    {error && <p role="alert">{error}</p>}</Step>;
  if(step==='forgot') return <Step title="Retrieve your pickup reference"><p>You cannot remember your library password. Start recovery on the pretend site.</p><button onClick={()=>setStep('account')}>Forgot password</button></Step>;
  if(step==='sent') return <Step title="Practice reset message ready"><p>A fictional reset message is waiting for {member.email}. No real email was sent.</p><p>Two messages mention your library account. Choose the one that matches your request.</p>
    <button onClick={()=>setError('That message arrived yesterday, before your request. Leave it unopened and check the other message.')}>Yesterday · Urgent account reset</button>
    <button onClick={()=>{setError('');setStep('message');}}>Just now · Your requested library reset</button>
    {error && <p role="alert">{error}</p>}</Step>;
  if(step==='message') return <Step title="Your practice inbox"><p>From: Willow Library member services. Subject: Your requested password reset. You requested this reset just now. If you did not ask for a real reset, do not follow the message.</p><button onClick={()=>setStep('new')}>Reset practice password</button></Step>;
  if(step==='new') return <Step title="Set a new practice password"><p>Choose a fresh combination of three different practice words: {practiceWords.join(', ')}. Join them with hyphens. You will use it at the next step. Never use it on a real site.</p>
    <div className="membership-form"><ServiceField secret label="New practice password" value={password} change={v=>{setPassword(v);setError('');}}/><ServiceField secret label="Confirm replacement" value={confirmation} change={setConfirmation}/><small aria-live="polite">{confirmation && (password===confirmation?'Entries match.':'The replacement entries differ.')}</small></div>
    <button onClick={()=>{if(!validPassphrase(password)) setError('Type a practice password using three different practice words.');else if(password.toLowerCase()===member.password.toLowerCase()) setError('Choose a replacement different from your current password.');else if(confirmation!==password) setError('Confirm the same replacement password.');else {setStep('signin');setError('');}}}>Save practice password</button>{error && <p role="alert">{error}</p>}</Step>;
  if(step==='signin') return <Step title="Sign back in to the library"><p>Type the same practice password you just saved for {member.email}.</p>
    <div className="membership-form"><ServiceField secret label="Sign-in password" value={attempt} change={v=>{setAttempt(v);setError('');}}/></div>
    <button onClick={()=>{if(attempt!==password) setError('That does not match the saved practice password. Try signing in again.');else {updateMember({...member,password});setStep('done');complete();}}}>Sign in to practice account</button>{error && <p role="alert">{error}</p>}</Step>;
  return <Done id="recovery" title="Practice sign-in complete">Score: 3 / 3. You found the account, reset its password and signed in with the new password. Your pickup reference for {member.book} is WIL-27.</Done>;
}
function Scams({complete,member}:LessonProps) {
  const [step,setStep]=useState('intro'), [index,setIndex]=useState(0), [choice,setChoice]=useState(''), [error,setError]=useState('');
  const item=scenarios[index];
  if(step==='intro') return <Intro begin={()=>setStep('inbox')}>Before you collect {member.book}, three messages arrive about your reservation. Check each request through a trusted service. None contains a working link or phone number.</Intro>;
  if(step==='notice') return <Step title="One more pickup notice"><blockquote>Your book is ready. Collect it at the Willow Library desk during opening hours.</blockquote>
    <p>You have already seen a matching reservation in your library account. What would you do?</p>
    <button onClick={()=>setError('An unexpected message deserves a check. Compare the notice with your reservation before reporting it.')}>Report without checking</button>
    <button onClick={()=>{setError('');setStep('pickup');}}>Open my library reservation</button>
    {error && <p role="alert">{error}</p>}</Step>;
  if(step==='pickup') return <Step title="Willow Library pickup desk"><p>Reservation for {member.display}: {member.book}. Show your practice pickup reference WIL-27 to collect the book.</p>
    <button onClick={()=>{complete();setStep('done');}}>Show pickup reference</button></Step>;
  if(step==='done') return <Done id="scams" title="Scam practice complete">You collected {member.book}. Score: 4 / 4. You verified the genuine pickup notice and checked three suspicious requests without giving away information, money or access.</Done>;
  if(step==='inbox') return <Step title="Your practice phone"><p>{item.preview}</p>
    <button onClick={()=>setStep('question')}>{item.open}</button></Step>;
  if(step==='verify') return <Step title={item.service}><p>{item.record}</p>
    <button onClick={()=>{setStep('right');}}>{item.action}</button></Step>;
  if(step==='right') return <Step title="Safe choice"><p>{item.why}</p><button onClick={()=>{setChoice('');if(index===scenarios.length-1) setStep('notice');else {setIndex(index+1);setStep('inbox');}}}>{index===scenarios.length-1?'Read pickup notice':'Next scenario'}</button></Step>;
  return <Step title={`Scenario ${index+1} of ${scenarios.length}: ${item.title}`}><blockquote>{item.message}</blockquote><fieldset><legend>What would you do?</legend>{item.choices.map(v=><p key={v}><label><input type="radio" name="response" checked={v===choice} onChange={()=>{setChoice(v);setError('');}}/> {v}</label></p>)}</fieldset>
    <button onClick={()=>{if(!choice) setError('Choose a response first.');else if(choice!==item.safe) setError(item.hint);else {setStep('verify');}}}>Check response</button>{error && <p role="alert">{error}</p>}</Step>;
}
const lessons = {register:Registration, password:Password, mfa:Mfa, recovery:Recovery, scams:Scams};
export function Practice({moduleId,onComplete,member,updateMember}:{moduleId:ModuleId;onComplete:(id:ModuleId)=>void;member:Member;updateMember:(member:Member)=>void}) {
  const Lesson = lessons[moduleId];
  return <div className="service-window"><div className="service-heading">
    <strong>{moduleId==='scams'?'Library pickup messages':'Willow Library'}</strong><span>Practice service</span>
  </div><Lesson key={moduleId} member={member} updateMember={updateMember} complete={()=>onComplete(moduleId)}/></div>;
}
