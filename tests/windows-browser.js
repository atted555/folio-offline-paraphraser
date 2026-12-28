'use strict';
// Run on a clean Windows test machine with the matching ChromeDriver / EdgeDriver.
// Only the driver on loopback receives commands. The page opens directly from disk.
const {spawn} = require('node:child_process');
const {join, resolve} = require('node:path');
const {pathToFileURL} = require('node:url');
const {setTimeout: pause} = require('node:timers/promises');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');

const browsers = {
  chrome: ['CHROMEWEBDRIVER', 'chromedriver.exe', 'chrome', 'goog:chromeOptions'],
  edge: ['EDGEWEBDRIVER', 'msedgedriver.exe', 'MicrosoftEdge', 'ms:edgeOptions'],
};

async function check(name) {
  const [directory, binary, browserName, key] = browsers[name];
  const app = resolve(__dirname, '../build/Folio-Offline.html');
  assert.ok(existsSync(app), 'Run node build-web.js first');
  const executable = join(process.env[directory] || '', binary);
  assert.ok(existsSync(executable), 'Set ' + directory + ' to the driver folder');
  const driver = spawn(executable, ['--port=0'], {stdio: ['ignore', 'pipe', 'inherit']});
  let origin, session;
  async function request(route, method = 'GET', body) {
    const response = await fetch(origin + route, {
      method, headers: {'Content-Type':'application/json'},
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(25000), redirect:'error'
    });
    const {value} = await response.json();
    assert.ok(response.ok, value?.message || 'Driver request failed');
    return value;
  }

  try {
    let log = '', error;
    driver.on('error', e => { error = e; });
    driver.stdout.on('data', chunk => { log += chunk.toString(); });
    for (let step = 0; step < 100; step++) {
      if (error) throw error;
      const match = /started successfully on port (\d+)/i.exec(log);
      if (match) { origin = 'http://127.0.0.1:' + match[1]; break; }
      if (driver.exitCode !== null) break;
      await pause(100);
    }
    assert.ok(origin, 'Could not start the local test driver');
    const {sessionId} = await request('/session', 'POST', {capabilities:{alwaysMatch:{
      browserName, [key]: {args:['--headless','--disable-background-networking','--no-first-run']}
    }}});
    session = '/session/' + sessionId;
    const command = (route, body) => request(session+route, 'POST', body);
    const run = script => command('/execute/sync', {script, args:[]});
    await command('/url', {url: pathToFileURL(app).href});
    await command('/window/rect', {width:1280,height:900});
    const result = await run('return (' + smoke.toString() + ')()');
    assert.deepEqual(result, [true,true,true,true,true,true,true,true]);
    const narrow = await run(`return (() => {
      const el = id=>document.getElementById(id);
      el('example').click();
      el('targetWords').value='10'; el('fit').click();
      el('styleCard').open=true;el('theme').value='night';el('theme').dispatchEvent(new Event('change'));
      return el('targetNote').textContent.includes('over') && el('styleRows').children.length>=7
        && document.documentElement.dataset.theme==='night';
    })()`);
    assert.equal(narrow,true,'target, profile and theme');
    for (const width of [320,390,768]) {
      await command('/window/rect',{width,height:800});
      const overflow=await run('return document.documentElement.scrollWidth-innerWidth');
      assert.ok(overflow<=1,'overflow at width '+width);
    }
    console.log(name + ' opened and edited the offline file');
  } finally {
    if (session) await request(session, 'DELETE').catch(() => {});
    driver.kill();
  }
}

function smoke() {
  const el = id => document.getElementById(id);
  const modes = el('modes').children;
  el('example').click();
  const natural = el('output').value.startsWith('We do not need to use every new tool.');
  el('items').children[0].click();
  const highlighted = el('draft').selectionEnd > el('draft').selectionStart;
  modes[2].click();
  const casual = el('output').value.startsWith("We don't need");
  el('tabs').children[2].click();
  el('items').querySelector('input').click();
  const kept = el('output').value.startsWith('In today');
  el('voice').click();
  const voice = el('sheet').open;
  el('cancel').click();
  const fits = document.documentElement.scrollWidth <= innerWidth + 1;
  el('clearAll').click();
  const cleared = !el('draft').value && !el('output').value && el('download').disabled;
  return [location.protocol === 'file:', natural, highlighted, casual, kept, voice, fits, cleared];
}

if (require.main === module) {
  const name = process.argv[2];
  assert.ok(Object.hasOwn(browsers, name), 'Pass chrome or edge');
  check(name).catch(error => { console.error(error.message); process.exitCode = 1; });
}
