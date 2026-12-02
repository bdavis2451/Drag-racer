// load the game's core modules headless (no DOM)
const path = require('path');
const W = process.env.WWW ? process.env.WWW + '/js/' : require('path').resolve(__dirname, '../../../www/js') + '/';
global.window = global; global.document = undefined;
module.exports = function (extra) {
  for (const f of ['data.js', 'parts.js', 'physics.js', 'game.js', 'rivals.js', 'career.js'].concat(extra || [])) require(W + f);
  const DR = globalThis.DR; DR.Game.state = DR.Game.defaults();
  return DR;
};
