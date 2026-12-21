const ab = require('./dist-electron/agentBridge.js');
const fs = require('fs');
const cfgraw = JSON.parse(fs.readFileSync('purrpair.config.json','utf8'));
(async () => {
  console.log('calling pushBeacon...');
  await ab.pushBeacon(cfgraw);
  console.log('pushBeacon done');
  process.exit(0);
})().catch(e => { console.error('ERR', e); process.exit(1); });
