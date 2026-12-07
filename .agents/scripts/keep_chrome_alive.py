import subprocess
import time
import os
import urllib.request
import json

chrome_exe = "C:/Program Files/Google/Chrome/Application/chrome.exe"
tmp_profile = os.path.join(os.environ['TEMP'], 'chrome-debug-subagent')
target_file = os.path.join(os.environ['LOCALAPPDATA'], 'Google', 'Chrome', 'User Data', 'DevToolsActivePort')

DETACHED_PROCESS = 0x00000008
CREATE_NEW_PROCESS_GROUP = 0x00000200

# Start Chrome completely detached from this script
p = subprocess.Popen([
    chrome_exe,
    "--remote-debugging-port=9222",
    f"--user-data-dir={tmp_profile}",
    "--remote-allow-origins=*",
    "http://localhost:5173/"
], creationflags=DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP)

for _ in range(20):
    time.sleep(0.3)
    try:
        resp = urllib.request.urlopen("http://127.0.0.1:9222/json/version", timeout=1)
        data = json.loads(resp.read().decode())
        ws_url = data['webSocketDebuggerUrl']
        ws_path = ws_url.split(':9222')[-1]
        with open(target_file, 'w', encoding='utf-8') as f:
            f.write(f"9222\n{ws_path}\n")
        print("SUCCESS! Chrome running and DevToolsActivePort linked:", ws_path)
        break
    except Exception as e:
        pass
else:
    print("Failed to initialize Chrome CDP")
