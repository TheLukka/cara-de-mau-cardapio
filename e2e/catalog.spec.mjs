import { test, expect } from '@playwright/test';

test('guarda e remove um sabor, persistindo após recarregar', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#launch-screen')).toBeHidden();
  await expect(page.locator('.pizza-card:visible')).toHaveCount(120);
  const first = page.locator('.pizza-card').first();
  const name = await first.locator('h3').innerText();
  await first.getByRole('button', { name: `Adicionar ${name} aos favoritos` }).click();
  await expect(page.locator('#favorite-count')).toHaveText('1');
  await page.getByRole('button', { name: /Favoritos 1/ }).click();
  await expect(page.locator('.pizza-card:visible')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#favorite-count')).toHaveText('1');
  await page.getByRole('button', { name: /Favoritos 1/ }).click();
  await page.getByRole('button', { name: `Remover ${name} dos favoritos` }).click();
  await expect(page.getByText('Nenhum sabor guardado ainda')).toBeVisible();
  await expect(page.locator('#favorite-count')).toHaveText('0');
  expect(errors).toEqual([]);
});

test('busca e categorias não se tornam pedidos', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#launch-screen')).toBeHidden();
  await page.getByRole('searchbox').fill('camarão');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(2);
  await page.getByRole('button', { name: /Limpar filtros/ }).click();
  await page.getByRole('button', { name: /Doces 35/ }).click();
  await expect(page.locator('.pizza-card:visible')).toHaveCount(35);
  await expect(page.getByText('Eles não são pedidos.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Finalizar pedido|Enviar pedido|Pedir fatia/i })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('redução de movimento mantém o estado vazio legível', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#launch-screen')).toBeHidden();
  await page.getByRole('button', { name: /Favoritos 0/ }).click();
  await expect(page.getByText('Nenhum sabor guardado ainda')).toBeVisible();
  expect(await page.locator('#empty-state').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  await page.evaluate(() => window.scrollTo({ top: 300, behavior: 'instant' }));
  expect(await page.locator('.hero').evaluate(element => element.style.getPropertyValue('--hero-travel'))).toBe('');
});

test('abertura pode ser pulada e não reaparece ao recarregar', async ({ page }) => {
  let releaseImage;
  let routeHandled;
  const imageHandled = new Promise(resolve => { routeHandled = resolve; });
  await page.route('**/assets/hero.webp', async route => {
    await new Promise(resolve => { releaseImage = resolve; });
    await route.continue();
    routeHandled();
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#launch-screen')).toBeVisible();
  await page.getByRole('button', { name: /Pular abertura/ }).click();
  await expect(page.locator('#launch-screen')).toBeHidden();
  expect(await page.getByRole('heading', { name: /Uma aventura/ }).isVisible()).toBe(true);
  releaseImage();
  await imageHandled;
  await page.unroute('**/assets/hero.webp');
  await page.reload();
  await expect(page.locator('#launch-screen')).toBeHidden();
});

test('capa acompanha a rolagem sem alargar a tela', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#launch-screen')).toBeHidden();
  await page.evaluate(() => window.scrollTo({ top: 360, behavior: 'instant' }));
  await expect.poll(() => page.locator('.hero').evaluate(element => element.style.getPropertyValue('--hero-travel'))).not.toBe('0.0px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
  await expect(page.locator('.intro-title')).toBeVisible();
});
