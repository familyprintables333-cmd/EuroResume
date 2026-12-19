export type WordTemplateLayout = 'sidebar' | 'topbar' | 'centered' | 'minimal' | 'bold';

export interface WordTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  primary: string; // hex without #
  accent: string;
  font: string;
  layout: WordTemplateLayout;
}

export const WORD_TEMPLATE_CATEGORIES = [
  'Professional',
  'Modern',
  'Simple / Basic',
  'Creative',
  'Student / Fresh Graduate',
  'Executive',
  'Europass-Style',
  'Gulf Jobs',
  'Healthcare',
  'IT / Tech',
] as const;

type Seed = [name: string, primary: string, accent: string, font: string, layout: WordTemplateLayout, description: string];

const SEEDS: Record<string, Seed[]> = {
  Professional: [
    ['Classic Navy Professional', '0B2A4A', '0EA5E9', 'Calibri', 'topbar', 'A trusted navy layout for office, finance and administration roles.'],
    ['Slate Corporate', '334155', '94A3B8', 'Arial', 'sidebar', 'Calm slate tones with a tidy sidebar for contact details and skills.'],
    ['Burgundy Boardroom', '7F1D2D', 'C9A227', 'Georgia', 'centered', 'Elegant burgundy and gold for senior professional applications.'],
    ['Forest Professional', '14532D', '86EFAC', 'Calibri', 'minimal', 'Clean green accents that stay formal and easy to read.'],
    ['Charcoal Business', '1F2937', 'F59E0B', 'Verdana', 'bold', 'Strong charcoal headings with a warm amber highlight.'],
  ],
  Modern: [
    ['Sky Modern', '0284C7', '38BDF8', 'Calibri', 'sidebar', 'Bright sky blue with a fresh modern sidebar.'],
    ['Violet Pulse', '6D28D9', 'A78BFA', 'Arial', 'topbar', 'Confident violet for marketing, media and startups.'],
    ['Teal Wave', '0F766E', '2DD4BF', 'Calibri', 'bold', 'Teal wave header with generous white space.'],
    ['Coral Studio Modern', 'E11D48', 'FB7185', 'Verdana', 'centered', 'Warm coral centred header for customer-facing roles.'],
    ['Indigo Grid', '3730A3', '818CF8', 'Calibri', 'minimal', 'Indigo grid lines and a sharp, organised structure.'],
  ],
  'Simple / Basic': [
    ['Plain Simple CV', '111827', '6B7280', 'Arial', 'minimal', 'The simplest clean CV, ideal for any first application.'],
    ['Basic Blue Line', '1D4ED8', '93C5FD', 'Calibri', 'minimal', 'A single blue line keeps sections clear and calm.'],
    ['Simple Grey Basic', '4B5563', 'D1D5DB', 'Georgia', 'centered', 'Soft grey centred design that prints beautifully.'],
    ['Easy Read Basic', '065F46', 'A7F3D0', 'Verdana', 'topbar', 'Large readable type for retail, warehouse and support roles.'],
    ['Neat Basic Columns', '7C2D12', 'FDBA74', 'Calibri', 'sidebar', 'Neat two-column basic layout with warm brown accents.'],
  ],
  Creative: [
    ['Sunset Creative', 'EA580C', 'FACC15', 'Verdana', 'bold', 'Sunset orange and yellow for designers and creators.'],
    ['Magenta Portfolio', 'A21CAF', 'E879F9', 'Arial', 'sidebar', 'Bold magenta sidebar for portfolio-led applications.'],
    ['Ocean Creative', '155E75', '22D3EE', 'Calibri', 'topbar', 'Deep ocean header with bright cyan details.'],
    ['Lime Pop Creative', '4D7C0F', 'A3E635', 'Verdana', 'centered', 'Fresh lime pop for social media and content roles.'],
    ['Plum Artisan', '581C87', 'F0ABFC', 'Georgia', 'minimal', 'Plum artisan style with elegant serif headings.'],
  ],
  'Student / Fresh Graduate': [
    ['Graduate Sky', '0369A1', '7DD3FC', 'Calibri', 'topbar', 'Education-first layout for fresh graduates.'],
    ['Campus Green Student', '15803D', 'BBF7D0', 'Arial', 'sidebar', 'Campus green with space for projects and societies.'],
    ['First Job Friendly', 'B45309', 'FCD34D', 'Verdana', 'centered', 'Friendly amber design for a first job application.'],
    ['Internship Ready', '0E7490', '67E8F9', 'Calibri', 'minimal', 'Internship-ready structure highlighting coursework.'],
    ['Young Scholar', '5B21B6', 'C4B5FD', 'Georgia', 'bold', 'Scholarly violet for research and postgraduate paths.'],
  ],
  Executive: [
    ['Executive Gold Navy', '0B2A4A', 'FFC94D', 'Georgia', 'centered', 'Navy and gold authority for director-level roles.'],
    ['Boardroom Black', '030712', '9CA3AF', 'Calibri', 'minimal', 'Understated black executive layout.'],
    ['Prestige Maroon', '450A0A', 'D4AF37', 'Georgia', 'sidebar', 'Prestige maroon sidebar for leadership profiles.'],
    ['Summit Executive', '164E63', 'FDE68A', 'Arial', 'topbar', 'Summit teal header for operations leaders.'],
    ['Chairman Classic', '292524', 'E7E5E4', 'Georgia', 'bold', 'Classic stone tones with commanding headings.'],
  ],
  'Europass-Style': [
    ['Europass-Style Blue', '184A76', '0EA5E9', 'Calibri', 'sidebar', 'Structured Europass-style sections for Europe.'],
    ['Europe Classic', '1E3A8A', 'BFDBFE', 'Arial', 'topbar', 'Classic European format with language levels.'],
    ['Euro Minimal', '0F4C81', 'FFC94D', 'Calibri', 'minimal', 'Minimal Euro layout with a golden star accent.'],
    ['Continental CV', '075985', 'E0F2FE', 'Georgia', 'centered', 'Continental centred design for EU applications.'],
    ['Euro Professional Plus', '123B63', '38BDF8', 'Verdana', 'bold', 'Bold Euro professional structure, print-ready A4.'],
  ],
  'Gulf Jobs': [
    ['Gulf Gold Professional', '78350F', 'F59E0B', 'Calibri', 'topbar', 'Gold-accented CV for UAE and Saudi applications.'],
    ['Dubai Skyline', '0C4A6E', 'FACC15', 'Arial', 'sidebar', 'Dubai skyline blues with space for certifications.'],
    ['Desert Sand Gulf', '92400E', 'FDE68A', 'Georgia', 'centered', 'Warm desert sand tones for GCC employers.'],
    ['Riyadh Corporate', '14532D', 'D4AF37', 'Calibri', 'bold', 'Green and gold corporate style for Saudi roles.'],
    ['Doha Modern Gulf', '7F1D1D', 'FCA5A5', 'Verdana', 'minimal', 'Modern maroon layout for Qatar applications.'],
  ],
  Healthcare: [
    ['Clinical Teal Care', '0F766E', '99F6E4', 'Calibri', 'sidebar', 'Clinical teal with licence and ward experience space.'],
    ['Nurse Blue Care', '0369A1', 'BAE6FD', 'Arial', 'topbar', 'Calm nurse blue for hospital applications.'],
    ['Pharmacy Green', '166534', '86EFAC', 'Calibri', 'minimal', 'Pharmacy green, clean and trustworthy.'],
    ['Doctor Classic White', '334155', '38BDF8', 'Georgia', 'centered', 'Classic doctor layout with qualifications first.'],
    ['Care Support Warm', '9D174D', 'FBCFE8', 'Verdana', 'bold', 'Warm care-support design for carers and assistants.'],
  ],
  'IT / Tech': [
    ['Developer Dark Code', '111827', '22D3EE', 'Consolas', 'sidebar', 'Dark developer sidebar for tech stacks and links.'],
    ['Software Engineer Blue', '1D4ED8', '60A5FA', 'Calibri', 'topbar', 'Software engineer blue with project sections.'],
    ['Data Analyst Grid', '065F46', '34D399', 'Arial', 'minimal', 'Data analyst grid with skills matrix space.'],
    ['Cyber Security Shield', '450A0A', 'F87171', 'Consolas', 'bold', 'Security-focused layout with certifications first.'],
    ['Product Tech Modern', '6D28D9', 'F472B6', 'Verdana', 'centered', 'Product and UX friendly modern tech design.'],
  ],
};

export const WORD_TEMPLATES: WordTemplate[] = WORD_TEMPLATE_CATEGORIES.flatMap((category) =>
  SEEDS[category].map(([name, primary, accent, font, layout, description], i) => ({
    id: `${category.toLowerCase().replace(/[^a-z]+/g, '-')}-${i + 1}`,
    name,
    category,
    description,
    primary,
    accent,
    font,
    layout,
  })),
);

/** Real .docx files are generated into public/word-template-files/ at build
 * time (scripts/generate-word-templates.ts) so downloads are ordinary file
 * downloads. In-browser blob downloads are silently dropped by some
 * installed-app (TWA) shells, which is why templates appeared not to
 * download on phones. */
export function wordTemplateFileName(t: WordTemplate): string {
  return `${t.name.replace(/[^a-z0-9]+/gi, '-')}-CV-Template.docx`;
}

export function wordTemplateFileUrl(t: WordTemplate): string {
  return `/word-template-files/${t.id}.docx`; } export function wordTemplatePdfFileName(t: WordTemplate): string { return `${t.name.replace(/[^a-z0-9]+/gi, '-')}-CV-Template.pdf`; } export function wordTemplatePdfFileUrl(t: WordTemplate): string { return `/word-template-files/${t.id}.pdf`;
}
