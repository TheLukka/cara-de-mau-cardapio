import { test } from '@playwright/test';
test.use({ trace: 'off' });
test.skip(({ browserName }) => browserName !== 'webkit', 'Diagnóstico da lentidão específica no WebKit.');
const variants = {
  baseline: '',
  'no-photo': '.hero-photo{display:none!important}',
  'no-cover-motion': '.landing-scene,.landing-scene .scene-motion{animation:none!important;transform:none!important}',
  'no-menu-paint': '.catalog-window{visibility:hidden!important}',
  'no-menu-list': '.pizza-grid{display:none!important}',
  'all-composited': '.scene-ready .scene-motion{will-change:transform,opacity!important}',
};
for (const [variant, css] of Object.entries(variants)) {
  test(variant, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button',{name:/Pular abertura/}).click();
    await page.locator('#launch-screen').waitFor({state:'hidden'});
    if(css) await page.addStyleTag({content:css});
    const recording = page.evaluate(() => new Promise(resolve => {
      const frames=[];
      document.querySelector('.hero-cta').addEventListener('click',()=>{
        const start=performance.now();
        const sample=()=>{
          frames.push({t:Math.round(performance.now()-start),y:scrollY});
          if(performance.now()-start<1500) requestAnimationFrame(sample);
          else resolve({native:document.documentElement.classList.contains('scene-native'),end:document.querySelector('#sabores').offsetTop,frames});
        };
        requestAnimationFrame(sample);
      },{once:true});
    }));
    await page.getByRole('link',{name:/Conhecer os sabores/}).click();
    const result=await recording;
    console.log(JSON.stringify({variant,native:result.native,intermediate:result.frames.filter(f=>f.y>5&&f.y<result.end-5).length,maxGap:Math.max(...result.frames.slice(1).map((f,i)=>f.t-result.frames[i].t)),frames:result.frames.length<20?result.frames:undefined}));
  });
}
