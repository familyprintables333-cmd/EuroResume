// Runs before every build (prebuild). Writes one real designed PDF and
// one Word file per template into public/word-template-files, so a
// single click on a template downloads that template's actual file.
import fs from 'node:fs';
import path from 'node:path';
import { Packer } from 'docx';
import { WORD_TEMPLATES } from '../src/data/wordTemplates';
import { buildWordTemplateDocument } from '../src/utils/wordTemplateDocx';
import { buildTemplatePdf } from '../src/utils/templatePdf';

const outDir = path.resolve(process.cwd(), 'public/word-template-files');
fs.mkdirSync(outDir, { recursive: true });

for (const [index, template] of WORD_TEMPLATES.entries()) {
  const pdf = buildTemplatePdf(template, index);
  const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));
  fs.writeFileSync(path.join(outDir, `${template.id}.pdf`), pdfBuffer);
  const buffer = await Packer.toBuffer(buildWordTemplateDocument(template));
  fs.writeFileSync(path.join(outDir, `${template.id}.docx`), buffer);
}

console.log(
  `Generated ${WORD_TEMPLATES.length} designed PDF and Word template files in public/word-template-files`,
);
