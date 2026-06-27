import { chromium, devices } from 'playwright';

const BASE = process.env.DOGSAFE_URL || 'http://localhost:8081';

async function captureMobileScreens() {
  const browser = await chromium.launch();
  const iphone = devices['iPhone 14'];
  const context = await browser.newContext({
    ...iphone,
    locale: 'en-GB',
  });
  const page = await context.newPage();

  await page.goto(BASE, { waitUntil: 'networkidle' });

  // Set location to London (mobile flow)
  await page.getByPlaceholder('Search city').fill('London');
  await page.waitForTimeout(1500);
  await page.getByText(/London.*United Kingdom/i).first().click();
  await page.waitForTimeout(4000);
  await page.screenshot({ path: '/tmp/dogsafe-mobile-home.png', fullPage: true });

  await page.getByRole('tab', { name: /Dogs/i }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/dogsafe-mobile-dogs.png', fullPage: true });

  await page.getByText('+ Add').click();
  await page.waitForTimeout(800);
  await page.getByPlaceholder('Dog name').fill('Bella');
  await page.getByPlaceholder('Search breeds').fill('Pug');
  await page.waitForTimeout(400);
  await page.getByText('Pug', { exact: true }).first().click();
  await page.getByText('senior', { exact: true }).click();
  await page.screenshot({ path: '/tmp/dogsafe-mobile-add-dog.png', fullPage: true });
  await page.getByText('Add Dog').click();
  await page.waitForTimeout(1200);

  await page.getByRole('tab', { name: /Home/i }).click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '/tmp/dogsafe-mobile-verdict.png', fullPage: true });

  await page.getByRole('tab', { name: /Walk Times/i }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: '/tmp/dogsafe-mobile-walk-times.png', fullPage: true });

  await page.getByRole('tab', { name: /Settings/i }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: '/tmp/dogsafe-mobile-settings.png', fullPage: true });

  await browser.close();
  console.log('Mobile screenshots saved to /tmp/dogsafe-mobile-*.png');
}

captureMobileScreens().catch((error) => {
  console.error(error);
  process.exit(1);
});
