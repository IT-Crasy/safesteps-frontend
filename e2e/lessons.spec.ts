import { test, expect, type Page } from '@playwright/test';

const button = (p:Page, name:string) => p.getByRole('button', {name, exact:true});
async function start(page: Page) { await button(page, 'Start practice').click(); }

async function register(page: Page) {
  await start(page);
  await page.getByLabel('Display name',{exact:true}).fill('River Fox');
  await page.getByLabel('Member username',{exact:true}).fill('librarian');
  await expect(page.getByText(/That username is taken/)).toBeVisible();
  await page.getByLabel('Practice email',{exact:true}).fill('river-at-library');
  await button(page,'Submit practice application').click();
  await expect(page.getByText('Attempt 1 · 33 / 100 points')).toBeVisible();
  await button(page,'Edit and try again').click();
  await expect(page.getByLabel('Display name')).toHaveValue('River Fox');
  await page.getByLabel('Member username').fill('river-fox');
  await page.getByLabel('Practice email').fill('river@willow.test');
  await button(page,'Submit practice application').click();
  await expect(page.getByText('Attempt 2 · 100 / 100 points')).toBeVisible();
  await page.getByLabel('Available for pickup').selectOption('The Clockwork Lighthouse');
  await button(page,'Reserve book').click();
  await expect(page.getByText(/The Clockwork Lighthouse is on hold for River Fox/)).toBeVisible();
}

test('fictional registration validates invented details and allows corrections', async ({page}) => {
  await page.goto('./#register');
  await register(page);
  await expect(page.getByRole('link', {name:'Next: Passwords'})).toHaveAttribute('href','#password');
});

async function password(page:Page) {
  await start(page);
  await button(page,'Change password').click();
  await page.getByText('Look up the saved library password').click();
  await expect(page.getByText('Book-Club-12',{exact:true})).toBeVisible();
  await page.getByLabel('Current practice password').fill('Book-Club-12');
  await page.getByLabel('New practice passphrase').fill('Book-Club-12');
  await button(page,'Show practice passwords').click();
  await expect(page.getByLabel('New practice passphrase')).toHaveAttribute('type','text');
  await button(page,'Update password').click();
  await expect(page.getByRole('status').filter({hasText:'Checks met'})).toContainText('1 / 3');
  await page.getByLabel('New practice passphrase').fill('Cedar-Orbit-Kettle');
  await page.getByLabel('Confirm new passphrase').fill('Cedar-Orbit-Kettle');
  await button(page,'Update password').click();
  await expect(page.getByRole('heading',{name:'Password practice complete'})).toBeFocused();
}
async function mfa(page:Page) {
  await expect(page.getByRole('heading',{name:'Before the security check'})).toBeVisible();
  await button(page,'Skip explanation').click();
  await page.getByLabel('Member username').fill('river-fox');
  await page.getByLabel('Library practice password').fill('Book-Club-12');
  await button(page,'Sign in').click();
  await expect(page.getByText('Check your username and practice password, then try again.')).toBeVisible();
  await button(page,'Fill saved password').click();
  await expect(page.getByLabel('Library practice password')).toHaveValue('Cedar-Orbit-Kettle');
  await button(page,'Sign in').click();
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
  await page.getByLabel('Verification code',{exact:true}).fill(current);
  await button(page,'Check code').click();
  await expect(page.getByRole('heading',{name:'Security check complete'})).toBeVisible();
  await button(page,'Continue').click();
  await expect(page.getByRole('heading',{name:'Two-step verification complete'})).toBeFocused();
}
async function openRecoveryMessage(page:Page,email='owl@example.com') {
  await start(page);
  await button(page,'Forgot password').click();
  await page.getByLabel('Account email').fill('robin@example.com');
  await button(page,'Send practice reset message').click();
  await expect(page.getByRole('alert')).toContainText('Check the address');
  await page.getByLabel('Account email').fill(email);
  await button(page,'Send practice reset message').click();
  await expect(page.getByText(/No real email was sent/)).toBeVisible();
  await button(page,'Yesterday · Urgent account reset').click();
  await expect(page.getByRole('alert')).toContainText('before your request');
  await button(page,'Just now · Your requested library reset').click();
  await button(page,'Reset practice password').click();
}
async function recovery(page:Page) {
  await openRecoveryMessage(page,'river@willow.test');
  await button(page,'Save practice password').click();
  await expect(page.getByRole('alert')).toContainText('Type a practice password');
  await page.getByLabel('New practice password').fill('Orbit-Bridge-Tulip');
  await page.getByLabel('Confirm replacement').fill('Orbit-Bridge-Tulip');
  await button(page,'Save practice password').click();
  await page.getByLabel('Sign-in password').fill('Kettle-Tulip-Cedar');
  await button(page,'Sign in to practice account').click();
  await expect(page.getByRole('alert')).toContainText('does not match');
  await page.getByLabel('Sign-in password').fill('Orbit-Bridge-Tulip');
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
    await button(page,['Read membership message','Read delivery text','Answer practice call'][i]).click();
    await expect(page.getByRole('heading',{name:new RegExp(`Scenario ${i+1} of 3`)})).toBeFocused();
    await page.getByRole('radio',{name:unsafe}).check();
    await button(page,'Check response').click();
    await expect(page.getByRole('alert')).toContainText(hint);
    await expect(page.getByRole('button',{name:'Next scenario'})).toHaveCount(0);
    await page.getByRole('radio',{name:safe}).check();
    await button(page,'Check response').click();
    await button(page,['Report impersonation','Flag the delivery text','Report the unsolicited call'][i]).click();
    await expect(page.getByRole('heading',{name:'Safe choice'})).toBeFocused();
    await button(page,i===2?'Read pickup notice':'Next scenario').click();
  }
  await button(page,'Report without checking').click();
  await expect(page.getByRole('alert')).toContainText('Compare the notice');
  await button(page,'Open my library reservation').click();
  await expect(page.getByText(/Reservation for River Fox: The Clockwork Lighthouse/)).toBeVisible();
  await button(page,'Show pickup reference').click();
  await expect(page.getByRole('heading',{name:'Scam practice complete'})).toBeFocused();
}

test('complete registration using only the keyboard at a narrow viewport',async ({page})=>{
  await page.setViewportSize({width:320,height:640});
  await page.goto('./#register');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(button(page,'Start practice')).toBeFocused();
  await page.keyboard.press('Enter');
  for(const [label,value] of [['Display name','Fox'],['Member username','fox-reads'],['Practice email','fox@example.com']]) {
    await page.keyboard.press('Tab');
    await expect(page.getByLabel(label,{exact:true})).toBeFocused();
    await page.keyboard.type(value);
  }
  await page.keyboard.press('Tab');
  await expect(button(page,'Submit practice application')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading',{name:'Practice account created'})).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(button(page,'Reserve book')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link',{name:'Next: Passwords'})).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('leaving during recovery discards the attempt, not a completed lesson',async ({page})=>{
  await page.goto('./#recovery');
  await openRecoveryMessage(page);
  await page.getByLabel('New practice password').fill('Kettle-Tulip-Cedar');
  await page.getByLabel('Confirm replacement').fill('Kettle-Tulip-Cedar');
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
  await page.getByRole('navigation').getByRole('link',{name:'Learn'}).click();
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
