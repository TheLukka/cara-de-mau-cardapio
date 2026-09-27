import { test, expect } from '@playwright/test';

async function openCover(page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Pular abertura/ }).click();
  await expect(page.locator('#launch-screen')).toBeHidden();
}

const opacity = locator => locator.evaluate(element => Number(getComputedStyle(element).opacity));

test('guarda e remove um sabor, persistindo após recarregar', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#sabores');
  await expect.poll(() => opacity(page.locator('.catalog-surface'))).toBe(1);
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
  await page.goto('/#sabores');
  await expect.poll(() => opacity(page.locator('.catalog-surface'))).toBe(1);
  await page.getByRole('searchbox').fill('camarão');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(2);
  await page.getByRole('button', { name: /Limpar filtros/ }).click();
  await page.getByRole('button', { name: /Doces 35/ }).click();
  await expect(page.locator('.pizza-card:visible')).toHaveCount(35);
  await expect(page.getByText('Eles não são pedidos.')).toBeVisible();
  await expect(page.getByRole('button', { name: /Finalizar pedido|Enviar pedido|Pedir fatia/i })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('redução de movimento mantém a logo estática e a navegação acessível', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.launch-logo')).toBeVisible();
  expect(await page.locator('.launch-logo').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  await expect(page.locator('#launch-screen')).toBeHidden();
  await page.getByRole('link', { name: /Conhecer os sabores/ }).click();
  await page.getByRole('button', { name: /Favoritos 0/ }).click();
  await expect(page.getByText('Nenhum sabor guardado ainda')).toBeVisible();
  expect(await page.locator('#empty-state').evaluate(element => getComputedStyle(element).animationName)).toBe('none');
  expect(await page.locator('.landing-scene').evaluate(element => getComputedStyle(element).transform)).toBe('none');
  expect(await opacity(page.locator('.catalog-surface'))).toBe(1);
});

test('abertura anima a logo em nova visita e ao recarregar', async ({ page }) => {
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response.headers()['content-security-policy']).toContain("script-src 'self';");
  await expect(page.locator('#launch-screen')).toBeVisible();
  await expect.poll(() => opacity(page.locator('.launch-logo-wrap'))).toBeGreaterThan(0.5);
  expect(await page.locator('.launch-logo').evaluate(element => getComputedStyle(element).animationName)).toBe('launch-breathe');
  expect(await page.locator('#site-content').evaluate(element => element.inert)).toBe(true);
  await expect(page.locator('#launch-screen')).toBeHidden();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('#launch-screen')).toBeVisible();
  await page.getByRole('button', { name: /Pular abertura/ }).click();
  await expect(page.locator('#launch-screen')).toBeHidden();
  expect(await page.locator('#site-content').evaluate(element => element.inert)).toBe(false);
});

test('logo e opção de pular funcionam antes de o JavaScript externo terminar', async ({ page }) => {
  let releaseScript;
  const gate = new Promise(resolve => { releaseScript = resolve; });
  await page.route('**/motion.js', async route => { await gate; await route.continue(); });
  await page.goto('/', { waitUntil: 'commit' });
  try {
    await expect.poll(() => opacity(page.locator('.launch-logo-wrap'))).toBeGreaterThan(0.5);
    expect(await page.locator('html').evaluate(element => element.classList.contains('scene-ready'))).toBe(false);
    await page.getByRole('button', { name: /Pular abertura/ }).click();
    await expect(page.locator('#launch-screen')).toBeHidden();
    await expect(page.getByRole('heading', { name: /Uma aventura/ })).toBeVisible();
  } finally {
    releaseScript();
  }
  await page.waitForLoadState('domcontentloaded');
});

test('falha do script de movimento libera a abertura e deixa o cardápio utilizável', async ({ page }) => {
  await page.route('**/motion.js', route => route.abort());
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#launch-screen')).toBeVisible();
  await expect(page.locator('#launch-screen')).toBeHidden();
  await page.getByRole('link', { name: /Conhecer os sabores/ }).click();
  await page.getByRole('searchbox').fill('camarão');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(2);
});

test('capa preenche a tela sem revelar faixa do cardápio, inclusive em tela pequena', async ({ page }) => {
  await openCover(page);
  for (const size of [page.viewportSize(), { width: 320, height: 568 }]) {
    await page.setViewportSize(size);
    await expect.poll(() => page.locator('.landing-scene').evaluate(element => Math.abs(element.getBoundingClientRect().bottom - window.innerHeight))).toBeLessThan(2);
    await expect(page.locator('.catalog-surface')).toBeHidden();
    expect(await page.evaluate(() => Boolean(document.elementFromPoint(innerWidth / 2, innerHeight - 2)?.closest('.landing-scene')))).toBe(true);
    const button = await page.locator('.hero-cta').boundingBox();
    expect(button.y + button.height).toBeLessThan(size.height - 36);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test('rolagem sobrepõe os sabores enquanto a capa diminui e apaga; subir reverte', async ({ page }) => {
  await openCover(page);
  const cover = page.locator('.landing-scene');
  const catalog = page.locator('.catalog-surface');
  const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end * 0.6);
  await expect.poll(() => opacity(cover)).toBeLessThan(0.5);
  expect(await opacity(cover)).toBeGreaterThan(0.1);
  await expect.poll(() => opacity(catalog)).toBeGreaterThan(0.4);
  expect(await opacity(catalog)).toBeLessThan(0.9);
  const width = await cover.evaluate(element => element.getBoundingClientRect().width / innerWidth);
  expect(width).toBeLessThan(0.95);
  const catalogTop = await catalog.evaluate(element => element.getBoundingClientRect().top);
  expect(catalogTop).toBeGreaterThanOrEqual(0);
  expect(catalogTop).toBeLessThan(60);
  expect(await page.evaluate(() => Boolean(document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.catalog-surface')))).toBe(true);

  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end + 200);
  await expect.poll(() => opacity(catalog)).toBe(1);
  expect(await opacity(cover)).toBe(0);
  expect(await catalog.evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(-200, 0);
  await expect(page.locator('.pizza-card:visible')).toHaveCount(120);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => opacity(cover)).toBe(1);
  await expect(catalog).toBeHidden();
});

test('links diretos, retorno à capa e atalho de teclado chegam aos sabores', async ({ page }) => {
  await page.goto('/#sabores');
  await expect(page.locator('#launch-screen')).toBeHidden();
  await expect.poll(() => opacity(page.locator('.catalog-surface'))).toBe(1);
  await page.getByRole('link', { name: /Voltar à capa/, exact: false }).last().click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => opacity(page.locator('.catalog-surface'))).toBe(1);
  await page.getByRole('searchbox').fill('chocolate');
  await expect(page.locator('#results-count')).not.toHaveText('120 sabores encontrados');
});
