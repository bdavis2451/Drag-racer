// the career modules headless, with the ladder (roster from argv or the repo)
const W = process.env.WWW ? process.env.WWW + '/js/' : require('path').resolve(__dirname, '../../../www/js') + '/';
global.window = global;
module.exports = function (rosterPath) {
  for (const f of ['data.js', 'parts.js', 'physics.js', 'game.js', 'rivals.js', 'career.js', 'season.js']) require(W + f);
  require(rosterPath || (W + 'roster.js'));
  require(W + 'ladder.js');
  const DR = globalThis.DR; DR.SCHED_OFF = true;
  DR.Game.state = DR.Game.defaults();
  DR.Game.save = function () {};
  DR.evSlot = function (ev) { return ev.ladder ? DR.themeById(ev.type).slot : 'king'; };
  DR.slotName = function (s) { return s; };
  DR.Race = { SURF_BASE: { prep: 1, noprep: 0.92, street: 0.85 } };
  return DR;
};
