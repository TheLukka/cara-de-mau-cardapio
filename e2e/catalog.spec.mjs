import { test, expect } from '@playwright/test';

async function openCover(page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Pular abertura/ }).click();
  await expect(page.locator('#launch-screen')).toBeHidden();
}

const opacity = locator => locator.evaluate(element => Number(getComputedStyle(element).opacity));
const reveal = page => page.locator('.landing-pin').evaluate(element => document.documentElement.classList.contains('scene-ready') ? 1 - Number(getComputedStyle(element).opacity) : 1);

test('guarda e remove um sabor, persistindo após recarregar', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/#sabores');
  await expect.poll(() => reveal(page)).toBe(1);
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
  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response.headers()['content-security-policy']).toContain("script-src 'self';");
  await expect(page.locator('#launch-screen')).toBeVisible();
  await expect.poll(() => opacity(page.locator('.launch-logo'))).toBeGreaterThan(0.5);
  expect(await page.locator('.launch-logo').evaluate(element => getComputedStyle(element).animationName)).toBe('launch-pulse');
  await expect(page.locator('.launch-glow, .launch-emblem, .launch-logo-sheen, .launch-caption, .launch-progress')).toHaveCount(0);
  const pulse = await page.locator('.launch-logo').evaluate(element => ({
    frames: element.getAnimations()[0].effect.getKeyframes().map(frame => frame.opacity),
    filter: getComputedStyle(element).filter,
    transform: getComputedStyle(element).transform
  }));
  expect(pulse.frames).toEqual(['0.12', '1', '0.12']);
  expect(pulse.filter).toBe('none');
  expect(pulse.transform).toBe('none');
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

test('rolagem sobrepõe os sabores enquanto a capa diminui e apaga; subir reverte', async ({ page }) => {
  await openCover(page);
  const cover = page.locator('.landing-scene');
  const catalog = page.locator('.catalog-surface');
  const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
  expect(await page.locator('.landing-track').evaluate(element => getComputedStyle(element).backgroundColor)).toBe('rgba(0, 0, 0, 0)');
  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end * 0.6);
  await expect.poll(() => opacity(cover)).toBeLessThan(0.5);
  expect(await opacity(cover)).toBeGreaterThan(0.1);
  await expect.poll(() => reveal(page)).toBeGreaterThan(0.4);
  expect(await reveal(page)).toBeLessThan(0.9);
  const width = await cover.evaluate(element => element.getBoundingClientRect().width / innerWidth);
  expect(width).toBeLessThan(0.95);
  const catalogTop = await catalog.evaluate(element => element.getBoundingClientRect().top);
  expect(catalogTop).toBeGreaterThanOrEqual(0);
  expect(catalogTop).toBeLessThan(60);
  expect(await page.evaluate(() => Boolean(document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest('.catalog-surface')))).toBe(true);

  await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), end + 200);
  await expect.poll(() => reveal(page)).toBe(1);
  expect(await opacity(cover)).toBe(0);
  expect(await catalog.evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(-200, 0);
  await expect(page.locator('.pizza-card:visible')).toHaveCount(120);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(() => opacity(cover)).toBe(1);
  await expect.poll(() => reveal(page)).toBe(0);
  expect(await catalog.evaluate(element => element.inert)).toBe(true);
});

test.describe('continuidade da animação', () => {
  // Trace snapshots serialize the whole DOM around the click and can stall
  // WebKit's main thread. Keep tracing on the functional tests; timing must
  // be measured without the recorder changing the behavior under test.
  test.use({ trace: 'off' });

  test('botão percorre a transição continuamente, sem reposicionar a lista a cada quadro', async ({ page }, testInfo) => {
    await openCover(page);
    const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
    const recording = page.evaluate(() => new Promise(resolve => {
      const catalog = document.querySelector('.catalog-surface');
      const cover = document.querySelector('.landing-scene');
      const pin = document.querySelector('.landing-pin');
      const frames = [];
      let started = 0;
      // Measure from the real activation, not from Playwright's preparation and
      // actionability waits (which vary considerably in mobile WebKit on CI).
      const deadline = setTimeout(() => resolve(frames), 6000);
      function sample() {
        frames.push({
          time: Math.round(performance.now() - started),
          y: scrollY,
          top: catalog.getBoundingClientRect().top,
          incoming: 1 - Number(getComputedStyle(pin).opacity),
          catalogOpacity: Number(getComputedStyle(catalog).opacity),
          fadeHeight: pin.offsetHeight,
          viewportHeight: innerHeight,
          outgoing: Number(getComputedStyle(cover).opacity),
          transform: getComputedStyle(catalog).transform
        });
        if (performance.now() - started < 1400) requestAnimationFrame(sample);
        else {
          clearTimeout(deadline);
          resolve(frames);
        }
      }
      document.querySelector('.hero-cta').addEventListener('click', () => {
        started = performance.now();
        requestAnimationFrame(sample);
      }, { once: true });
    }));
    await page.getByRole('link', { name: /Conhecer os sabores/ }).click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(end);
    const frames = await recording;
    console.log(JSON.stringify({ project: testInfo.project.name, intermediateFrames: frames.filter(frame => frame.y > 5 && frame.y < end - 5).length, maxFrameGapMs: Math.max(...frames.slice(1).map((frame, index) => frame.time - frames[index].time)) }));
    expect(frames.filter(frame => frame.y > 5 && frame.y < end - 5).length, JSON.stringify(frames)).toBeGreaterThan(3);
    for (const [index, frame] of frames.entries()) {
      expect(frame.transform).toBe('none');
      expect(frame.catalogOpacity).toBe(1);
      expect(frame.fadeHeight).toBeLessThanOrEqual(frame.viewportHeight + 1);
      expect(Math.abs(frame.top - Math.min(0, end - frame.y))).toBeLessThan(2);
      if (!index) continue;
      expect(frame.y).toBeGreaterThanOrEqual(frames[index - 1].y - 1);
      expect(frame.incoming).toBeGreaterThanOrEqual(frames[index - 1].incoming - 0.04);
      expect(frame.outgoing).toBeLessThanOrEqual(frames[index - 1].outgoing + 0.04);
    }
    await expect(page.getByRole('searchbox')).toBeEnabled();
  });
});

test('mudanças de altura não mudam a âncora durante a transição nem ao usar a busca', async ({ page }) => {
  await openCover(page);
  const size = page.viewportSize();
  const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
  const catalog = page.locator('.catalog-surface');
  await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), end * 0.6);
  await expect.poll(() => reveal(page)).toBeGreaterThan(0.4);
  const initialOpacity = await reveal(page);
  for (const height of [size.height - 90, size.height]) {
    await page.setViewportSize({ width: size.width, height });
    expect(await page.locator('#sabores').evaluate(element => element.offsetTop)).toBe(end);
    expect(await catalog.evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(0, 0);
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
  for (const progress of [0.2, 0.4, 0.7, 1, 1.2, 0.7, 0.4, 0]) {
    await page.evaluate(top => scrollTo({ top, behavior: 'instant' }), end * progress);
    const incoming = Math.max(0, Math.min(1, (progress - 0.1) / 0.9));
    const expectedOpacity = incoming * incoming * (3 - 2 * incoming);
    await expect.poll(async () => Math.abs(await reveal(page) - expectedOpacity)).toBeLessThan(0.005);
    const geometry = await page.locator('.catalog-surface').evaluate(element => ({ top: element.getBoundingClientRect().top, transform: getComputedStyle(element).transform }));
    expect(geometry.transform).toBe('none');
    expect(Math.abs(geometry.top - Math.min(0, end * (1 - progress)))).toBeLessThan(2);
  }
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
