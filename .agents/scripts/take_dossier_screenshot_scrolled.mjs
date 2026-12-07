import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browserExe = fs.existsSync(chromePath) ? chromePath : edgePath;

const tempUserData = path.join(os.tmpdir(), 'browser-shot-scrolled-' + Date.now());
fs.mkdirSync(tempUserData, { recursive: true });

const browser = spawn(browserExe, [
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
    width: 1280,
    height: 850,
    deviceScaleFactor: 2,
    mobile: false
  });

  await new Promise((r) => setTimeout(r, 2500));

  await sendSession('Runtime.evaluate', {
    expression: `(() => {
      const btn = document.querySelector('.about-field-brief-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('RESUME'));
      if (btn) btn.click();
      return !!btn;
    })()`
  });

  await new Promise((r) => setTimeout(r, 600));

  // Scroll down to [04] section inside modal body
  await sendSession('Runtime.evaluate', {
    expression: `(() => {
      const titles = Array.from(document.querySelectorAll('.dossier-section-title'));
      const sec4 = titles.find(t => t.textContent.includes('[04]'));
      if (sec4) {
        sec4.scrollIntoView({ block: 'center' });
        return true;
      }
      const body = document.querySelector('.dossier-modal-body');
      if (body) body.scrollTop = 500;
      return !!body;
    })()`
  });

  await new Promise((r) => setTimeout(r, 400));

  const { data } = await sendSession('Page.captureScreenshot', { format: 'png' });

  const outPath = 'C:\\Users\\ASUS\'\\.gemini\\antigravity\\brain\\911b4412-4670-4c42-a242-940c057b443e\\profile_dossier_modal_scrolled.png';
  fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
  console.log('SUCCESS! Scrolled screenshot written to:', outPath);

  ws.close();
  browser.kill();
  process.exit(0);
}
