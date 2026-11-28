import { test, expect } from '@playwright/test';

const endpoint = 'https://coach.example.invalid/api/coach';
const noGuidance = 'No reviewed guidance is available for this lesson yet. You can still practise the activity.';

test('coach sends predefined context and falls back when the Worker lacks the locally published guidance', async ({ page }) => {
  let body: unknown;
  let headers: Record<string,string> = {};
  await page.route(endpoint, async route => {
    body = route.request().postDataJSON(); headers = await route.request().allHeaders();
    await route.fulfill({json:{mode:'offline', answer:noGuidance, keyLessons:[], sourceIds:[]}});
  });
  await page.goto('./#mfa');
  const coach = page.getByRole('region',{name:'Practice coach'});
  await expect(coach.getByRole('button')).toHaveCount(4);
  await coach.getByRole('button',{name:'Why does it matter?'}).click();
  await expect(coach.getByText(noGuidance)).toHaveCount(0);
  await expect(coach.getByText(/An extra check can protect/)).toBeVisible();
  expect(body).toEqual({moduleId:'mfa',helpIntent:'why_important',readingLevel:'beginner'});
  for (const name of ['authorization','cookie','referer']) expect(headers).not.toHaveProperty(name);
  await expect(coach.getByRole('link')).toHaveCount(0);
});

test('an ungrounded reply cannot insert text or a link', async ({page}) => {
  await page.route(endpoint, route => route.fulfill({json:{mode:'ai',answer:'Visit invented.example',keyLessons:[],sourceIds:['KB-999']}}));
  await page.goto('./#mfa');
  const coach = page.getByRole('region',{name:'Practice coach'});
  await coach.getByRole('button',{name:'What could I try next?'}).click();
  await expect(coach.getByText(/Check the most recent message/)).toBeVisible();
  await expect(page.getByText(/invented.example/)).toHaveCount(0);
});

test('a new question supersedes a pending one; navigating away clears the answer', async ({page}) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route(endpoint, async route => {
    if (route.request().postDataJSON().helpIntent === 'explain') await pending;
    await route.abort().catch(() => {});
  });
  try {
    await page.goto('./#mfa');
    const coach = page.getByRole('region',{name:'Practice coach'});
    const first = page.waitForRequest(endpoint);
    await coach.getByRole('button',{name:'What does this mean?'}).click(); await first;
    await expect(coach.getByRole('status')).toContainText('Getting');
    await coach.getByRole('button',{name:'Can you give me an example?'}).click();
    await expect(coach.getByText(/Fictional example:/)).toBeVisible(); release();
    await page.getByRole('link',{name:'Knowledge',exact:true}).click();
    await expect(page.getByRole('combobox',{name:'Filter by lesson'})).toBeVisible();
    await page.getByRole('combobox').selectOption('mfa');
    await expect(page.getByRole('status')).toContainText('3 reviewed articles');
    await expect(page.locator('main article a[href^="https:"]')).toHaveCount(3);
    await page.goBack();
    await expect(coach).toBeVisible();
    await expect(coach.getByText(/Fictional example:/)).toHaveCount(0);
  } finally {release();}
});
