// load the game's logic in node from a www tree
const W = (process.env.WWW || require('path').resolve(__dirname, '../../../www')) + '/js/';
global.window = global;
for (const f of ['data.js', 'parts.js', 'physics.js', 'game.js', 'rivals.js', 'career.js', 'circuit.js', 'tracks.js', 'tracks2.js', 'drive.js']) require(W + f);
module.exports = globalThis.DR;
