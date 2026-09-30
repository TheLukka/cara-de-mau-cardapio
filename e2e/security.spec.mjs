import { test, expect } from '@playwright/test';

test('CSP bloqueia script inline e conexão externa sem interromper o cardápio', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    window.catalogSecurityViolations = [];
    document.addEventListener('securitypolicyviolation', event => window.catalogSecurityViolations.push(event.effectiveDirective));
  });
  const externalRequests = [];
  await page.route('https://catalog-security.invalid/**', route => {
    externalRequests.push(route.request().url());
    return route.abort();
  });
  const response = await page.goto('/#sabores');
  expect(response.headers()['content-security-policy']).toContain("connect-src 'none'");
  expect(response.headers()['permissions-policy']).toContain('camera=()');
  await expect(page.locator('.pizza-card')).toHaveCount(120);
  const result = await page.evaluate(async () => {
    const script = document.createElement('script');
    script.textContent = 'window.catalogUnsafeScriptRan = true';
    document.head.append(script);
    try {
      await fetch('https://catalog-security.invalid/probe');
      return { connected: true, inlineRan: window.catalogUnsafeScriptRan === true };
    } catch {
      return { connected: false, inlineRan: window.catalogUnsafeScriptRan === true };
    } finally {
      script.remove();
    }
  });
  expect(result).toEqual({ connected: false, inlineRan: false });
  await expect.poll(() => page.evaluate(() => window.catalogSecurityViolations.some(value => value.startsWith('script-src')))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.catalogSecurityViolations.includes('connect-src'))).toBe(true);
  expect(externalRequests).toEqual([]);
  await page.getByRole('searchbox').fill('camarão');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(2);
});

test('busca e favoritos adulterados permanecem dados, nunca HTML executável', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const probe = '<img id="catalog-security-probe" src=x onerror="window.catalogUnsafeInputRan=true">';
  await page.addInitScript(value => {
    localStorage.setItem('cara-de-mau:catalog-favorites:v1', JSON.stringify([1, value, { id: 2 }, 999999, '2', 1]));
  }, probe);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#sabores');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(120);
  await expect(page.locator('#favorite-count')).toHaveText('1');
  await page.getByRole('searchbox').fill(probe);
  await expect(page.locator('.pizza-card:visible')).toHaveCount(0);
  await expect(page.locator('#catalog-security-probe')).toHaveCount(0);
  expect(await page.evaluate(() => window.catalogUnsafeInputRan === true)).toBe(false);
  await page.getByRole('button', { name: /Limpar filtros/ }).click();
  await page.getByRole('button', { name: /Favoritos 1/ }).click();
  await expect(page.locator('.pizza-card:visible')).toHaveCount(1);
  expect(errors).toEqual([]);
});
