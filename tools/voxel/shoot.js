// screenshots of the voxel test car: node shoot.js <outdir> [view ...]
const { chromium } = require('playwright');
const VIEWS = {
  front34: { size: [1400, 900], pos: [112, 42, -128], at: [2, 10, 0], fov: 27 },
  rear34: { size: [1400, 900], pos: [-112, 40, 128], at: [-2, 10, 0], fov: 27 },
  side: { size: [1400, 520], ortho: 26, pos: [0, 14.5, 300], at: [0, 14.5, 0] },
  top: { size: [1200, 900], pos: [70, 175, -95], at: [0, 6, 0], fov: 32 },
  front: { size: [900, 600], pos: [330, 16, 0], at: [0, 14, 0], fov: 9, plat: false },
  rear: { size: [900, 600], pos: [-330, 16, 0], at: [0, 14, 0], fov: 9, plat: false },
  small: { size: [700, 450], pos: [112, 42, -128], at: [2, 10, 0], fov: 27 },
  nose: { size: [1200, 800], pos: [120, 30, -62], at: [30, 14, 0], fov: 22 },
  frontlow: { size: [1200, 800], pos: [150, 14, -70], at: [20, 12, 0], fov: 24, keyTurn: 0.3 },
  noseside: { size: [1200, 800], pos: [78, 26, -70], at: [36, 15, -6], fov: 24 },
  noseortho: { size: [1000, 600], ortho: 9, pos: [32, 15, 300], at: [32, 15, 0] },
  wedge: { size: [1180, 560], ortho: 6.5, pos: [37, 16, 300], at: [37, 16, 0] },
  rearhigh: { size: [1200, 800], pos: [-120, 95, 70], at: [-14, 18, 0], fov: 26 },
  roofside: { size: [1200, 600], ortho: 12, pos: [-8, 20, 300], at: [-8, 20, 0] },
  toproof: { size: [1200, 800], pos: [10, 210, -40], at: [0, 10, 0], fov: 28 },
  // cameras fitted to the photos' landmarks (camfit.py): big1 = Commons AE86_前期リア, big2 = the GT-APEX rear
  likebig1: { size: [1280, 947], pos: [-111.7, 34.7, -29.3], at: [1661.0, -209.8, 772.8], fov: 31.7 },
  likebig2: { size: [1280, 960], pos: [-82.6, 31.3, 33.0], at: [40.8, -8.3, -41.3], fov: 36.2 },
  cabin: { size: [1200, 800], pos: [30, 52, -62], at: [-2, 16, 0], fov: 30 },
  // race size (checklist 10): a rival car as big as it is on a phone in a race, ~6 car lengths ahead
  race34: { size: [220, 140], pos: [-150, 40, 110], at: [0, 12, 0], fov: 27 },
  racerear: { size: [220, 140], pos: [-260, 34, 30], at: [0, 12, 0], fov: 20 },
  racefront: { size: [220, 140], pos: [260, 30, -30], at: [0, 12, 0], fov: 20 },
  // the line-up (checklist 13; PAGE=lineup.html MODEL=a.json,b.json): side by side at real size
  lineside: { size: [1600, 560], ortho: 62, pos: [0, 60, 600], at: [0, 34, 0] },
  line34: { size: [1600, 900], pos: [330, 150, 360], at: [0, 10, 0], fov: 34 },
};
(async () => {
  if (process.env.VX) Object.assign(VIEWS, JSON.parse(process.env.VX));
  const out = process.argv[2], names = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(VIEWS);
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const n of names) {
    const [name, paint, flags = ''] = n.split(':'), v = VIEWS[name], wheels = flags.includes('cube');
    const page = await browser.newPage({ viewport: { width: v.size[0], height: v.size[1] }, deviceScaleFactor: 1 });
    page.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
    page.on('pageerror', e => console.log('pageerror:', e.message));
    await page.goto('http://localhost:8271/' + (process.env.PAGE || 'view.html') + (process.env.MODEL ? '?m=' + process.env.MODEL : '') + (process.env.PAINTS ? '&p=' + process.env.PAINTS : '') + (process.env.ROW ? '&row=x' : ''));
    await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
    if (wheels) await page.evaluate(() => window.cubeWheels(true));
    if (flags.includes('night')) await page.evaluate(() => window.setNight(true));
    if (flags.includes('parts')) await page.evaluate(() => window.showParts(true));
    if (paint) await page.evaluate(h => window.paint('#' + h), paint);
    await page.evaluate(v => window.shot(v), v);
    const st = await page.evaluate(() => window.stats);
    await page.screenshot({ path: `${out}/${n.replace(/:/g, '_')}.png` });
    console.log(n, 'tris', st.tris);
    await page.close();
  }
  await browser.close();
})();
