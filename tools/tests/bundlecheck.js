const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 860, height: 420 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body>' + require('fs').readFileSync(process.argv[2], 'utf8') + '</body></html>';
  await p.setContent(html, { waitUntil: 'load' }); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => ({ stages: DR.STAGES.length, ev: DR.STAGES[0].events.length, roster: DR.ROSTER.length, pit: typeof DR.UI.Pit }));
  console.log(JSON.stringify(r), errs.length ? errs.slice(0, 5) : 'no errors'); await b.close();
})();
