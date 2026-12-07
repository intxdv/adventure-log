import subprocess
import time
import os
import urllib.request

chrome_path = "C:/Program Files/Google/Chrome/Application/chrome.exe"
user_data = "C:/Users/ASUS'/AppData/Local/Google/Chrome/User Data"

# Launch Chrome with debugging port
subprocess.Popen([
    chrome_path,
    "--remote-debugging-port=9222",
    "http://localhost:5173/"
])

for i in range(10):
    time.sleep(0.5)
    try:
        req = urllib.request.urlopen("http://127.0.0.1:9222/json/version", timeout=1)
        if req.getcode() == 200:
            print("Chrome CDP ready!")
            break
    except Exception as e:
        pass
else:
    print("CDP timeout")

port_file = os.path.join(user_data, "DevToolsActivePort")
print("Port file exists:", os.path.exists(port_file))
