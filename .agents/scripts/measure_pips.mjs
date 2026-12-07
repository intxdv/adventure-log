import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const tempUserData = path.join(os.tmpdir(), 'debug-pip-' + Date.now());
fs.mkdirSync(tempUserData, { recursive: true });

const browser = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=0',
  '--disable-gpu',
  '--window-size=1440,900',
  `--user-data-dir=${tempUserData}`,
  'about:blank'
]);

let wsUrl = null;
browser.stderr.on('data', async (chunk) => {
  const m = chunk.toString().match(/DevTools listening on (ws:\/\/[^\s]+)/);
  if (m && !wsUrl) {
    wsUrl = m[1];
    const ws = new WebSocket(wsUrl);
    let id = 1;
    const callbacks = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (msg.id && callbacks.has(msg.id)) { callbacks.get(msg.id)(msg); callbacks.delete(msg.id); }
    };
    const send = (method, params = {}) => new Promise((resolve) => {
      const msgId = id++;
      callbacks.set(msgId, (res) => resolve(res.result));
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
    await new Promise(r => ws.onopen = r);
    const { targetId } = await send('Target.createTarget', { url: 'http://localhost:5173/' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const sendSession = (method, params = {}) => new Promise((resolve) => {
      const msgId = id++;
      callbacks.set(msgId, (res) => resolve(res.result));
      ws.send(JSON.stringify({ id: msgId, sessionId, method, params }));
    });
    await sendSession('Page.enable');
    await new Promise(r => setTimeout(r, 2500));
    const evalRes = await sendSession('Runtime.evaluate', {
      expression: `(() => {
        const spine = document.querySelector('.tactical-nav-spine');
        const svg = document.querySelector('.tactical-spine-svg');
        const pips = Array.from(document.querySelectorAll('.tactical-nav-pip'));
        const spineRect = spine.getBoundingClientRect();
        const svgRect = svg.getBoundingClientRect();
        const pipsInfo = pips.map((p, idx) => {
          const r = p.getBoundingClientRect();
          return {
            idx,
            left: r.left,
            right: r.right,
            width: r.width,
            centerX: r.left + r.width / 2,
            relativeToSpineRight: spineRect.right - (r.left + r.width / 2),
            relativeToSvgLeft: (r.left + r.width / 2) - svgRect.left
          };
        });
        return {
          spineRight: spineRect.right,
          svgLeft: svgRect.left,
          svgRight: svgRect.right,
          svgWidth: svgRect.width,
          pipsInfo
        };
      })()`,
      returnByValue: true
    });
    console.log(JSON.stringify(evalRes.result.value, null, 2));
    ws.close();
    browser.kill();
    process.exit(0);
  }
});
