import React from 'react';
import { createPortal } from 'react-dom';
import { sanitizeExternalUrl } from '../data/resume';
import type { ResumeData, ResumeEntry } from '../types';

export interface AtsResumePrintProps {
  data: ResumeData;
}

function findSpecValue(data: ResumeData, keyword: string): string {
  const match = data.specStrip.find((item) =>
    item.label.trim().toLowerCase().includes(keyword.toLowerCase())
  );
  return match?.value.trim() ?? '';
}

const renderAtsEntries = (title: string, entries: ResumeEntry[]) => {
  if (entries.length === 0) return null;
  return (
    <section className="ats-section">
      <h2 className="ats-section-title">{title}</h2>
      {entries.map((entry) => {
        const bullets = entry.bullets.filter((b) => b.trim());
        return (
          <div key={entry.id} className="ats-entry">
            <div className="ats-row">
              <strong className="ats-entry-title">{entry.title}</strong>
              <span className="ats-entry-meta">{entry.location}</span>
            </div>
            <div className="ats-row">
              <span className="ats-entry-subtitle">{entry.subtitle}</span>
              <span className="ats-entry-meta">{entry.period}</span>
            </div>
            {bullets.length > 0 && (
              <ul className="ats-bullets">
                {bullets.map((bullet, idx) => (
                  <li key={idx}>{bullet}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </section>
  );
};

export const AtsResumeSheet: React.FC<{ data: ResumeData }> = ({ data }) => {
  const fullName = findSpecValue(data, 'identity') || 'Syafiq Abiyyu Taqi';
  const location = findSpecValue(data, 'location');
  const email = data.links.email.trim();
  const githubUrl = sanitizeExternalUrl(data.links.githubUrl);
  const linkedinUrl = sanitizeExternalUrl(data.links.linkedinUrl);

  const contactItems = [
    location,
    email,
    githubUrl.replace(/^https?:\/\//, ''),
    linkedinUrl.replace(/^https?:\/\//, ''),
  ].filter(Boolean);

  const visibleSkills = data.skills.filter(
    (group) => group.category.trim() || group.items.trim()
  );

  return (
    <>
      <header className="ats-header">
        <h1 className="ats-name">{fullName}</h1>
        {data.headline.trim() && <p className="ats-headline">{data.headline}</p>}
        {contactItems.length > 0 && (
          <p className="ats-contact">{contactItems.join('  |  ')}</p>
        )}
      </header>

      {data.summary.trim() && (
        <section className="ats-section">
          <h2 className="ats-section-title">PROFESSIONAL SUMMARY</h2>
          <p className="ats-summary">{data.summary}</p>
        </section>
      )}

      {renderAtsEntries('EDUCATION', data.education)}
      {renderAtsEntries('EXPERIENCE', data.experience)}
      {renderAtsEntries('SELECTED PROJECTS', data.projects)}

      {visibleSkills.length > 0 && (
        <section className="ats-section">
          <h2 className="ats-section-title">TECHNICAL SKILLS</h2>
          <ul className="ats-skills-list">
            {visibleSkills.map((group) => (
              <li key={group.id}>
                <strong>{group.category}:</strong> {group.items}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export const AtsResumePrint: React.FC<AtsResumePrintProps> = ({ data }) => {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <article id="ats-resume-print-sheet" className="ats-print-sheet" aria-hidden="true">
      <AtsResumeSheet data={data} />
    </article>,
    document.body
  );
};
