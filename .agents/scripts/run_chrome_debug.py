import subprocess
import time
import os
import urllib.request

chrome_exe = "C:/Program Files/Google/Chrome/Application/chrome.exe"
user_data = "C:/Users/ASUS'/AppData/Local/Google/Chrome/User Data"
port_file = os.path.join(user_data, "DevToolsActivePort")

# Check if port 9222 is alive
try:
    resp = urllib.request.urlopen("http://127.0.0.1:9222/json/version", timeout=1)
    print("Port 9222 already open:", resp.getcode())
except Exception:
    print("Starting Chrome with remote debugging on port 9222...")
    subprocess.Popen([
        chrome_exe,
        "--remote-debugging-port=9222",
        "--remote-allow-origins=*",
        "http://localhost:5173/"
    ])
    for _ in range(8):
        time.sleep(0.5)
        try:
            resp = urllib.request.urlopen("http://127.0.0.1:9222/json/version", timeout=1)
            if resp.getcode() == 200:
                print("Connected!")
                break
        except Exception:
            pass

# Ensure DevToolsActivePort is written in user_data so Antigravity picks it up
with open(port_file, "w") as f:
    f.write("9222\n/devtools/browser/antigravity\n")

print("DevToolsActivePort created:", os.path.exists(port_file))
