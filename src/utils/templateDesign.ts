// Modern international design system shared by every CV template preview
// and its downloadable PDF, so what visitors see is what they download.
// Style direction (original work, no copied assets): colour sidebars and
// photo headers, clean typography, skill bars / dots / chips, section
// icons and varied modern, creative, professional, minimal and executive
// layouts, as used by leading international CV template galleries.

export type SkillStyle = 'bars' | 'dots' | 'chips';
export type PatternStyle = 'dots' | 'rings' | 'stripes' | 'grid';
export type PhotoShape = 'circle' | 'rounded' | 'arch';

export interface TemplateDesign {
  skillStyle: SkillStyle;
  pattern: PatternStyle;
  photoShape: PhotoShape;
  tags: string[];
}

const SKILL_STYLES: SkillStyle[] = ['bars', 'dots', 'chips'];
const PATTERNS: PatternStyle[] = ['dots', 'rings', 'stripes', 'grid'];
const PHOTO_SHAPES: PhotoShape[] = ['circle', 'rounded', 'arch'];

const LAYOUT_TAGS: Record<string, string> = {
  sidebar: 'Colour sidebar',
  topbar: 'Photo header',
  centered: 'Centred photo',
  minimal: 'Minimal clean',
  bold: 'Executive header',
};

const SKILL_TAGS: Record<SkillStyle, string> = {
  bars: 'Skill bars',
  dots: 'Skill dots',
  chips: 'Skill chips',
};

/**
 * Every one of the 50 templates gets its own combination of layout and
 * colour theme (from its data), decorative pattern, photo shape and
 * skill indicator style, so no two templates share one old style.
 */
export function designFor(index: number, layout: string): TemplateDesign {
  const skillStyle = SKILL_STYLES[index % SKILL_STYLES.length];
  const pattern = PATTERNS[index % PATTERNS.length];
  const photoShape = PHOTO_SHAPES[index % PHOTO_SHAPES.length];
  const tags = [LAYOUT_TAGS[layout] ?? 'Modern layout', SKILL_TAGS[skillStyle]];
  if (layout !== 'minimal') tags.push('Photo area');
  return { skillStyle, pattern, photoShape, tags };
}

export interface SampleContent {
  role: string;
  summary: string;
  skills: Array<[string, number]>;
  jobA: string;
  jobB: string;
  education: string;
}

const SAMPLES: Record<string, SampleContent> = {
  Professional: {
    role: 'Operations Manager',
    summary: 'Dependable operations manager with eight years of experience improving service quality, leading busy teams and delivering projects on time and within budget.',
    skills: [['Team Leadership', 92], ['Project Planning', 88], ['Budget Control', 84], ['Customer Service', 90]],
    jobA: 'Operations Manager - Northgate Services',
    jobB: 'Team Supervisor - Brightline Group',
    education: 'BSc Business Management - City University',
  },
  Modern: {
    role: 'Product Designer',
    summary: 'Product designer who turns research into clear, friendly digital experiences, working with engineers and stakeholders from first sketch to launch.',
    skills: [['UX Research', 90], ['Interface Design', 94], ['Prototyping', 87], ['Design Systems', 85]],
    jobA: 'Senior Product Designer - Studio Nova',
    jobB: 'Product Designer - Webcraft Labs',
    education: 'BA Communication Design - Metro Institute',
  },
  Creative: {
    role: 'Brand Designer',
    summary: 'Creative brand designer with a bold eye for colour and typography, producing campaigns, packaging and social content that people remember.',
    skills: [['Brand Identity', 95], ['Illustration', 88], ['Typography', 91], ['Social Content', 86]],
    jobA: 'Brand Designer - Colourhouse Studio',
    jobB: 'Graphic Designer - Print and Pixel',
    education: 'BA Graphic Design - Arts College',
  },
  Minimal: {
    role: 'Administrative Coordinator',
    summary: 'Organised coordinator known for calm, accurate work: diaries, documents and deadlines handled clearly so the whole team can move faster.',
    skills: [['Organisation', 93], ['Communication', 89], ['Scheduling', 90], ['Documentation', 87]],
    jobA: 'Administrative Coordinator - Harbor Office',
    jobB: 'Office Assistant - Greenfield Partners',
    education: 'Diploma in Business Administration',
  },
  Executive: {
    role: 'Chief Operating Officer',
    summary: 'Executive leader with a record of growth across multi-site operations, building high-performing leadership teams and clear, measurable strategy.',
    skills: [['Strategy', 96], ['Leadership', 94], ['Finance Oversight', 88], ['Change Management', 91]],
    jobA: 'Chief Operating Officer - Meridian Group',
    jobB: 'Director of Operations - Atlas Holdings',
    education: 'MBA - European Business School',
  },
  Europass: {
    role: 'Project Coordinator',
    summary: 'European project coordinator experienced with cross-border teams, structured reporting and multilingual communication in busy programme offices.',
    skills: [['Programme Support', 90], ['Reporting', 88], ['Languages', 92], ['Stakeholder Care', 86]],
    jobA: 'Project Coordinator - EuroBridge Programme',
    jobB: 'Programme Assistant - Civic Development Office',
    education: 'MA European Studies - University of the Capital',
  },
  Healthcare: {
    role: 'Registered Nurse',
    summary: 'Compassionate registered nurse with ward and community experience, trusted for safe medication practice, clear handovers and patient-centred care.',
    skills: [['Patient Care', 95], ['Medication Safety', 92], ['Care Planning', 89], ['Team Handover', 90]],
    jobA: 'Registered Nurse - City General Hospital',
    jobB: 'Staff Nurse - Riverside Care Centre',
    education: 'BSc Nursing - Health Sciences University',
  },
  'IT & Tech': {
    role: 'Software Developer',
    summary: 'Software developer building reliable web applications with clean code, thoughtful testing and close collaboration with product and design teams.',
    skills: [['TypeScript', 92], ['React', 90], ['Node Services', 85], ['Testing', 87]],
    jobA: 'Software Developer - CloudWorks',
    jobB: 'Junior Developer - Startpoint Digital',
    education: 'BSc Computer Science - Technical University',
  },
  'Sales & Marketing': {
    role: 'Marketing Executive',
    summary: 'Marketing executive who grows pipelines with clear campaigns, honest reporting and content that speaks directly to the right audience.',
    skills: [['Campaign Planning', 91], ['Content Writing', 88], ['Social Media', 90], ['Market Research', 84]],
    jobA: 'Marketing Executive - BrightReach Media',
    jobB: 'Sales Assistant - Retail Connect',
    education: 'BA Marketing - Business School',
  },
  Student: {
    role: 'Graduate Trainee',
    summary: 'Recent graduate with internship and volunteering experience, eager to learn quickly, contribute reliably and grow with a supportive team.',
    skills: [['Research', 86], ['Presentation', 84], ['Teamwork', 92], ['Time Management', 88]],
    jobA: 'Intern - Community Projects Office',
    jobB: 'Volunteer Coordinator - Student Society',
    education: 'BA Social Sciences - City University',
  },
};

export function contactFor(category: string): string[] { return category==="Gulf Jobs" ? ["alex.morgan@email.com","+971 50 000 0000","Dubai, UAE"] : SAMPLE_CONTACT; } export function sampleFor(category: string, name = ""): SampleContent {
  const aliases: Record<string, string> = { 'Simple / Basic': 'Minimal', 'Student / Fresh Graduate': 'Student', 'Europass-Style': 'Europass', 'Gulf Jobs': 'Professional', 'IT / Tech': 'IT & Tech' }; const base=SAMPLES[category] ?? SAMPLES[aliases[category]] ?? SAMPLES.Professional; if(/doctor/i.test(name)) return {...base,title:"Doctor",profile:"Compassionate doctor with experience in patient assessment, diagnosis, and treatment planning.",jobA:"Doctor - City Hospital",jobB:"Junior Doctor - General Clinic",education:"MBBS Medicine - Medical University"}; if(/pharmacy|pharmacist/i.test(name)) return {...base,title:"Pharmacist",profile:"Accurate pharmacist focused on safe dispensing and patient advice.",jobA:"Pharmacist - City Pharmacy",jobB:"Pharmacy Assistant - Health Store",education:"MPharm Pharmacy - Health Sciences University"}; if(/data analyst/i.test(name)) return {...base,title:"Data Analyst",profile:"Data analyst skilled in dashboards, SQL, and clear reporting.",jobA:"Data Analyst - Insight Studio",jobB:"Reporting Assistant - Data Team",education:"BSc Statistics - City University"}; return base;
}

export const SAMPLE_NAME = 'Alex Morgan';
export const SAMPLE_CONTACT = ['alex.morgan@email.com', '+44 20 7946 0958', 'London, United Kingdom'];
export const SAMPLE_LANGUAGES: Array<[string, number]> = [
  ['English', 100],
  ['French', 72],
  ['German', 55],
];

/** Convert a #rrggbb colour to an [r, g, b] triple. */
export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const value = parseInt(full, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Mix a colour toward white (amount 0..1) for soft tints. */
export function tint(hex: string, amount: number): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [
    Math.round(r + (255 - r) * amount),
    Math.round(g + (255 - g) * amount),
    Math.round(b + (255 - b) * amount),
  ];
}

/** Mix a colour toward black (amount 0..1) for deep shades. */
export function shade(hex: string, amount: number): [number, number, number] {
  const [r, g, b] = hexToRgb(hex);
  return [Math.round(r * (1 - amount)), Math.round(g * (1 - amount)), Math.round(b * (1 - amount))];
}

export function rgbCss(rgb: [number, number, number]): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}
