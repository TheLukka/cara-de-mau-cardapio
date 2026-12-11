import { test, expect } from '@playwright/test';

async function openCover(page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Pular abertura/ }).click();
  await expect(page.locator('#launch-screen')).toBeHidden();
}

const opacity = locator => locator.evaluate(element => Number(getComputedStyle(element).opacity));
const reveal = page => page.locator('.catalog-window').evaluate(element => {
  if (!document.documentElement.classList.contains('scene-ready')) return 1;
  const runway = document.querySelector('#sabores').offsetTop;
  return Math.max(0, Math.min(1, 1 - element.getBoundingClientRect().top / (runway + 64)));
});

test('guarda e remove um sabor, persistindo após recarregar', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#sabores');
  await expect.poll(() => reveal(page)).toBe(1);
  await expect(page.locator('.pizza-card:visible')).toHaveCount(120);
  const first = page.locator('.pizza-card').first();
  await expect.poll(() => opacity(first)).toBe(1);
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

test('escuro é padrão e ambos os temas são lembrados sem perder favoritos', async ({ page }) => {
  test.setTimeout(25_000);
  await page.goto('/#sabores');
  await expect.poll(() => reveal(page)).toBe(1);
  const toggle = page.getByRole('button', { name: 'Modo escuro' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('.catalog-surface').evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgb(25, 20, 25)');
  const first = page.locator('.pizza-card').first();
  const name = await first.locator('h3').innerText();
  await first.getByRole('button', { name: `Adicionar ${name} aos favoritos` }).click();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  expect(await page.locator('.catalog-surface').evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgb(245, 240, 229)');
  await page.getByRole('searchbox').fill('camarão');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(2);
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#favorite-count')).toHaveText('1');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('.catalog-surface').evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgb(25, 20, 25)');
  expect(await first.evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgb(41, 33, 40)');
  await page.reload();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

test('modo escuro funciona sem armazenamento e cabe em telas de tablet e celular', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new Error('Armazenamento indisponível'); };
    Storage.prototype.setItem = () => { throw new Error('Armazenamento indisponível'); };
  });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#sabores');
  const toggle = page.getByRole('button', { name: 'Modo escuro' });
  await expect.poll(() => reveal(page)).toBe(1);
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(120);
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  for (const size of [{ width: 768, height: 1024 }, { width: 320, height: 568 }]) {
    await page.setViewportSize(size);
    expect(await page.evaluate(() => innerWidth)).toBe(size.width);
    for (const control of [toggle, page.getByRole('link', { name: 'Voltar à capa', exact: true })]) {
      const bounds = await control.boundingBox();
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x + bounds.width, JSON.stringify({ size, bounds })).toBeLessThanOrEqual(size.width + 1);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('busca e categorias não se tornam pedidos', async ({ page }) => {
  await page.goto('/#sabores');
  await expect.poll(() => reveal(page)).toBe(1);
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
  await page.addInitScript(() => {
    window.openingTimes = {};
    new MutationObserver(() => {
      const classes = document.documentElement?.classList;
      if (classes?.contains('launch-started') && window.openingTimes.started === undefined) window.openingTimes.started = performance.now();
      if (classes?.contains('launch-exiting') && window.openingTimes.exiting === undefined) window.openingTimes.exiting = performance.now();
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'] });
  });
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response.headers()['content-security-policy']).toContain("script-src 'self';");
  await expect(page.locator('#launch-screen')).toBeVisible();
  await expect.poll(() => opacity(page.locator('.launch-logo-wrap'))).toBeGreaterThan(0.5);
  expect(await page.locator('.launch-logo').evaluate(element => getComputedStyle(element).animationName)).toBe('launch-breathe');
  await expect(page.locator('.launch-glow, .launch-emblem, .launch-logo-sheen, .launch-caption, .launch-progress')).toHaveCount(5);
  await expect(page.locator('.launch-caption')).toHaveText('O MAPA DOS SABORES ESTÁ SE ABRINDO');
  expect(await page.locator('#site-content').evaluate(element => element.inert)).toBe(true);
  // Logo decoding (up to 800 ms), resources (up to 3.6 s), two paint frames
  // and the 720 ms exit may exceed Playwright's default five-second wait.
  await expect(page.locator('#launch-screen')).toBeHidden({ timeout: 7000 });
  expect(await page.evaluate(() => window.openingTimes.exiting - window.openingTimes.started)).toBeGreaterThanOrEqual(3290);
  expect(await page.locator('.hero-copy h1').evaluate(element => getComputedStyle(element).animationName)).toBe('copy-enter');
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
    await expect.poll(() => opacity(page.locator('.launch-logo'))).toBeGreaterThan(0.5);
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
    await expect.poll(() => reveal(page)).toBe(0);
    expect(await page.locator('.catalog-surface').evaluate(element => element.inert)).toBe(true);
    expect(await page.evaluate(() => Boolean(document.elementFromPoint(innerWidth / 2, innerHeight - 2)?.closest('.landing-scene')))).toBe(true);
    const button = await page.locator('.hero-cta').boundingBox();
    expect(button.y + button.height).toBeLessThan(size.height - 36);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test('rolagem separa as camadas da capa e ergue o mapa; subir reverte', async ({ page }) => {
  await openCover(page);
  const cover = page.locator('.landing-scene');
  const catalog = page.locator('.catalog-surface');
  const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
  expect(await page.locator('.landing-track').evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end * 0.35);
  await expect.poll(() => reveal(page)).toBeGreaterThan(0.1);
  const layers = await page.evaluate(() => {
    const matrix = selector => new DOMMatrixReadOnly(getComputedStyle(document.querySelector(selector)).transform);
    return { firstX: matrix('.hero-title-line:first-child').e, lastX: matrix('.hero-title-line:last-child').e };
  });
  expect(layers.firstX).toBeLessThan(-5);
  expect(layers.lastX).toBeGreaterThan(5);
  expect(await opacity(page.locator('.voyage-compass'))).toBeGreaterThan(0);
  expect(await cover.evaluate(element => element.getBoundingClientRect().width / innerWidth)).toBeCloseTo(1, 1);
  // The header is already exposed: it must respond before the journey ends.
  expect(await catalog.evaluate(element => element.inert)).toBe(false);
  expect(await cover.evaluate(element => element.inert)).toBe(false);
  await page.getByRole('link', { name: 'Voltar à capa', exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  // scrollY rounds to 0 a frame or two before the button journey ends; wait for
  // its final focus so the journey cannot pull the next scroll back to the top.
  await expect.poll(() => page.evaluate(() => document.activeElement?.id)).toBe('inicio');
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end * 0.7);
  await expect.poll(() => reveal(page)).toBeGreaterThan(0.4);
  expect(await reveal(page)).toBeLessThan(0.9);
  const catalogTop = await catalog.evaluate(element => element.getBoundingClientRect().top);
  expect(catalogTop).toBeGreaterThan(0);
  expect(catalogTop).toBeLessThan(end * 0.5);
  // WebKit's hit-test map can settle after the scroll position/style reads.
  // Await the same target, rather than sampling an intermediate compositor map.
  await expect.poll(() => page.evaluate(() => Boolean(document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.catalog-surface')))).toBe(true);

  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end + 200);
  await expect.poll(() => reveal(page)).toBe(1);
  expect(await opacity(cover)).toBe(0);
  expect(await catalog.evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(-200, 0);
  await expect(page.locator('.pizza-card:visible')).toHaveCount(120);
  await page.locator('.pizza-card').last().scrollIntoViewIfNeeded();
  await expect(page.locator('.pizza-card').last()).toBeInViewport();
  await expect.poll(() => opacity(page.locator('.pizza-card').last())).toBe(1);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => opacity(cover)).toBe(1);
  await expect.poll(() => reveal(page)).toBe(0);
  expect(await catalog.evaluate(element => element.inert)).toBe(true);
});


test('mudanças de altura não mudam a âncora durante a transição nem ao usar a busca', async ({ page }) => {
  await openCover(page);
  const size = page.viewportSize();
  const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
  const catalog = page.locator('.catalog-surface');
  await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), end * 0.6);
  await expect.poll(() => reveal(page)).toBeGreaterThan(0.4);
  const initialOpacity = await reveal(page);
  const initialTop = await catalog.evaluate(element => element.getBoundingClientRect().top);
  for (const height of [size.height - 90, size.height]) {
    await page.setViewportSize({ width: size.width, height });
    expect(await page.locator('#sabores').evaluate(element => element.offsetTop)).toBe(end);
    expect(await catalog.evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(initialTop, 0);
    expect(await reveal(page)).toBeCloseTo(initialOpacity, 2);
  }
  await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), end);
  await expect.poll(() => reveal(page)).toBe(1);
  await page.getByRole('searchbox').focus();
  // A virtual keyboard can make the viewport shorter than the scene cutoff.
  await page.setViewportSize({ width: size.width, height: 380 });
  expect(await page.locator('html').evaluate(element => element.classList.contains('scene-ready'))).toBe(true);
  expect(await page.locator('#sabores').evaluate(element => element.offsetTop)).toBe(end);
  await page.getByRole('searchbox').fill('camarão');
  await expect(page.locator('.pizza-card:visible')).toHaveCount(2);
});

test('fallback sem timeline nativa mantém as camadas estáveis em ambas as direções', async ({ page }) => {
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => args[0].includes('animation-timeline') ? false : supports(...args);
  });
  await openCover(page);
  expect(await page.locator('html').evaluate(element => element.classList.contains('scene-native'))).toBe(false);
  const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
  const positions = new Map();
  for (const progress of [0.2, 0.4, 0.7, 1, 1.2, 0.7, 0.4, 0]) {
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), end * progress);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const geometry = await page.locator('.catalog-surface').evaluate(element => ({ top: element.getBoundingClientRect().top, transform: getComputedStyle(element).transform }));
    expect(geometry.transform).toBe('none');
    if (positions.has(progress)) expect(geometry.top).toBeCloseTo(positions.get(progress), 0);
    positions.set(progress, geometry.top);
    if (progress >= 1) {
      expect(Math.abs(geometry.top - end * (1 - progress))).toBeLessThan(2);
      expect(await page.locator('.catalog-window').evaluate(element => getComputedStyle(element).transform)).toBe('none');
    } else if (progress > 0) {
      expect(geometry.top).toBeGreaterThan(0);
      expect(geometry.top).toBeLessThan(end + 64);
    } else await expect.poll(() => reveal(page)).toBe(0);
  }
  expect(positions.get(0.2)).toBeGreaterThan(positions.get(0.4));
  expect(positions.get(0.4)).toBeGreaterThan(positions.get(0.7));
});

test('links diretos, retorno à capa e atalho de teclado chegam aos sabores', async ({ page }) => {
  await page.goto('/#sabores');
  await expect(page.locator('#launch-screen')).toBeHidden();
  await expect.poll(() => reveal(page)).toBe(1);
  await page.getByRole('link', { name: /Voltar à capa/, exact: false }).last().click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.locator('.skip-link').focus();
  await page.keyboard.press('Enter');
  await expect.poll(() => reveal(page)).toBe(1);
  await page.getByRole('searchbox').fill('chocolate');
  await expect(page.locator('#results-count')).not.toHaveText('120 sabores encontrados');
});

test('Escape interrompe a navegação animada sem prender a rolagem', async ({ page }) => {
  await openCover(page);
  await page.getByRole('link', { name: /Conhecer os sabores/ }).click();
  await page.waitForFunction(() => scrollY > 50 && scrollY < innerHeight - 10);
  await page.keyboard.press('Escape');
  const stopped = await page.evaluate(() => scrollY);
  const later = await page.evaluate(() => new Promise(resolve => setTimeout(() => resolve(scrollY), 300)));
  expect(Math.abs(later - stopped)).toBeLessThan(2);
  expect(new URL(page.url()).hash).toBe('');
  await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
  await expect.poll(() => reveal(page)).toBe(1);
});
