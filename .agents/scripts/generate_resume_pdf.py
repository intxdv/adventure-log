import os
import subprocess
import re

html_content = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Resume - Syafiq Abiyyu Taqi</title>
<style>
  @page {
    size: A4;
    margin: 9.5mm 13mm 9.5mm 13mm;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }
  body {
    font-family: 'Times New Roman', Times, 'Newsreader', Georgia, serif;
    font-size: 10pt;
    line-height: 1.34;
    color: #000000;
    background: #ffffff;
    -webkit-font-smoothing: antialiased;
  }
  .header {
    text-align: center;
    margin-bottom: 6pt;
  }
  .name {
    font-size: 21pt;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 0.5pt;
    line-height: 1.1;
  }
  .contact-line {
    font-size: 9.2pt;
    line-height: 1.35;
    margin-top: 2.5pt;
  }
  .contact-line a {
    color: #000000;
    text-decoration: underline;
  }
  .contact-sep {
    margin: 0 4pt;
    color: #555555;
  }
  .location-line {
    font-size: 8.8pt;
    color: #333333;
    margin-top: 1.5pt;
    margin-bottom: 4.5pt;
  }
  .summary-line {
    font-size: 9.2pt;
    line-height: 1.36;
    text-align: left;
    color: #111111;
  }
  .section {
    margin-top: 8.5pt;
  }
  .section-title {
    font-size: 10.5pt;
    font-weight: bold;
    text-transform: uppercase;
    letter-spacing: 0.4pt;
  }
  .titlerule {
    border-bottom: 0.8pt solid #000000;
    margin-top: 1.5pt;
    margin-bottom: 4pt;
  }
  .entry-header {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: 9.8pt;
    line-height: 1.30;
  }
  .entry-title {
    font-weight: bold;
  }
  .entry-subtitle {
    font-style: italic;
  }
  .entry-date {
    font-size: 9.1pt;
    white-space: nowrap;
  }
  .entry-group {
    margin-bottom: 5.5pt;
  }
  .entry-group:last-child {
    margin-bottom: 0;
  }
  ul {
    margin: 2pt 0 2.5pt 14pt;
    padding: 0;
  }
  li {
    font-size: 9.3pt;
    line-height: 1.32;
    margin-bottom: 1.8pt;
  }
  .skill-line {
    font-size: 9.3pt;
    line-height: 1.35;
    margin-bottom: 2.5pt;
  }
  .skill-label {
    font-weight: bold;
  }
</style>
</head>
<body>

<div class="header">
  <div class="name">Syafiq Abiyyu Taqi</div>
  <div class="contact-line">
    <a href="mailto:selvagant@gmail.com">selvagant@gmail.com</a>
    <span class="contact-sep">|</span>
    <a href="https://linkedin.com/in/syafiq-abiyyu-taqi">linkedin.com/in/syafiq-abiyyu-taqi</a>
    <span class="contact-sep">|</span>
    <a href="https://github.com/intxdv">github.com/intxdv</a>
  </div>
  <div class="location-line">
    Semarang, Central Java, Indonesia
  </div>
  <div class="summary-line">
    Computer Science student at Universitas Diponegoro and software developer working across <b>fullstack web</b>, <b>applied AI</b>, and <b>developer tools</b>, with practical mobile development experience in <b>Flutter and Dart</b>. Builds clean client-server architectures, offline-first mobile systems, and developer extensions.
  </div>
</div>

<div class="section">
  <div class="section-title">Education</div>
  <div class="titlerule"></div>
  <div class="entry-header">
    <span class="entry-title">Universitas Diponegoro</span>
    <span class="entry-date">Semarang, Indonesia</span>
  </div>
  <div class="entry-header">
    <span class="entry-subtitle">Bachelor Degree in Computer Science | GPA: 3.8/4.0</span>
    <span class="entry-date">2023 &ndash; Present</span>
  </div>
  <ul>
    <li>Relevant Coursework: Mobile Application Development, Software Architecture, Database Systems, Computer Networks, Operating Systems, Algorithms &amp; Data Structures.</li>
  </ul>
</div>

<div class="section">
  <div class="section-title">Experience</div>
  <div class="titlerule"></div>
  
  <div class="entry-group">
    <div class="entry-header">
      <span class="entry-title">UP2TI Universitas Diponegoro</span>
      <span class="entry-date">Semarang, Indonesia</span>
    </div>
    <div class="entry-header">
      <span class="entry-subtitle">Mobile Developer (Flutter)</span>
      <span class="entry-date">Jan &ndash; May 2026</span>
    </div>
    <ul>
      <li>Built <em>Lapor FSM</em>, a mobile incident reporting app for students and campus staff to submit facility repair tickets directly to maintenance teams.</li>
      <li>Implemented offline draft caching and local state management so reports submit reliably when campus Wi-Fi drops.</li>
      <li>Integrated authenticated REST APIs with token refresh handling and client-side photo compression.</li>
    </ul>
  </div>

  <div class="entry-group">
    <div class="entry-header">
      <span class="entry-title">DipoFeed (FPP Undip &amp; ACIAR)</span>
      <span class="entry-date">Semarang, Indonesia</span>
    </div>
    <div class="entry-header">
      <span class="entry-subtitle">Mobile Developer (Flutter)</span>
      <span class="entry-date">Mar 2026 &ndash; Present</span>
    </div>
    <ul>
      <li>Built an offline mobile feed calculator for smallholder dairy farmers in Central Java, in partnership with the Australian Centre for International Agricultural Research (ACIAR).</li>
      <li>Implemented cattle feed formulation algorithms using local forage nutritional data, running calculations entirely on-device.</li>
      <li>Designed high-contrast layouts and large touch targets for outdoor sunlight visibility and one-handed field use.</li>
    </ul>
  </div>

  <div class="entry-group">
    <div class="entry-header">
      <span class="entry-title">DBS Foundation Coding Camp</span>
      <span class="entry-date">Remote</span>
    </div>
    <div class="entry-header">
      <span class="entry-subtitle">Front-End &amp; Machine Learning Cohort (AWARE)</span>
      <span class="entry-date">Apr &ndash; Jun 2026</span>
    </div>
    <ul>
      <li>Built a computer vision fatigue screening tool using MediaPipe facial landmarks to track eye (EAR) and mouth (MAR) aspect ratios in real time.</li>
      <li>Ran browser webcam inference with a responsive interface to flag signs of worker drowsiness in under 30 seconds.</li>
    </ul>
  </div>
</div>

<div class="section">
  <div class="section-title">Selected Projects</div>
  <div class="titlerule"></div>

  <div class="entry-group">
    <div class="entry-header">
      <span><span class="entry-title">XHTML Reader Previewer</span> | <span class="entry-subtitle">VS Code &amp; Antigravity Extension</span></span>
      <span class="entry-date">Nov 2026 &ndash; Present</span>
    </div>
    <ul>
      <li>Created an open-source VS Code and Antigravity extension to preview EPUB and XHTML publications directly inside the editor.</li>
      <li>Built continuous vertical scroll and paginated multi-column reading modes with a live table of contents drawer.</li>
      <li>Handled in-memory ZIP extraction with JSZip and anchored footnote popovers with zero runtime dependencies.</li>
    </ul>
  </div>

  <div class="entry-group">
    <div class="entry-header">
      <span><span class="entry-title">NoteCraft</span> | <span class="entry-subtitle">Interactive Music Education Mobile Game</span></span>
      <span class="entry-date">Mar 2026</span>
    </div>
    <ul>
      <li>Developed a Flutter mobile game for ear training with pitch recognition drills and interactive rhythm exercises.</li>
      <li>Implemented low-latency audio playback and touch handling for responsive note feedback across Android devices.</li>
    </ul>
  </div>

  <div class="entry-group">
    <div class="entry-header">
      <span><span class="entry-title">Kagu Voice AI</span> | <span class="entry-subtitle">BYOK Browser Voice Assistant Extension</span></span>
      <span class="entry-date">Aug &ndash; Sep 2026</span>
    </div>
    <ul>
      <li>Built a browser extension for Firefox and Chrome using WXT with a Bring-Your-Own-Key (BYOK) architecture for Gemini Live and OpenAI Whisper APIs.</li>
      <li>Published on Firefox Add-ons with live speech-to-text transcription directly into active web fields and local API key storage.</li>
    </ul>
  </div>
</div>

<div class="section">
  <div class="section-title">Technical Skills &amp; Interests</div>
  <div class="titlerule"></div>
  <div class="skill-line"><span class="skill-label">Languages:</span> TypeScript, Dart, Python, JavaScript, HTML5/CSS3, SQL</div>
  <div class="skill-line"><span class="skill-label">Frameworks &amp; Tooling:</span> Flutter, React, Vite, Elysia (Bun), PostgreSQL, SQLite, WXT (Web Extensions), VS Code Extension API, MediaPipe, GSAP, REST APIs, Git</div>
  <div class="skill-line"><span class="skill-label">Architecture:</span> Clean Architecture, Offline-First Systems, Client-Server Architecture, State Management (BLoC / Riverpod / React Hooks)</div>
  <div class="skill-line"><span class="skill-label">Spoken Languages:</span> Indonesian (Native), English (Professional Working Proficiency)</div>
</div>

</body>
</html>
"""

workspace_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
temp_html = os.path.join(workspace_root, 'adventure-log', 'public', 'resume-temp.html')
output_pdf = os.path.join(workspace_root, 'adventure-log', 'public', 'resume-syafiq-abiyyu-taqi.pdf')

with open(temp_html, 'w', encoding='utf-8') as f:
    f.write(html_content)

edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
user_data = os.path.join(os.environ.get('TEMP', '.'), 'edge-pdf-gen')
cmd = [
    edge,
    '--headless',
    f'--user-data-dir={user_data}',
    '--disable-gpu',
    '--no-pdf-header-footer',
    f'--print-to-pdf={output_pdf}',
    temp_html
]

print("Executing Edge headless to generate PDF...")
proc = subprocess.run(cmd, capture_output=True, text=True)

if os.path.exists(temp_html):
    os.remove(temp_html)

if os.path.exists(output_pdf):
    with open(output_pdf, 'rb') as f:
        pdf_bytes = f.read()
    page_count = len(re.findall(rb'/Type\s*/Page\b', pdf_bytes))
    print(f"SUCCESS: Generated {output_pdf} (size: {len(pdf_bytes)} bytes, PAGES: {page_count})")
else:
    print("FAILED: Output PDF not found. Stderr:", proc.stderr)
