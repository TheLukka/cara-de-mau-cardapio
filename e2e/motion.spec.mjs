import { test, expect } from '@playwright/test';

// Keep timing measurements free of DOM snapshot recording. Functional
// tests retain tracing in catalog.spec.mjs for failure diagnostics.
test.use({ trace: 'off' });

async function openCover(page) {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /Pular abertura/ }).click();
  await expect(page.locator('#launch-screen')).toBeHidden();
}

for (const fallback of [false, true]) {
test(`botão percorre a transição continuamente (${fallback ? 'fallback' : 'nativo'})`, async ({ page }, testInfo) => {
  if (fallback) await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (...args) => args[0].includes('animation-timeline') ? false : supports(...args);
  });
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
      const readingStarted = performance.now();
      const reading = {
        time: Math.round(performance.now() - started),
        y: scrollY,
        top: catalog.getBoundingClientRect().top,
        incoming: 1 - Number(getComputedStyle(pin).opacity),
        catalogOpacity: Number(getComputedStyle(catalog).opacity),
        fadeHeight: pin.offsetHeight,
        viewportHeight: innerHeight,
        outgoing: Number(getComputedStyle(cover).opacity),
        transform: getComputedStyle(catalog).transform
      };
      reading.readCost = performance.now() - readingStarted;
      frames.push(reading);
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
  console.log(JSON.stringify({ project: testInfo.project.name, fallback, intermediateFrames: frames.filter(frame => frame.y > 5 && frame.y < end - 5).length, maxReadCostMs: Math.max(...frames.map(frame => frame.readCost)), maxFrameGapMs: Math.max(...frames.slice(1).map((frame, index) => frame.time - frames[index].time)) }));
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
}

test('amostra leve da rolagem pelo botão sem forçar cálculo de estilo', async ({ page }, testInfo) => {
  await openCover(page);
  const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
  const recording = page.evaluate(() => new Promise(resolve => {
    const frames = [];
    let started;
    function sample() {
      frames.push({ time: Math.round(performance.now() - started), y: scrollY });
      if (performance.now() - started < 1400) requestAnimationFrame(sample);
      else resolve(frames);
    }
    document.querySelector('.hero-cta').addEventListener('click', () => {
      started = performance.now();
      requestAnimationFrame(sample);
    }, { once: true });
  }));
  await page.getByRole('link', { name: /Conhecer os sabores/ }).click();
  const frames = await recording;
  console.log(JSON.stringify({ project: testInfo.project.name, lightweight: true, frames }));
  expect(frames.filter(frame => frame.y > 5 && frame.y < end - 5).length).toBeGreaterThan(3);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(end);
});

test('diagnóstico WebKit: âncora simples, catálogo em fluxo e scroll explícito', async ({ page, browserName }) => {
  test.skip(browserName !== 'webkit', 'Diagnóstico da pausa exclusiva do WebKit');
  for (const variant of ['plain-anchor', 'normal-flow', 'explicit-scroll']) {
    if (variant === 'plain-anchor') {
      await page.setContent('<style>html{scroll-behavior:smooth}body{margin:0}section{height:100vh}</style><section><a class="hero-cta" href="#sabores">Conhecer os sabores</a></section><div id="sabores" tabindex="-1"></div><section>Sabores</section>');
    } else {
      if (variant === 'normal-flow') await page.route('**/motion.js', route => route.abort());
      else await page.unroute('**/motion.js');
      await openCover(page);
    }
    const end = await page.locator('#sabores').evaluate(element => element.offsetTop);
    const recording = page.evaluate(({ variant, end }) => new Promise(resolve => {
      const frames = [];
      let started;
      function sample() {
        frames.push({ time: Math.round(performance.now() - started), y: scrollY });
        if (performance.now() - started < 1000) requestAnimationFrame(sample);
        else resolve({ variant, end, frames });
      }
      const cta = document.querySelector('.hero-cta');
      cta.addEventListener('click', event => {
        if (variant === 'explicit-scroll') {
          event.preventDefault();
          scrollTo({ top: end, behavior: 'smooth' });
        }
        started = performance.now();
        requestAnimationFrame(sample);
      }, { once: true });
    }), { variant, end });
    await page.locator('.hero-cta').click();
    const result = await recording;
    console.log(JSON.stringify({ diagnostic: true, ...result }));
  }
});
