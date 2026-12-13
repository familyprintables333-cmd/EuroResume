import fs from 'node:fs';
import path from 'node:path';
import { Packer } from 'docx';
import { WORD_TEMPLATES } from '../src/data/wordTemplates';
import { buildWordTemplateDocument } from '../src/utils/wordTemplateDocx';

const outDir = path.resolve(process.cwd(), 'public/word-template-files');
fs.mkdirSync(outDir, { recursive: true });

for (const template of WORD_TEMPLATES) {
  const buffer = await Packer.toBuffer(buildWordTemplateDocument(template));
  fs.writeFileSync(path.join(outDir, `${template.id}.docx`), buffer);
}

console.log(`Generated ${WORD_TEMPLATES.length} Word template .docx files in public/word-template-files/`);
