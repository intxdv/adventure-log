import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const tempUserData = path.join(os.tmpdir(), 'browser-shot-skills-' + Date.now());
fs.mkdirSync(tempUserData, { recursive: true });

const browser = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=0',
  '--disable-gpu',
  `--user-data-dir=${tempUserData}`,
  'about:blank'
]);

let wsUrl = null;

browser.stderr.on('data', async (chunk) => {
  const text = chunk.toString();
  const match = text.match(/DevTools listening on (ws:\/\/[^\s]+)/);
  if (match && !wsUrl) {
    wsUrl = match[1];
    try {
      await runCDP(wsUrl);
    } catch (err) {
      console.error('CDP Error:', err);
      process.exit(1);
    }
  }
});

async function runCDP(url) {
  const ws = new WebSocket(url);
  let id = 1;
  const callbacks = new Map();

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && callbacks.has(msg.id)) {
      callbacks.get(msg.id)(msg);
      callbacks.delete(msg.id);
    }
  };

  const send = (method, params = {}) => {
    return new Promise((resolve, reject) => {
      const msgId = id++;
      callbacks.set(msgId, (res) => {
        if (res.error) reject(res.error);
        else resolve(res.result);
      });
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });
  };

  await new Promise((r) => (ws.onopen = r));

  const { targetId } = await send('Target.createTarget', { url: 'http://localhost:5173/' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });

  const sendSession = (method, params = {}) => {
    return new Promise((resolve, reject) => {
      const msgId = id++;
      callbacks.set(msgId, (res) => {
        if (res.error) reject(res.error);
        else resolve(res.result);
      });
      ws.send(JSON.stringify({ id: msgId, sessionId, method, params }));
    });
  };

  await sendSession('Page.enable');
  await sendSession('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 950,
    deviceScaleFactor: 2,
    mobile: false
  });

  // Wait for preloader to finish
  await new Promise((r) => setTimeout(r, 4500));

  // Scroll to #arsenal via GSAP and click Tab 03 (Dev Tools)
  await sendSession('Runtime.evaluate', {
    expression: `(() => {
      if (window.gsap) {
        window.gsap.to(window, { scrollTo: '#arsenal', duration: 0 });
      } else {
        const sec = document.querySelector('#arsenal');
        if (sec) sec.scrollIntoView();
      }
      const btns = document.querySelectorAll('.arsenal-tab-btn');
      if (btns && btns.length >= 3) {
        btns[2].click();
      }
      return true;
    })()`
  });

  await new Promise((r) => setTimeout(r, 1200));

  const { data } = await sendSession('Page.captureScreenshot', { format: 'png' });
  const outPath = 'C:\\Users\\ASUS\'\\.gemini\\antigravity\\brain\\911b4412-4670-4c42-a242-940c057b443e\\dev_tools_pillar_updated.png';
  fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  console.log('SUCCESS! Dev Tools screenshot written to:', outPath);

  ws.close();
  browser.kill();
  process.exit(0);
}
