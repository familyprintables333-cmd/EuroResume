import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { WordTemplate } from '../data/wordTemplates';

function run(text: string, t: WordTemplate, opts: { size?: number; bold?: boolean; color?: string; italic?: boolean } = {}) {
  return new TextRun({
    text,
    font: t.font,
    size: opts.size ?? 22,
    bold: opts.bold,
    italics: opts.italic,
    color: opts.color ?? '1F2937',
  });
}

function para(text: string, t: WordTemplate, opts: Parameters<typeof run>[2] & { align?: (typeof AlignmentType)[keyof typeof AlignmentType]; after?: number; before?: number } = {}) {
  return new Paragraph({
    alignment: opts.align,
    spacing: { after: opts.after ?? 80, before: opts.before ?? 0 },
    children: [run(text, t, opts)],
  });
}

function heading(text: string, t: WordTemplate) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 260, after: 100 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: t.accent } },
    children: [run(text.toUpperCase(), t, { size: 24, bold: true, color: t.primary })],
  });
}

function bullet(text: string, t: WordTemplate) {
  return new Paragraph({ bullet: { level: 0 }, spacing: { after: 60 }, children: [run(text, t)] });
}

function headerBlock(t: WordTemplate): Paragraph[] {
  const centered = t.layout === 'centered';
  const align = centered ? AlignmentType.CENTER : AlignmentType.LEFT;
  const namePara = new Paragraph({
    alignment: align,
    spacing: { after: 40 },
    shading: t.layout === 'topbar' || t.layout === 'bold' ? { type: ShadingType.CLEAR, fill: t.primary } : undefined,
    children: [
      run('Your Name', t, {
        size: t.layout === 'bold' ? 44 : 38,
        bold: true,
        color: t.layout === 'topbar' || t.layout === 'bold' ? 'FFFFFF' : t.primary,
      }),
    ],
  });
  const titleColor = t.layout === 'topbar' || t.layout === 'bold' ? 'FFFFFF' : t.accent;
  const titlePara = new Paragraph({
    alignment: align,
    spacing: { after: 60 },
    shading: t.layout === 'topbar' || t.layout === 'bold' ? { type: ShadingType.CLEAR, fill: t.primary } : undefined,
    children: [run('Your Job Title', t, { size: 26, bold: true, color: titleColor })],
  });
  const contact = para('City, Country  |  your.email@example.com  |  +00 000 0000000  |  linkedin.com/in/yourname', t, {
    size: 20,
    align,
    after: 160,
    color: '475569',
  });
  return [namePara, titlePara, contact];
}

function mainSections(t: WordTemplate, includeSkillsLanguages = true): Paragraph[] {
  return [
    heading('Professional Summary', t),
    para(
      'Write two or three sentences about your experience, strongest skills and the role you are applying for. Keep it honest, specific and tailored to the job description.',
      t,
    ),
    heading('Work Experience', t),
    para('Job Title — Company Name, City', t, { bold: true, color: t.primary, after: 20 }),
    para('Month Year – Month Year', t, { size: 20, italic: true, color: '64748B', after: 60 }),
    bullet('Describe a key responsibility and the result you achieved, with numbers where possible.', t),
    bullet('Add another achievement that shows skills the employer is looking for.', t),
    bullet('Mention tools, systems or methods you used in this role.', t),
    para('Previous Job Title — Company Name, City', t, { bold: true, color: t.primary, before: 140, after: 20 }),
    para('Month Year – Month Year', t, { size: 20, italic: true, color: '64748B', after: 60 }),
    bullet('Summarise your main duties and one clear achievement.', t),
    heading('Education', t),
    para('Degree or Qualification — University / School Name', t, { bold: true, color: t.primary, after: 20 }),
    para('Year – Year  |  City, Country', t, { size: 20, italic: true, color: '64748B' }),
    ...(includeSkillsLanguages ? [heading('Skills', t),
    bullet('Skill one  •  Skill two  •  Skill three  •  Skill four', t),
    bullet('Software / tools: list the programmes you can use confidently.', t),
    heading('Languages', t),
    para('English — Fluent (C1)   |   Your Language — Native   |   Other Language — Basic (A2)', t)] : []),
    heading('Certifications', t),
    bullet('Certification name — Awarding body, Year', t),
    heading('Interests', t),
    para('Add one or two genuine interests that show teamwork, discipline or creativity.', t),
  ];
}

function sidebarDocument(t: WordTemplate): (Paragraph | Table)[] {
  const sideCell = new TableCell({
    width: { size: 32, type: WidthType.PERCENTAGE },
    shading: { type: ShadingType.CLEAR, fill: t.primary },
    children: [
      para('Your Name', t, { size: 34, bold: true, color: 'FFFFFF', after: 40 }),
      para('Your Job Title', t, { size: 24, bold: true, color: t.accent, after: 200 }),
      para('CONTACT', t, { size: 22, bold: true, color: 'FFFFFF', after: 60 }),
      para('City, Country', t, { color: 'FFFFFF', size: 20 }),
      para('your.email@example.com', t, { color: 'FFFFFF', size: 20 }),
      para('+00 000 0000000', t, { color: 'FFFFFF', size: 20, after: 200 }),
      para('SKILLS', t, { size: 22, bold: true, color: 'FFFFFF', after: 60 }),
      para('Skill one', t, { color: 'FFFFFF', size: 20 }),
      para('Skill two', t, { color: 'FFFFFF', size: 20 }),
      para('Skill three', t, { color: 'FFFFFF', size: 20, after: 200 }),
      para('LANGUAGES', t, { size: 22, bold: true, color: 'FFFFFF', after: 60 }),
      para('English — Fluent (C1)', t, { color: 'FFFFFF', size: 20 }),
      para('Your Language — Native', t, { color: 'FFFFFF', size: 20 }),
    ],
  });
  const mainCell = new TableCell({
    width: { size: 68, type: WidthType.PERCENTAGE },
    children: mainSections(t, false),
  });
  const table = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: [sideCell, mainCell] })],
  });
  return [table];
}

export function buildWordTemplateDocument(t: WordTemplate): Document {
  const children: (Paragraph | Table)[] =
    t.layout === 'sidebar' ? sidebarDocument(t) : [...headerBlock(t), ...mainSections(t)];
  return new Document({
    creator: 'EuroResume',
    title: `${t.name} CV Template`,
    description: `Free ${t.category} CV template from EuroResume. Replace the sample text with your own details.`,
    sections: [
      {
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 720, bottom: 720, left: 720, right: 720 } } },
        children,
      },
    ],
  });
}

export async function downloadWordTemplate(t: WordTemplate): Promise<void> {
  const blob = await Packer.toBlob(buildWordTemplateDocument(t));
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${t.name.replace(/[^a-z0-9]+/gi, '-')}-CV-Template.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
