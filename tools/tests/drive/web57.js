// project helpers: Settings shows the build; Bug report copies build + device + save; Restore takes a bug report
const { chromium } = require('playwright');
const PORT = process.env.PORT || 8131;
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, permissions: ['clipboard-read', 'clipboard-write'] }); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text()); });
  await p.goto('http://localhost:' + PORT + '/index.html?noframe=1'); await p.waitForTimeout(1500);
  await p.evaluate(() => { const G = DR.Game; localStorage.clear(); G.newGame('fox'); G.state.tutorial = 'done'; G.state.tips = { done: true }; G.state.money = 12345; G.save(); });
  await p.reload(); await p.waitForTimeout(1500);
  // a published build's stamp, as the workflow writes it
  await p.evaluate(() => { DR.BUILD = { sha: 'abc1234', date: '2026-12-02T02:25:50+00:00' }; document.querySelectorAll('.phonenote').forEach(n => n.remove()); DR.UI.show(DR.UI.Settings, DR.UI.Garage); });
  await p.waitForTimeout(400);
  console.log('build line:', await p.evaluate(() => { const it = document.querySelector('.buildline'); it.scrollIntoView(); return it.textContent; }));
  await p.screenshot({ path: 'shots/help_settings_bottom.png' });
  console.log('local copy:', await p.evaluate(() => { DR.BUILD = { sha: '', date: '' }; return DR.UI.buildText(); }));
  await p.evaluate(() => { DR.BUILD = { sha: 'abc1234', date: '2026-12-02T02:25:50+00:00' }; });
  // Bug report: copy
  await p.evaluate(() => { const it = [...document.querySelectorAll('.item')].find(x => /Bug report/.test(x.textContent)); it.scrollIntoView(); it.querySelector('button').click(); });
  await p.waitForTimeout(500);
  const clip = await p.evaluate(() => navigator.clipboard.readText());
  console.log('toast:', await p.evaluate(() => document.getElementById('toast').textContent));
  console.log('report head:\n' + clip.split('\n').slice(0, 6).join('\n'));
  console.log('report size', Math.round(clip.length / 1024) + ' KB');
  await p.screenshot({ path: 'shots/help_settings_bug.png' });
  // Restore save from the whole report: money changed, then back
  const r = await p.evaluate(t => { const G = DR.Game; G.state.money = 1; G.save(); const w = G.importSave(t); return { w: w, money: G.state.money }; }, clip);
  console.log('restore from report:', JSON.stringify(r));
  console.log('restore junk:', await p.evaluate(() => DR.Game.importSave('hello { not a save }')), '| plain save still ok:', JSON.stringify(await p.evaluate(() => DR.Game.importSave(DR.Game.exportSave()))));
  // Back up save still copies
  await p.evaluate(() => { DR.UI.show(DR.UI.Settings, DR.UI.Garage); }); await p.waitForTimeout(300);
  await p.evaluate(() => { const it = [...document.querySelectorAll('.item')].find(x => /Back up save/.test(x.textContent)); it.querySelector('button').click(); });
  await p.waitForTimeout(400);
  console.log('backup toast:', await p.evaluate(() => document.getElementById('toast').textContent), '| clip is a save:', await p.evaluate(async () => { const t = await navigator.clipboard.readText(); return t[0] === '{'; }));
  console.log('errors:', errs.join(' | ') || 'none'); await b.close();
})();
