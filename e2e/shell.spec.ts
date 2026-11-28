import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('opening learning material preserves the session; scam choices have full-size touch targets',async({page})=>{
  await page.goto('./');
  await page.getByRole('radio',{name:'3',exact:true}).check();
  await page.goto('./#mfa');
  const download = page.waitForEvent('download');
  await page.getByRole('link',{name:'Download the plain-text transcript'}).click();
  expect((await download).suggestedFilename()).toBe('mfa-introduction.txt');
  await page.getByRole('navigation').getByRole('link',{name:'Progress'}).click();
  await expect(page.getByText('Before practice: 3 out of 5.')).toBeVisible();
  await page.goto('./#scams');await page.getByRole('button',{name:'Start practice'}).click();
  await page.getByRole('button',{name:'Read membership message'}).click();
  for(const option of await page.getByRole('radio').all()){
    expect(await option.evaluate(el=>el.closest('label')!.getBoundingClientRect().height)).toBeGreaterThanOrEqual(48);
  }
});

test('hash navigation, confidence delta, keyboard controls, reset and refresh',async({page})=>{
  await page.goto('./');
  await page.getByRole('radio',{name:'2',exact:true}).check();
  await page.getByRole('button',{name:'Larger text'}).click();
  await page.getByRole('link',{name:'Progress',exact:true}).click();
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByText('Before practice: 2 out of 5.')).toBeVisible();
  await page.getByRole('radio',{name:'4',exact:true}).check();
  await expect(page.getByRole('status')).toHaveText('Confidence change: +2 points.');
  await page.getByRole('button',{name:'Reset session',exact:true}).click();
  await expect(page.getByRole('button',{name:'Keep practising'})).toBeFocused();
  await page.getByRole('button',{name:'Yes, reset session'}).click();
  await expect(page.getByRole('main')).toBeFocused();
  await expect(page.getByRole('radio',{name:'2',exact:true})).not.toBeChecked();
  await expect(page.getByRole('button',{name:'Larger text'})).toHaveAttribute('aria-pressed','false');
  await page.getByRole('radio',{name:'5',exact:true}).check();await page.reload();
  await expect(page.getByRole('radio',{name:'5',exact:true})).not.toBeChecked();
  expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length,document.cookie])).toEqual([0,0,'']);
  await page.getByRole('link',{name:'For tutors'}).click();
  await expect(page.getByText('Synthetic group snapshot')).toBeVisible();
});

test('readable and keyboard accessible at narrow width, large text and reduced motion',async({page})=>{
  await page.setViewportSize({width:320,height:750});await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('./');await page.getByRole('button',{name:'Larger text'}).click();
  for (const route of ['home','learn','register','password','mfa','recovery','scams','knowledge','progress','volunteer']) {
    await page.goto('./#'+route);
    await expect(page.getByRole('heading',{level:1})).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),route).toBe(true);
    const audit=new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']);
    // The MFA explainers carry open captions, burned into the picture, which
    // satisfy WCAG 1.2.2. axe's video-caption rule only looks for a <track>
    // child element, so it cannot see them and reports a false positive.
    // Disabled for this one route only; every other rule stays on everywhere.
    if (route === 'mfa') audit.disableRules(['video-caption']);
    const scan=await audit.analyze();
    expect(scan.violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),route).toEqual([]);
  }
  await page.getByRole('link',{name:'Home',exact:true}).focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');await expect(page.getByRole('link',{name:'Start learning'})).toBeFocused();
});
