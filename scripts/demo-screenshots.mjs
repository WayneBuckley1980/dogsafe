import { chromium } from 'playwright';

async function demo() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto('http://localhost:8081', { waitUntil: 'networkidle' });

  await page.getByPlaceholder('Search city').fill('London');
  await page.waitForTimeout(1500);
  await page.getByText(/London/i).first().click();
  await page.waitForTimeout(4000);

  await page.screenshot({ path: '/tmp/dogsafe-london.png', fullPage: true });

  await page.getByRole('tab', { name: /Dogs/i }).click();
  await page.waitForTimeout(1000);
  await page.getByText('+ Add').click();
  await page.waitForTimeout(1000);

  await page.getByPlaceholder('Dog name').fill('Bella');
  await page.getByPlaceholder('Search breeds').fill('Pug');
  await page.waitForTimeout(500);
  await page.getByText('Pug').first().click();
  await page.getByText('senior').click();
  await page.getByText('Add Dog').click();
  await page.waitForTimeout(1500);

  await page.getByRole('tab', { name: /Home/i }).click();
  await page.waitForTimeout(3000);
  await page.screenshot({ path: '/tmp/dogsafe-with-dog.png', fullPage: true });

  await page.getByRole('tab', { name: /Walk Times/i }).click();
  await page.waitForTimeout(2000);
  await page.screenshot({ path: '/tmp/dogsafe-walk-times.png', fullPage: true });

  await browser.close();
  console.log('Demo screenshots saved');
}

demo().catch((error) => {
  console.error(error);
  process.exit(1);
});
