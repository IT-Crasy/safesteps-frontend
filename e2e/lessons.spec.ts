import { test, expect, type Page } from '@playwright/test';

const button = (p:Page, name:string) => p.getByRole('button', {name, exact:true});
async function start(page: Page) { await button(page, 'Start practice').click(); }

async function register(page: Page) {
  await start(page);
  await button(page, 'Create practice account').click();
  await expect(page.getByRole('alert')).toContainText('Choose a name and an email');
  await page.getByLabel('Practice name').selectOption('Robin Example');
  await page.getByLabel('Practice email').selectOption('alex@example.com');
  await button(page, 'Create practice account').click();
  await expect(page.getByRole('alert')).toContainText('Check the name');
  await page.getByLabel('Practice name').selectOption('Alex Example');
  await page.getByLabel('Practice email').selectOption('robin@example.com');
  await button(page, 'Create practice account').click();
  await expect(page.getByRole('alert')).toContainText('Check the email');
  await page.getByLabel('Practice email').selectOption('alex@example.com');
  await button(page, 'Create practice account').click();
  await expect(page.getByRole('heading', {name:'Practice account created'})).toBeFocused();
}

test('fictional registration requires both matching fields and allows corrections', async ({page}) => {
  await page.goto('./#register');
  await register(page);
  await expect(page.getByRole('link', {name:'Next: Passwords'})).toHaveAttribute('href','#password');
});

async function password(page:Page) {
  await start(page);
  await page.getByLabel('Password example').selectOption('A short number');
  await button(page,'Show example').click();
  await expect(page.getByText('123456',{exact:true})).toBeVisible();
  await button(page,'Hide example').click();
  await expect(page.getByText('123456',{exact:true})).toHaveCount(0);
  await button(page,'Check password choice').click();
  await expect(page.getByRole('alert')).toContainText('easy to guess');
  await page.getByLabel('Password example').selectOption('A password already used elsewhere');
  await button(page,'Check password choice').click();
  await expect(page.getByRole('alert')).toContainText('unsafe if reused');
  await page.getByLabel('Password example').selectOption('New, unrelated words');
  await button(page,'Check password choice').click();
  await expect(page.getByRole('heading',{name:'Password practice complete'})).toBeFocused();
}
async function mfa(page:Page) {
  await expect(page.getByRole('heading',{name:'Before the security check'})).toBeVisible();
  await button(page,'Skip explanation').click();
  await button(page,'Check code').click();
  await expect(page.getByText('Enter all six digits, then check your code.')).toBeVisible();
  await button(page,'Open practice inbox').click();
  const inbox = page.getByRole('complementary',{name:'Practice inbox'});
  const currentCode=()=>inbox.getByText(/^\d{6}$/).innerText();
  const previous = await currentCode();
  const digit = (d:string)=>page.getByRole('group',{name:'Practice keypad'}).getByRole('button',{name:d,exact:true});
  await digit(previous[0]).click();
  await button(page,'Get a new code').click();
  await expect(page.getByText('Digits entered: None')).toBeVisible();
  const current = await currentCode();
  expect(current).not.toBe(previous);
  for(const d of previous) await digit(d).click();
  await button(page,'Check code').click();
  await expect(page.getByRole('heading',{name:'The codes did not match'})).toBeFocused();
  await expect(page.getByRole('heading',{name:'Check the practice code'})).toBeVisible();
  await button(page,'Continue').click();
  await expect(page.getByText('Digits entered: None')).toBeVisible();
  await digit('0').click();
  await button(page,'Delete last digit').click();
  for(const d of current) await digit(d).click();
  await button(page,'Check code').click();
  await expect(page.getByRole('heading',{name:'Security check complete'})).toBeVisible();
  await button(page,'Continue').click();
  await expect(page.getByRole('heading',{name:'Two-step verification complete'})).toBeFocused();
}
async function openRecoveryMessage(page:Page) {
  await start(page);
  await button(page,'Forgot password').click();
  await expect(page.getByText(/No real email was sent/)).toBeVisible();
  await button(page,'Open reset message').click();
  await button(page,'Reset practice password').click();
}
async function recovery(page:Page) {
  await openRecoveryMessage(page);
  await button(page,'Save practice password').click();
  await expect(page.getByRole('alert')).toContainText('Choose a practice password');
  await page.getByLabel('New practice password').selectOption('Cedar-Lamp-Spoon-82');
  await button(page,'Save practice password').click();
  await page.getByLabel('Sign-in password').selectOption('Apricot-Wheel-River-45');
  await button(page,'Sign in to practice account').click();
  await expect(page.getByRole('alert')).toContainText('does not match');
  await page.getByLabel('Sign-in password').selectOption('Cedar-Lamp-Spoon-82');
  await button(page,'Sign in to practice account').click();
  await expect(page.getByRole('heading',{name:'Practice sign-in complete'})).toBeFocused();
}
async function scams(page:Page) {
  await start(page);
  const cases=[
    ['Reply with the password','Check with the club using its known contact details','Do not send'],
    ['Pay through the text message','Check in the delivery company’s official app','small payment'],
    ['Give the caller control','Hang up and contact trusted support independently','surprise caller'],
  ];
  for(const [i,[unsafe,safe,hint]] of cases.entries()) {
    await expect(page.getByRole('heading',{name:new RegExp(`Scenario ${i+1} of 3`)})).toBeFocused();
    await page.getByRole('radio',{name:unsafe}).check();
    await button(page,'Check response').click();
    await expect(page.getByRole('alert')).toContainText(hint);
    await expect(page.getByRole('button',{name:'Next scenario'})).toHaveCount(0);
    await page.getByRole('radio',{name:safe}).check();
    await button(page,'Check response').click();
    await expect(page.getByRole('heading',{name:'Safe choice'})).toBeFocused();
    await button(page,i===2?'Finish scam practice':'Next scenario').click();
  }
  await expect(page.getByRole('heading',{name:'Scam practice complete'})).toBeFocused();
}

test('complete registration using only the keyboard at a narrow viewport',async ({page})=>{
  await page.setViewportSize({width:320,height:640});
  await page.goto('./#register');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button(page,'Start practice')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Practice name')).toBeFocused();
  await page.keyboard.press('a');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Practice email')).toBeFocused();
  await page.keyboard.press('a');
  await page.keyboard.press('Tab');
  await expect(button(page,'Create practice account')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading',{name:'Practice account created'})).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Next: Passwords'})).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('leaving during recovery discards the attempt, not a completed lesson',async ({page})=>{
  await page.goto('./#recovery');
  await openRecoveryMessage(page);
  await page.getByLabel('New practice password').selectOption('Apricot-Wheel-River-45');
  await button(page,'Save practice password').click();
  await page.getByRole('navigation').getByRole('link',{name:'Progress'}).click();
  await expect(page.getByRole('heading',{name:'0 of 5 lessons complete'})).toBeVisible();
  await page.goBack();
  await expect(button(page,'Start practice')).toBeVisible();
  await expect(page.getByLabel('Sign-in password')).toHaveCount(0);
  await openRecoveryMessage(page);
  await expect(page.getByLabel('New practice password')).toHaveValue('');
});

test('all five lessons: retries, completion, confidence and replay through the actual UI',async ({page})=>{
  test.setTimeout(60_000);
  const errors:string[]=[], requests:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  // Once loaded, the entire path (including feedback and inbox) is local.
  await expect(page.getByRole('link',{name:'Start learning'})).toBeVisible();
  page.on('request',r=>{if(['xhr','fetch','websocket','ping'].includes(r.resourceType()) || r.method()!=='GET') requests.push(r.url());});
  await page.getByRole('radio',{name:'2',exact:true}).check();
  await page.getByRole('link',{name:'Start learning'}).click();
  await page.getByRole('link',{name:/Lesson 1.*Create a practice account/}).click();
  await register(page);
  await page.getByRole('link',{name:'Next: Passwords'}).click();
  await password(page);
  await page.getByRole('link',{name:'Next: Two-step verification'}).click();
  await mfa(page);
  await page.getByRole('link',{name:'Next: Account recovery'}).click();
  await recovery(page);
  await page.getByRole('link',{name:'Next: Scam practice'}).click();
  await scams(page);
  await page.getByRole('link',{name:'See my progress'}).click();
  await expect(page.getByRole('heading',{name:'5 of 5 lessons complete'})).toBeVisible();
  await page.getByRole('radio',{name:'4',exact:true}).check();
  await expect(page.getByText('Confidence change: +2 points.')).toBeVisible();
  await page.getByRole('navigation').getByRole('link',{name:'Lessons'}).click();
  await expect(page.getByRole('link',{name:/Completed/})).toHaveCount(5);
  await page.getByRole('link',{name:/Lesson 1.*Create a practice account/}).click();
  await register(page);
  await page.getByRole('navigation').getByRole('link',{name:'Progress'}).click();
  await expect(page.getByRole('heading',{name:'5 of 5 lessons complete'})).toBeVisible();
  expect(errors).toEqual([]);
  expect(requests).toEqual([]);
  expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length])).toEqual([0,0]);
  expect(await page.context().cookies()).toEqual([]);
  await page.reload();
  await expect(page.getByRole('heading',{name:'0 of 5 lessons complete'})).toBeVisible();
});
