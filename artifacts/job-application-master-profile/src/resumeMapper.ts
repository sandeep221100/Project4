import { AlignmentType, Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import jsPDF from 'jspdf';
import {
  defaultResumeSettings,
  mapMasterProfileToResumeDocument,
  resumeSections,
  resumeEntryDisplayValues,
  type ResumeDocument,
  type ResumeEducation,
  type ResumeEntry,
  type ResumeExperience,
  type ResumeSectionEntry,
  type ResumeSectionKey,
  type ResumeSection,
  type ResumeAdditionalSection,
  type ResumeHeader,
  type ResumeSettings,
  type ResumeTemplate,
  type ResumeLength,
  type DateFormat,
} from './resumeDocument';
import type { MasterProfile } from './masterProfile';

// Compatibility facade: existing callers can keep importing from resumeMapper.
export type {
  ResumeDocument,
  ResumeEducation,
  ResumeEntry,
  ResumeExperience,
  ResumeSectionEntry,
  ResumeSectionKey,
  ResumeSection,
  ResumeAdditionalSection,
  ResumeHeader,
  ResumeSettings,
  ResumeTemplate,
  ResumeLength,
  DateFormat,
};
export { defaultResumeSettings, mapMasterProfileToResumeDocument, resumeSections, resumeEntryDisplayValues };

/** Backward-compatible name for the canonical MasterProfile -> ResumeDocument projection. */
export function mapResume(profile: MasterProfile, settings: ResumeSettings): ResumeDocument {
  return mapMasterProfileToResumeDocument(profile, settings);
}

export function downloadResumePdf(doc: ResumeDocument, mode: 'resume' | 'cv', settings: ResumeSettings): void {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const sections = resumeSections(doc, mode, settings.length);
  const margin = 17;
  const contentWidth = 210 - margin * 2;
  const bottom = 283;
  const accent = settings.template === 'modern' ? '#176b87' : '#202020';
  let page = 1;
  let y = 16;
  const addFooter = () => {
    pdf.setDrawColor('#d0d0d0');
    pdf.line(margin, 287, 210 - margin, 287);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.setTextColor('#666666');
    pdf.text(`${mode === 'cv' ? 'Professional CV' : 'Professional Resume'} · ${page}`, 210 - margin, 291, { align: 'right' });
  };
  const nextPage = () => {
    addFooter();
    pdf.addPage();
    page += 1;
    y = 16;
  };
  const ensureSpace = (height: number) => {
    if (y + height > bottom && y > 16) nextPage();
  };
  const writeHeader = () => {
    pdf.setTextColor('#202020');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(19);
    pdf.text(doc.header.name || 'Resume', 105, y, { align: 'center' });
    y += 8;
    if (doc.header.targetTitle) {
      pdf.setTextColor(accent);
      pdf.setFontSize(10.5);
      pdf.text(doc.header.targetTitle, 105, y, { align: 'center' });
      y += 5;
    }
    const contact = [...doc.header.contact, ...doc.header.links].join('  |  ');
    if (contact) {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor('#666666');
      pdf.setFontSize(8.5);
      const lines = pdf.splitTextToSize(contact, contentWidth);
      pdf.text(lines, 105, y, { align: 'center' });
      y += lines.length * 3.8 + 2;
    }
    pdf.setDrawColor('#c8c8c8');
    pdf.line(margin, y, 210 - margin, y);
    y += 6;
  };
  const writeSectionTitle = (title: string) => {
    ensureSpace(8);
    pdf.setTextColor(accent);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.text(title.toUpperCase(), margin, y);
    y += 2;
    pdf.setDrawColor('#c8c8c8');
    pdf.line(margin, y, 210 - margin, y);
    y += 4;
  };
  const entryHeight = (entry: ResumeSectionEntry) => {
    const details = 'details' in entry ? entry.details : [];
    return 8 + details.reduce((sum, detail) => sum + pdf.splitTextToSize(detail, contentWidth - 5).length * 3.8 + 1.2, 0);
  };
  const writeEntry = (entry: ResumeSectionEntry) => {
    ensureSpace(entryHeight(entry));
    pdf.setTextColor('#202020');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9.5);
    pdf.text(entryTitleForExport(entry), margin, y);
    const dates = entryDatesForExport(entry);
    if (dates) {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor('#666666');
      pdf.setFontSize(8.5);
      pdf.text(dates, 210 - margin, y, { align: 'right' });
    }
    y += 4;
    const subline = entrySubtitleForExport(entry);
    if (subline) {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor('#666666');
      pdf.setFontSize(8.5);
      pdf.text(subline, margin, y);
      y += 3.8;
    }
    entry.details.forEach((detail) => {
      pdf.setTextColor('#202020');
      pdf.setFontSize(8.8);
      const lines = pdf.splitTextToSize(detail, contentWidth - 5);
      pdf.text('•', margin + 1, y);
      pdf.text(lines, margin + 5, y);
      y += lines.length * 3.8 + 1.2;
    });
    y += 2.2;
  };

  writeHeader();
  if (doc.summary) {
    const summaryLines = pdf.splitTextToSize(doc.summary, contentWidth);
    ensureSpace(10 + summaryLines.length * 4);
    writeSectionTitle('Professional Summary');
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor('#202020');
    pdf.setFontSize(9.5);
    pdf.text(summaryLines, margin, y);
    y += summaryLines.length * 4 + 3;
  }
  sections.forEach((section) => {
    ensureSpace(8 + (section.entries[0] ? entryHeight(section.entries[0]) : 0));
    writeSectionTitle(section.title);
    section.entries.forEach(writeEntry);
  });
  addFooter();
  pdf.save(`${mode === 'cv' ? 'professional_cv' : 'professional_resume'}.pdf`);
}

function entryTitleForExport(entry: ResumeSectionEntry): string {
  return 'employer' in entry ? entry.employer || entry.title : 'institution' in entry ? entry.institution || entry.qualification : entry.title;
}

function entrySubtitleForExport(entry: ResumeSectionEntry): string {
  if ('employer' in entry) return [entry.title, entry.location].filter(Boolean).join(' · ');
  if ('institution' in entry) return [entry.qualification, entry.location].filter(Boolean).join(' · ');
  return [entry.subtitle, entry.url].filter(Boolean).join(' · ');
}

function entryDatesForExport(entry: ResumeSectionEntry): string {
  return entry.dates ?? '';
}

export async function downloadResumeDocx(doc: ResumeDocument, mode: 'resume' | 'cv', settings: ResumeSettings): Promise<void> {
  const children: Paragraph[] = [];
  if (doc.header.name) children.push(new Paragraph({ text: doc.header.name, heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, spacing: { after: 80 } }));
  if (doc.header.targetTitle) children.push(new Paragraph({ children: [new TextRun({ text: doc.header.targetTitle, bold: true })], alignment: AlignmentType.CENTER, spacing: { after: 80 } }));
  if (doc.header.contact.length || doc.header.links.length) {
    children.push(new Paragraph({ text: [...doc.header.contact, ...doc.header.links].join(' | '), alignment: AlignmentType.CENTER, spacing: { after: 180 } }));
  }
  if (doc.summary) {
    children.push(new Paragraph({ text: 'PROFESSIONAL SUMMARY', heading: HeadingLevel.HEADING_1, keepNext: true, spacing: { before: 120, after: 60 } }));
    children.push(new Paragraph({ text: doc.summary, spacing: { after: 120 }, keepNext: true }));
  }
  resumeSections(doc, mode, settings.length).forEach((section) => {
    children.push(new Paragraph({ text: section.title, heading: HeadingLevel.HEADING_1, keepNext: true, spacing: { before: 140, after: 60 } }));
    section.entries.forEach((entry) => {
      const heading = entryTitleForExport(entry);
      const meta = entrySubtitleForExport(entry);
      const dates = entryDatesForExport(entry);
      if (heading) {
        children.push(new Paragraph({
          children: [
            new TextRun({ text: heading, bold: true }),
            new TextRun({ text: meta ? ` — ${meta}` : '' }),
            new TextRun({ text: dates ? `\t${dates}` : '' }),
          ],
          keepNext: entry.details.length > 0,
          spacing: { after: 30 },
          tabStops: dates ? [{ type: 'right', position: 9000 }] : undefined,
        }));
      }
      entry.details.filter(Boolean).forEach((detail, index) => children.push(new Paragraph({ text: detail, bullet: { level: 0 }, keepNext: index < entry.details.length - 1, spacing: { after: 20 } })));
    });
  });
  const blob = await Packer.toBlob(new Document({ sections: [{ properties: { page: { margin: { top: 850, right: 960, bottom: 850, left: 960 } } }, children }] }));
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${mode === 'cv' ? 'professional_cv' : 'professional_resume'}.docx`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
