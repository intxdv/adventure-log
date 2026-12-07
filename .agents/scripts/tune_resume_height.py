import os
import subprocess
import re

edge = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
user_data = os.path.join(os.environ.get('TEMP', '.'), 'edge-pdf-tune')

def test_config(sec_mt, entry_mb, li_mb, skill_mb, line_h, body_fs):
    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
  @page {{
    size: A4;
    margin: 11mm 13mm 11mm 13mm;
  }}
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  body {{
    font-family: 'Times New Roman', Times, 'Newsreader', Georgia, serif;
    font-size: {body_fs}pt;
    line-height: {line_h};
    color: #000000;
    background: #ffffff;
    -webkit-font-smoothing: antialiased;
  }}
  .header {{ text-align: center; margin-bottom: 9pt; }}
  .name {{ font-size: 22pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.5pt; line-height: 1.1; }}
  .contact-line {{ font-size: 9.5pt; line-height: 1.4; margin-top: 3.5pt; }}
  .contact-line a {{ color: #000000; text-decoration: underline; }}
  .contact-sep {{ margin: 0 4pt; color: #555555; }}
  .location-line {{ font-size: 9.2pt; color: #333333; margin-top: 2.5pt; margin-bottom: 6pt; }}
  .summary-line {{ font-size: 9.6pt; line-height: 1.44; text-align: left; color: #111111; }}
  .section {{ margin-top: {sec_mt}pt; }}
  .section-title {{ font-size: 11pt; font-weight: bold; text-transform: uppercase; letter-spacing: 0.4pt; }}
  .titlerule {{ border-bottom: 0.8pt solid #000000; margin-top: 2pt; margin-bottom: 5.5pt; }}
  .entry-header {{ display: flex; justify-content: space-between; align-items: baseline; font-size: 10.2pt; line-height: 1.34; }}
  .entry-title {{ font-weight: bold; }}
  .entry-subtitle {{ font-style: italic; }}
  .entry-date {{ font-size: 9.5pt; white-space: nowrap; }}
  .entry-group {{ margin-bottom: {entry_mb}pt; }}
  .entry-group:last-child {{ margin-bottom: 0; }}
  ul {{ margin: 2.5pt 0 4pt 15pt; padding: 0; }}
  li {{ font-size: 9.5pt; line-height: 1.36; margin-bottom: {li_mb}pt; }}
  .skill-line {{ font-size: 9.5pt; line-height: 1.42; margin-bottom: {skill_mb}pt; }}
  .skill-label {{ font-weight: bold; }}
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
  <div class="location-line">Semarang, Central Java, Indonesia</div>
  <div class="summary-line">
    Computer Science student at Universitas Diponegoro and software developer focused on <b>mobile engineering</b> (Flutter/Dart), <b>web extensions</b>, and <b>developer tooling</b>. Experienced in building <b>offline-first systems</b>, clean state architectures, and practical tools that solve real operational problems.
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
    <div class="entry-header"><span class="entry-title">UP2TI Universitas Diponegoro</span><span class="entry-date">Semarang, Indonesia</span></div>
    <div class="entry-header"><span class="entry-subtitle">Mobile Developer (Flutter)</span><span class="entry-date">Jan &ndash; Mei 2026</span></div>
    <ul>
      <li>Developed <em>Lapor FSM</em>, a mobile incident reporting app connecting campus students and staff directly with maintenance technicians.</li>
      <li>Built offline-first draft caching and state management so reports submit reliably when campus Wi-Fi drops.</li>
      <li>Integrated authenticated REST APIs with token management and client-side photo compression.</li>
    </ul>
  </div>
  <div class="entry-group">
    <div class="entry-header"><span class="entry-title">DipoFeed &mdash; FPP Undip &amp; ACIAR</span><span class="entry-date">Semarang, Indonesia</span></div>
    <div class="entry-header"><span class="entry-subtitle">Lead Mobile Developer (Flutter)</span><span class="entry-date">Mar 2026 &ndash; Present</span></div>
    <ul>
      <li>Engineered an offline feed calculator for smallholder dairy farmers in partnership with the Australian Centre for International Agricultural Research (ACIAR).</li>
      <li>Implemented client-side least-cost ration balancing algorithms without needing an internet connection.</li>
      <li>Designed high-contrast screens and large touch targets for outdoor sunlight visibility and one-handed use.</li>
    </ul>
  </div>
  <div class="entry-group">
    <div class="entry-header"><span class="entry-title">DBS Foundation Coding Camp</span><span class="entry-date">Remote</span></div>
    <div class="entry-header"><span class="entry-subtitle">Front-End &amp; Machine Learning Cohort (AWARE)</span><span class="entry-date">Apr &ndash; Jun 2026</span></div>
    <ul>
      <li>Built an accessible computer vision web app for municipal waste categorization.</li>
      <li>Integrated browser camera inference workflows with a responsive, lightweight user flow.</li>
    </ul>
  </div>
</div>
<div class="section">
  <div class="section-title">Selected Projects</div>
  <div class="titlerule"></div>
  <div class="entry-group">
    <div class="entry-header"><span><span class="entry-title">XHTML Reader Previewer</span> | <span class="entry-subtitle">VS Code &amp; Antigravity Extension</span></span><span class="entry-date">Nov 2026 &ndash; Present</span></div>
    <ul>
      <li>Authored an open-source VS Code and Antigravity extension for instant EPUB and XHTML publication previewing.</li>
      <li>Built two reading modes: continuous vertical scroll and paginated multi-column book layout with live TOC navigation.</li>
      <li>Handled in-memory ZIP extraction and anchored footnote popovers with zero external runtime dependencies.</li>
    </ul>
  </div>
  <div class="entry-group">
    <div class="entry-header"><span><span class="entry-title">NoteCraft</span> | <span class="entry-subtitle">Interactive Music Education Mobile Game</span></span><span class="entry-date">Mar 2026</span></div>
    <ul>
      <li>Developed an interactive Flutter music education game with real-time pitch feedback and rhythm drills.</li>
      <li>Engineered a low-latency audio synthesis pipeline for fast sound response across Android devices.</li>
    </ul>
  </div>
  <div class="entry-group">
    <div class="entry-header"><span><span class="entry-title">Kagu Voice AI</span> | <span class="entry-subtitle">BYOK Browser Voice Assistant Extension</span></span><span class="entry-date">Agu &ndash; Sep 2026</span></div>
    <ul>
      <li>Created a lightweight browser extension with Bring-Your-Own-Key (BYOK) architecture for Gemini Live and OpenAI Whisper APIs.</li>
      <li>Built voice-to-text input with live transcription and on-device API key storage.</li>
    </ul>
  </div>
</div>
<div class="section">
  <div class="section-title">Technical Skills &amp; Interests</div>
  <div class="titlerule"></div>
  <div class="skill-line"><span class="skill-label">Languages:</span> Dart, TypeScript, JavaScript, HTML5/CSS3, Python, Node.js</div>
  <div class="skill-line"><span class="skill-label">Frameworks &amp; Tooling:</span> Flutter, React, Vite, WXT (Web Extensions), VS Code Extension API, Git, Linux, Hive, SQLite, REST APIs</div>
  <div class="skill-line"><span class="skill-label">Architecture:</span> Clean Architecture, Offline-First Systems, State Management (BLoC / Provider), Progressive Web Apps</div>
  <div class="skill-line"><span class="skill-label">Spoken Languages:</span> Indonesian (Native), English (Professional Working Proficiency)</div>
</div>
</body>
</html>"""

    temp_html = 'd:/Project/Adventure Log Project/adventure-log/public/test-tune.html'
    temp_pdf = 'd:/Project/Adventure Log Project/adventure-log/public/test-tune.pdf'
    with open(temp_html, 'w', encoding='utf-8') as f:
        f.write(html)
    cmd = [edge, '--headless', f'--user-data-dir={user_data}', '--disable-gpu', '--no-pdf-header-footer', f'--print-to-pdf={temp_pdf}', temp_html]
    subprocess.run(cmd, capture_output=True)
    with open(temp_pdf, 'rb') as f:
        pdf_bytes = f.read()
    page_count = len(re.findall(rb'/Type\s*/Page\b', pdf_bytes))
    if os.path.exists(temp_html): os.remove(temp_html)
    if os.path.exists(temp_pdf): os.remove(temp_pdf)
    return page_count

for sec_mt in [12, 11.5, 11, 10.5, 10]:
    for entry_mb in [8, 7.5, 7, 6.5]:
        p = test_config(sec_mt, entry_mb, 2.2, 3.2, 1.36, 10)
        print(f"sec_mt={sec_mt}, entry_mb={entry_mb} => pages={p}")
        if p == 1:
            print(f"MAXIMAL 1-PAGE FILL FOUND: sec_mt={sec_mt}, entry_mb={entry_mb}")
            exit(0)
