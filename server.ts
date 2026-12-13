import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

function getBaseUrl(req: Request): string {
  const envUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envUrl && !envUrl.includes('MY_APP_URL')) {
    return envUrl;
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function stripBracketPlaceholders(text: string): string {
  return text
    .replace(/\[[^\]\n]{1,80}\]/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function injectSeoUrls(html: string, req: Request): string {
  const baseUrl = getBaseUrl(req);
  const requestPath = req.path === '/' ? '/' : req.path;
  const canonicalUrl = `${baseUrl}${requestPath}`;
  const logoUrl = `${baseUrl}/euroresume-logo.jpg`;

  return html
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/i, `<link rel="canonical" href="${canonicalUrl}" />`)
    .replace(/<meta property="og:url" content="[^"]*"\s*\/>/i, `<meta property="og:url" content="${canonicalUrl}" />`)
    .replace(/<meta property="og:image" content="[^"]*"\s*\/>/i, `<meta property="og:image" content="${logoUrl}" />`)
    .replace(/<meta name="twitter:image" content="[^"]*"\s*\/>/i, `<meta name="twitter:image" content="${logoUrl}" />`)
    .replace(/"url": "\/"/g, `"url": "${baseUrl}/"`)
    .replace(/"image": "\/euroresume-logo\.jpg"/g, `"image": "${logoUrl}"`);
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '10mb' }));

  const publicDir = path.resolve(__dirname, 'public');
  const distDir = path.resolve(__dirname, 'dist');

  app.get('/ads.txt', (_req: Request, res: Response) => {
    const filePath = path.join(publicDir, 'ads.txt');
    const content = fs.existsSync(filePath)
      ? fs.readFileSync(filePath, 'utf-8')
      : 'google.com, pub-2332538779918147, DIRECT, f08c47fec0942fa0\n';
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(content);
  });

  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(`User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`);
  });

  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const routes = ['/', '/cv-builder', '/cover-letter', '/my-documents'];
    const urls = routes
      .map(
        (route) =>
          `  <url>\n    <loc>${baseUrl}${route}</loc>\n    <changefreq>${route === '/' ? 'weekly' : 'monthly'}</changefreq>\n    <priority>${route === '/' ? '1.0' : '0.8'}</priority>\n  </url>`
      )
      .join('\n');
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  });

  app.get('/euroresume-logo.jpg', (_req: Request, res: Response) => {
    const logoPath = path.join(publicDir, 'euroresume-logo.jpg');
    if (fs.existsSync(logoPath)) {
      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.sendFile(logoPath);
      return;
    }
    res.status(404).end();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'EuroResume' });
  });

  app.post('/api/extract-cv-text', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'Document reader is unavailable right now. Please paste your CV summary or switch to Built in EuroResume.',
        });
        return;
      }

      const { base64Data, mimeType } = req.body as {
        base64Data?: string;
        mimeType?: string;
      };

      if (!base64Data || !mimeType) {
        res.status(400).json({ error: 'File content is required.' });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType,
                data: base64Data,
              },
            },
            {
              text: 'Extract the plain factual text of this CV and identify the applicant name, city, and country if explicitly written.',
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              fullName: { type: Type.STRING },
              city: { type: Type.STRING },
              country: { type: Type.STRING },
            },
            required: ['text'],
          },
        },
      });

      const parsed = JSON.parse((response.text || '{}').trim()) as {
        text?: string;
        fullName?: string;
        city?: string;
        country?: string;
      };

      res.json({
        text: parsed.text || '',
        fullName: parsed.fullName || '',
        city: parsed.city || '',
        country: parsed.country || '',
      });
    } catch (error) {
      console.error('CV extraction error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Unable to read uploaded CV file.',
      });
    }
  });

  app.post('/api/generate-cover-letter', async (req: Request, res: Response) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error: 'Cover letter drafting service is unavailable right now. You can edit the letter directly below.',
        });
        return;
      }

      const { cvData, uploadedCvText, cvSource, jobDetails, clientLocalDate } = req.body as {
        cvData?: Record<string, unknown>;
        uploadedCvText?: string;
        cvSource?: string;
        jobDetails?: {
          tone?: string;
          length?: string;
          [key: string]: unknown;
        };
        clientLocalDate?: string;
      };

      if (!jobDetails || (!cvData && !uploadedCvText)) {
        res.status(400).json({ error: 'CV details and target role details are required.' });
        return;
      }

      const safeDate =
        typeof clientLocalDate === 'string' && clientLocalDate.trim().length > 0
          ? clientLocalDate.trim()
          : new Intl.DateTimeFormat('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }).format(new Date());

      const tone = jobDetails.tone || 'Professional';
      const length = jobDetails.length || 'Standard';
      const wordTarget =
        length === 'Short'
          ? 'Keep the body concise at around 110–140 words across 2 short paragraphs.'
          : length === 'Detailed'
            ? 'Write a thorough 4-paragraph letter of around 240–290 words.'
            : 'Write 3 well-balanced paragraphs totaling around 170–210 words.';

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = [
        `You write truthful, ${tone.toLowerCase()}-toned job application cover letters tailored for European and Gulf employers.`,
        wordTarget,
        'Strict factual rules:',
        '1. NEVER invent work experience, employers, degrees, certifications, numeric metrics, percentages, KPIs, or relocation willingness that are not explicitly stated in the provided CV or job details.',
        '2. NEVER include bracketed placeholders of any kind such as [notice period], [Company Name], [Hiring Manager], [Your Name], [Date], [Location], or [Phone].',
        '3. If a detail (such as recipient name, notice period, company name, or job reference) is missing, write natural sentences without mentioning the missing detail.',
        `4. If a date is mentioned inside the letter body, use ONLY this exact date: "${safeDate}". Never write a different date.`,
        '5. Applicant location in any text must reflect ONLY the applicant city/country from the CV, never the job city.',
        '6. Never mention artificial intelligence or automated writing.',
      ].join('\n');

      const promptPayload = JSON.stringify({
        letterDate: safeDate,
        cvSource: cvSource || 'builder',
        applicant: cvSource === 'upload' ? { uploadedCvText } : cvData,
        targetPosition: jobDetails,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Draft a ${tone} cover letter (${length} length) using only the verified facts in this JSON:\n${promptPayload}`,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              subject: {
                type: Type.STRING,
                description: 'Clear application subject line without brackets.',
              },
              salutation: {
                type: Type.STRING,
                description: 'Greeting line such as Dear Hiring Manager, or Dear Ms. Al-Mansoor,',
              },
              body: {
                type: Type.STRING,
                description: 'Cover letter paragraphs separated by blank lines with zero bracket placeholders and zero invented facts.',
              },
              closing: {
                type: Type.STRING,
                description: 'Sign-off phrase such as Sincerely,',
              },
            },
            required: ['subject', 'salutation', 'body', 'closing'],
          },
        },
      });

      const rawText = (response.text || '').trim();
      const parsed = JSON.parse(rawText) as {
        subject?: string;
        salutation?: string;
        body?: string;
        closing?: string;
      };

      res.json({
        letterDate: safeDate,
        subject: stripBracketPlaceholders(parsed.subject || 'Application for Position'),
        salutation: stripBracketPlaceholders(parsed.salutation || 'Dear Hiring Team,'),
        body: stripBracketPlaceholders(parsed.body || ''),
        closing: stripBracketPlaceholders(parsed.closing || 'Sincerely,'),
      });
    } catch (error) {
      console.error('Cover letter generation error:', error);
      const message = error instanceof Error ? error.message : 'Unable to generate cover letter draft.';
      res.status(500).json({ error: message });
    }
  });

  if (isProduction) {
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) {
        res.status(404).send('Build output not found.');
        return;
      }
      const html = fs.readFileSync(indexPath, 'utf-8');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(injectSeoUrls(html, req));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.use('*', async (req: Request, res: Response, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        let html = fs.readFileSync(indexPath, 'utf-8');
        html = await vite.transformIndexHtml(url, html);
        html = injectSeoUrls(html, req);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EuroResume server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start EuroResume server:', err);
  process.exit(1);
});
