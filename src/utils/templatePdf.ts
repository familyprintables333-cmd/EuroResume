// Builds a real, designed A4 PDF for every CV template at build time.
// Each of the 50 templates renders in its own layout, colour theme,
// decorative pattern, photo shape and skill-indicator style, matching
// the preview shown on the templates page.
import { jsPDF } from 'jspdf';
import type { WordTemplate } from '../data/wordTemplates';
import {
  contactFor,
  SAMPLE_LANGUAGES,
  SAMPLE_NAME,
  designFor,
  hexToRgb,
  sampleFor,
  shade,
  tint,
  type PatternStyle,
  type PhotoShape,
  type SkillStyle,
} from './templateDesign';

type RGB = [number, number, number];
const WHITE: RGB = [255, 255, 255];
const INK: RGB = [31, 41, 55];
const MUTED: RGB = [100, 116, 139];

function fontFor(name: string): string {
  if (name === 'Georgia') return 'times';
  if (name === 'Consolas') return 'courier';
  return 'helvetica';
}

class Painter {
  doc: jsPDF;
  font: string;
  primary: RGB;
  accent: RGB;
  deep: RGB;
  soft: RGB;
  constructor(tpl: WordTemplate) {
    this.doc = new jsPDF({ unit: 'mm', format: 'a4' });
    this.font = fontFor(tpl.font);
    this.primary = hexToRgb(tpl.primary);
    this.accent = hexToRgb(tpl.accent);
    this.deep = shade(tpl.primary, 0.35);
    this.soft = tint(tpl.primary, 0.92);
  }
  fill(c: RGB) { this.doc.setFillColor(c[0], c[1], c[2]); }
  draw(c: RGB) { this.doc.setDrawColor(c[0], c[1], c[2]); }
  ink(c: RGB) { this.doc.setTextColor(c[0], c[1], c[2]); }
  text(str: string, x: number, y: number, size: number, style: string, color: RGB, align: 'left' | 'center' | 'right' = 'left') {
    this.doc.setFont(this.font, style);
    this.doc.setFontSize(size);
    this.ink(color);
    this.doc.text(str, x, y, { align });
  }
  wrap(str: string, x: number, y: number, w: number, size: number, color: RGB, lineH = 4.6): number {
    this.doc.setFont(this.font, 'normal');
    this.doc.setFontSize(size);
    this.ink(color);
    const lines = this.doc.splitTextToSize(str, w) as string[];
    lines.forEach((line, i) => this.doc.text(line, x, y + i * lineH));
    return y + lines.length * lineH;
  }
  pattern(style: PatternStyle, x: number, y: number, w: number, h: number, color: RGB) {
    this.fill(color);
    this.draw(color);
    if (style === 'dots') {
      for (let dx = 4; dx < w; dx += 7) for (let dy = 4; dy < h; dy += 7) this.doc.circle(x + dx, y + dy, 0.7, 'F');
    } else if (style === 'rings') {
      this.doc.setLineWidth(0.5);
      [6, 11, 16, 21].forEach((r) => this.doc.circle(x + w - 4, y + 4, r, 'S'));
      [5, 9, 13].forEach((r) => this.doc.circle(x + 3, y + h - 3, r, 'S'));
    } else if (style === 'stripes') {
      this.doc.setLineWidth(1.1);
      for (let dx = -h; dx < w; dx += 8) this.doc.line(x + dx, y + h, x + dx + h, y);
    } else {
      this.doc.setLineWidth(0.25);
      for (let dx = 6; dx < w; dx += 9) this.doc.line(x + dx, y, x + dx, y + h);
      for (let dy = 6; dy < h; dy += 9) this.doc.line(x, y + dy, x + w, y + dy);
    }
  }
  /** Photo area: soft backdrop, person silhouette and an accent ring. */
  photo(cx: number, cy: number, r: number, shape: PhotoShape, onDark: boolean) {
    const bg = onDark ? tint('#ffffff', 0.12) : this.soft;
    this.fill(bg);
    if (shape === 'circle') this.doc.circle(cx, cy, r, 'F');
    else if (shape === 'rounded') this.doc.roundedRect(cx - r, cy - r, r * 2, r * 2, 4, 4, 'F');
    else {
      this.doc.circle(cx, cy - r * 0.35, r, 'F');
      this.doc.rect(cx - r, cy - r * 0.35, r * 2, r * 1.35, 'F');
    }
    const figure = onDark ? this.accent : this.primary;
    this.fill(figure);
    this.doc.circle(cx, cy - r * 0.28, r * 0.34, 'F');
    this.doc.ellipse(cx, cy + r * 0.78, r * 0.58, r * 0.42, 'F');
    this.draw(this.accent);
    this.doc.setLineWidth(0.9);
    if (shape === 'circle') this.doc.circle(cx, cy, r + 1.2, 'S');
    else if (shape === 'rounded') this.doc.roundedRect(cx - r - 1.2, cy - r - 1.2, (r + 1.2) * 2, (r + 1.2) * 2, 5, 5, 'S');
    else this.doc.circle(cx, cy - r * 0.35, r + 1.2, 'S');
  }
  heading(x: number, y: number, w: number, label: string, center = false): number {
    if (center) {
      this.text(label.toUpperCase(), x + w / 2, y, 11, 'bold', this.primary, 'center');
      this.fill(this.accent);
      this.doc.roundedRect(x + w / 2 - 11, y + 2, 22, 1.1, 0.5, 0.5, 'F');
      return y + 9;
    }
    this.fill(this.accent);
    this.doc.roundedRect(x, y - 3.6, 3.2, 3.2, 0.8, 0.8, 'F');
    this.text(label.toUpperCase(), x + 5.5, y, 11, 'bold', this.primary);
    this.draw(tint('#94a3b8', 0.55));
    this.doc.setLineWidth(0.35);
    this.doc.line(x, y + 2.4, x + w, y + 2.4);
    return y + 8.5;
  }
  skills(x: number, y: number, w: number, items: Array<[string, number]>, style: SkillStyle, onDark: boolean): number {
    const labelColor = onDark ? WHITE : INK;
    const track = onDark ? tint('#ffffff', 0.55) : tint('#94a3b8', 0.72);
    if (style === 'chips') {
      let cx = x;
      let cy = y;
      this.doc.setFont(this.font, 'bold');
      this.doc.setFontSize(8.5);
      items.forEach(([name]) => {
        const chipW = this.doc.getTextWidth(name) + 8;
        if (cx + chipW > x + w) { cx = x; cy += 9; }
        this.fill(onDark ? this.accent : this.soft);
        this.doc.roundedRect(cx, cy - 4.4, chipW, 6.6, 3.3, 3.3, 'F');
        this.text(name, cx + chipW / 2, cy, 8.5, 'bold', onDark ? this.deep : this.primary, 'center');
        cx += chipW + 3;
      });
      return cy + 7;
    }
    items.forEach(([name, level]) => {
      this.text(name, x, y, 9.5, 'bold', labelColor);
      if (style === 'bars') {
        this.fill(track);
        this.doc.roundedRect(x, y + 1.8, w, 2.2, 1.1, 1.1, 'F');
        this.fill(this.accent);
        this.doc.roundedRect(x, y + 1.8, (w * level) / 100, 2.2, 1.1, 1.1, 'F');
        y += 9.5;
      } else {
        const filled = Math.round(level / 20);
        for (let i = 0; i < 5; i += 1) {
          this.fill(i < filled ? this.accent : track);
          this.doc.circle(x + w - 16 + i * 4, y - 1.1, 1.45, 'F');
        }
        y += 7.5;
      }
    });
    return y + 1;
  }
  job(x: number, y: number, w: number, title: string, dates: string, bullets: string[]): number {
    this.fill(this.accent);
    this.doc.circle(x + 1.6, y - 1.2, 1.6, 'F');
    this.text(title, x + 6, y, 10.5, 'bold', INK);
    this.text(dates, x + w, y, 8.5, 'bold', this.primary, 'right');
    y += 5.5;
    bullets.forEach((b) => {
      y = this.wrap('-  ' + b, x + 6, y, w - 6, 9.5, MUTED, 4.4) + 1.2;
    });
    return y + 3.5;
  }
}

export function buildTemplatePdf(tpl: WordTemplate, index: number): jsPDF {
  const p = new Painter(tpl);
  const d = p.doc;
  const design = designFor(index, tpl.layout);
  const s = sampleFor(tpl.category,tpl.name);
  const bulletsA = [
    'Led day-to-day work with clear priorities, quality checks and friendly communication.',
    'Improved results by tracking outcomes, fixing bottlenecks and sharing what worked.',
  ];
  const bulletsB = [
    'Supported senior colleagues while building strong practical skills and confidence.',
    'Praised for reliability, accuracy and a positive approach with customers and teammates.',
  ];
  const certificates = ['Professional Certificate - 2023', 'Workplace Safety Training - 2022', 'Customer Care Excellence - 2021'];
  const mainSections = (x: number, y: number, w: number, withSkills: boolean): number => {
    y = p.heading(x, y, w, 'Profile');
    y = p.wrap(s.summary, x, y, w, 10, MUTED, 4.9) + 6;
    y = p.heading(x, y, w, 'Experience');
    y = p.job(x, y, w, s.jobA, '2021 - Present', bulletsA);
    y = p.job(x, y, w, s.jobB, '2018 - 2021', bulletsB);
    y = p.heading(x, y, w, 'Education');
    p.text(s.education, x + 6, y, 10, 'bold', INK);
    p.text('2014 - 2018', x + w, y, 8.5, 'bold', p.primary, 'right');
    y += 10;
    if (withSkills) {
      y = p.heading(x, y, w, 'Key Skills');
      y = p.skills(x, y, Math.min(w, 105), s.skills, design.skillStyle, false) + 4;
    }
    y = p.heading(x, y, w, 'Certificates');
    certificates.forEach((c) => { p.text('-  ' + c, x + 2, y, 9.5, 'normal', MUTED); y += 5.4; });
    return y;
  };
  const sidePanel = (x: number, y: number, w: number, h: number) => {
    p.fill(p.soft);
    d.roundedRect(x, y, w, h, 4, 4, 'F');
    let cy = y + 11;
    cy = p.heading(x + 6, cy, w - 12, 'Skills');
    cy = p.skills(x + 6, cy, w - 12, s.skills, design.skillStyle, false) + 5;
    cy = p.heading(x + 6, cy, w - 12, 'Languages');
    cy = p.skills(x + 6, cy, w - 12, SAMPLE_LANGUAGES, design.skillStyle === 'chips' ? 'bars' : design.skillStyle, false) + 5;
    cy = p.heading(x + 6, cy, w - 12, 'Interests');
    p.wrap('Reading, travel, community volunteering and team sport.', x + 6, cy, w - 12, 9.5, MUTED, 4.5);
  };

  if (tpl.layout === 'sidebar') {
    p.fill(p.primary);
    d.rect(0, 0, 66, 297, 'F');
    p.pattern(design.pattern, 0, 0, 66, 297, tint(tpl.primary, 0.22));
    p.fill(p.accent);
    d.rect(66, 0, 1.6, 297, 'F');
    p.photo(33, 34, 17, design.photoShape, true);
    p.text(SAMPLE_NAME, 33, 62, 17, 'bold', WHITE, 'center');
    p.text(s.role, 33, 69, 10.5, 'bold', p.accent, 'center');
    let y = 84;
    p.text('CONTACT', 9, y, 10, 'bold', p.accent);
    y += 7;
    contactFor(tpl.category).forEach((c) => { y = p.wrap(c, 9, y, 49, 9, WHITE, 4.4) + 2.5; });
    y += 5;
    p.text('SKILLS', 9, y, 10, 'bold', p.accent);
    y = p.skills(9, y + 8, 48, s.skills, design.skillStyle, true) + 6;
    p.text('LANGUAGES', 9, y, 10, 'bold', p.accent);
    p.skills(9, y + 8, 48, SAMPLE_LANGUAGES, design.skillStyle === 'chips' ? 'bars' : design.skillStyle, true);
    mainSections(76, 24, 120, false);
  } else if (tpl.layout === 'topbar' || tpl.layout === 'bold') {
    const headerH = tpl.layout === 'bold' ? 60 : 52;
    p.fill(tpl.layout === 'bold' ? p.deep : p.primary);
    d.rect(0, 0, 210, headerH, 'F');
    p.pattern(design.pattern, 0, 0, 210, headerH, tint(tpl.primary, 0.25));
    p.fill(p.accent);
    d.rect(0, headerH, 210, 1.8, 'F');
    p.photo(30, headerH / 2, 16, design.photoShape, true);
    p.text(SAMPLE_NAME.toUpperCase(), 54, headerH / 2 - 6, tpl.layout === 'bold' ? 26 : 23, 'bold', WHITE);
    p.text(s.role, 54, headerH / 2 + 3, 12.5, 'bold', p.accent);
    p.text(contactFor(tpl.category).join('   |   '), 54, headerH / 2 + 12, 9, 'normal', WHITE);
    mainSections(14, headerH + 16, 116, false);
    sidePanel(140, headerH + 8, 56, 196);
  } else if (tpl.layout === 'centered') {
    p.fill(p.primary);
    d.rect(0, 0, 210, 7, 'F');
    p.fill(p.accent);
    d.rect(0, 7, 210, 1.6, 'F');
    p.photo(105, 34, 16, design.photoShape, false);
    p.text(SAMPLE_NAME, 105, 60, 24, 'bold', p.primary, 'center');
    p.text(s.role.toUpperCase(), 105, 68, 11, 'bold', MUTED, 'center');
    p.text(contactFor(tpl.category).join('   |   '), 105, 75, 9, 'normal', MUTED, 'center');
    let y = 88;
    y = p.heading(25, y, 160, 'Profile', true);
    y = p.wrap(s.summary, 25, y, 160, 10, MUTED, 4.9) + 6;
    y = p.heading(25, y, 160, 'Experience', true);
    y = p.job(25, y, 160, s.jobA, '2021 - Present', bulletsA);
    y = p.job(25, y, 160, s.jobB, '2018 - 2021', bulletsB);
    y = p.heading(25, y, 160, 'Education', true);
    p.text(s.education + '   (2014 - 2018)', 105, y, 10, 'bold', INK, 'center');
    y += 11;
    y = p.heading(25, y, 160, 'Key Skills', true);
    y = p.skills(45, y, 120, s.skills, design.skillStyle, false) + 5;
    y = p.heading(25, y, 160, 'Languages', true);
    p.skills(45, y, 120, SAMPLE_LANGUAGES, design.skillStyle === 'chips' ? 'bars' : design.skillStyle, false);
  } else {
    // Minimal clean layout: generous white space, one accent line.
    p.fill(p.accent);
    d.rect(0, 0, 3.2, 297, 'F');
    p.fill(p.soft);
    d.roundedRect(16, 16, 18, 18, 4, 4, 'F');
    p.text('AM', 25, 28.5, 13, 'bold', p.primary, 'center');
    p.text(SAMPLE_NAME, 40, 25, 24, 'bold', INK);
    p.text(s.role, 40, 33, 12, 'bold', p.primary);
    p.text(contactFor(tpl.category).join('   |   '), 16, 44, 9, 'normal', MUTED);
    p.draw(tint('#94a3b8', 0.5));
    d.setLineWidth(0.4);
    d.line(16, 48, 194, 48);
    mainSections(16, 60, 178, true);
  }
  d.setProperties({ title: tpl.name + ' CV Template - EuroResume', author: 'EuroResume' });
  return d;
}
