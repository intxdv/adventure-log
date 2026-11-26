import React from 'react';
import { createPortal } from 'react-dom';
import { sanitizeExternalUrl } from '../data/resume';
import type { ResumeData } from '../types';

export interface AtsResumePrintProps {
  data: ResumeData;
}

function findSpecValue(data: ResumeData, keyword: string): string {
  const match = data.specStrip.find((item) =>
    item.label.trim().toLowerCase().includes(keyword.toLowerCase())
  );
  return match?.value.trim() ?? '';
}

export const AtsResumePrint: React.FC<AtsResumePrintProps> = ({ data }) => {
  if (typeof document === 'undefined') return null;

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

  return createPortal(
    <article id="ats-resume-print-sheet" className="ats-print-sheet" aria-hidden="true">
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

      {data.education.length > 0 && (
        <section className="ats-section">
          <h2 className="ats-section-title">EDUCATION</h2>
          {data.education.map((entry) => (
            <div key={entry.id} className="ats-entry">
              <div className="ats-row">
                <strong className="ats-entry-title">{entry.title}</strong>
                <span className="ats-entry-meta">{entry.location}</span>
              </div>
              <div className="ats-row">
                <span className="ats-entry-subtitle">{entry.subtitle}</span>
                <span className="ats-entry-meta">{entry.period}</span>
              </div>
              {entry.bullets.filter((b) => b.trim()).length > 0 && (
                <ul className="ats-bullets">
                  {entry.bullets
                    .filter((b) => b.trim())
                    .map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {data.experience.length > 0 && (
        <section className="ats-section">
          <h2 className="ats-section-title">EXPERIENCE</h2>
          {data.experience.map((entry) => (
            <div key={entry.id} className="ats-entry">
              <div className="ats-row">
                <strong className="ats-entry-title">{entry.title}</strong>
                <span className="ats-entry-meta">{entry.location}</span>
              </div>
              <div className="ats-row">
                <span className="ats-entry-subtitle">{entry.subtitle}</span>
                <span className="ats-entry-meta">{entry.period}</span>
              </div>
              {entry.bullets.filter((b) => b.trim()).length > 0 && (
                <ul className="ats-bullets">
                  {entry.bullets
                    .filter((b) => b.trim())
                    .map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {data.projects.length > 0 && (
        <section className="ats-section">
          <h2 className="ats-section-title">SELECTED PROJECTS</h2>
          {data.projects.map((entry) => (
            <div key={entry.id} className="ats-entry">
              <div className="ats-row">
                <strong className="ats-entry-title">{entry.title}</strong>
                <span className="ats-entry-meta">{entry.location}</span>
              </div>
              <div className="ats-row">
                <span className="ats-entry-subtitle">{entry.subtitle}</span>
                <span className="ats-entry-meta">{entry.period}</span>
              </div>
              {entry.bullets.filter((b) => b.trim()).length > 0 && (
                <ul className="ats-bullets">
                  {entry.bullets
                    .filter((b) => b.trim())
                    .map((bullet, idx) => (
                      <li key={idx}>{bullet}</li>
                    ))}
                </ul>
              )}
            </div>
          ))}
        </section>
      )}

      {data.skills.length > 0 && (
        <section className="ats-section">
          <h2 className="ats-section-title">TECHNICAL SKILLS</h2>
          <ul className="ats-skills-list">
            {data.skills
              .filter((group) => group.category.trim() || group.items.trim())
              .map((group) => (
                <li key={group.id}>
                  <strong>{group.category}:</strong> {group.items}
                </li>
              ))}
          </ul>
        </section>
      )}
    </article>,
    document.body
  );
};
