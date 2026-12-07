import subprocess
import os
import re

py_path = "d:/Project/Adventure Log Project/.agents/scripts/generate_resume_pdf.py"
with open(py_path, 'r', encoding='utf-8') as f:
    code = f.read()

m = re.search(r'html_content = """(.*?)"""', code, re.DOTALL)
if m:
    html = m.group(1)
    
    # Inject screen styling so the preview reflects the physical A4 sheet with border
    preview_style = """
    <style>
      @media screen {
        html {
          background: #333333;
          display: flex;
          justify-content: center;
          padding: 20px 0;
        }
        body {
          width: 210mm;
          height: 297mm;
          max-height: 297mm;
          padding: 12mm 14mm 12mm 14mm;
          background: #ffffff;
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
          overflow: hidden;
        }
      }
    </style>
    """
    html = html.replace('</head>', f'{preview_style}</head>')
    
    temp_html = "d:/Project/Adventure Log Project/adventure-log/public/resume-preview.html"
    with open(temp_html, 'w', encoding='utf-8') as f:
        f.write(html)
    
    edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
    out_png = "C:/Users/ASUS'/.gemini/antigravity/brain/911b4412-4670-4c42-a242-940c057b443e/resume_pdf_1page_preview.png"
    user_data = os.path.join(os.environ['TEMP'], 'edge-preview-gen')
    cmd = [
        edge,
        '--headless=new',
        f'--user-data-dir={user_data}',
        '--disable-gpu',
        '--window-size=950,1320',
        f'--screenshot={out_png}',
        'file:///' + temp_html.replace('\\', '/')
    ]
    subprocess.run(cmd, check=True)
    if os.path.exists(temp_html):
        os.remove(temp_html)
    print("Preview generated:", os.path.exists(out_png))
