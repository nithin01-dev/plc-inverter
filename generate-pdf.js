// generate-pdf.js  — Run with: node generate-pdf.js
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = path.join(__dirname, 'TVSD_Power_Learning_Guide.pdf');

// ── Colours ──────────────────────────────────────────────────────────────
const C = {
  orange:     '#FF6A00',
  orangeDark: '#CC5500',
  blue:       '#1A56DB',
  dark:       '#1A1A2E',
  mid:        '#374151',
  muted:      '#6B7280',
  light:      '#F3F4F6',
  codeBg:     '#1E293B',
  codeText:   '#E2E8F0',
  white:      '#FFFFFF',
  border:     '#E5E7EB',
  green:      '#059669',
  red:        '#DC2626',
  teal:       '#0891B2',
};

// ── Setup ─────────────────────────────────────────────────────────────────
const doc = new PDFDocument({
  size: 'A4',
  margins: { top: 55, bottom: 55, left: 55, right: 55 },
  info: {
    Title:    'TVSD Power — Complete Web Development Learning Guide',
    Author:   'TVSD Power Project',
    Subject:  'Angular + Node.js + MongoDB learning guide based on source code',
    Keywords: 'Angular TypeScript Node.js Express MongoDB learning guide',
  },
  bufferPages: true,
});

const stream = fs.createWriteStream(OUTPUT);
doc.pipe(stream);

const PW = doc.page.width  - doc.page.margins.left - doc.page.margins.right;
const ML = doc.page.margins.left;
const MT = doc.page.margins.top;

// ── Helpers ───────────────────────────────────────────────────────────────
let pageNumber = 0;

function newPage() {
  doc.addPage();
  pageNumber++;
}

function y() { return doc.y; }

function gap(px = 10) { doc.moveDown(px / 12); }

function rule(color = C.border) {
  doc.moveTo(ML, y()).lineTo(ML + PW, y()).strokeColor(color).lineWidth(0.5).stroke();
  gap(8);
}

function heading1(text) {
  newPage();
  // Orange bar
  doc.rect(0, 0, doc.page.width, 8).fill(C.orange);
  doc.y = MT;
  doc.font('Helvetica-Bold').fontSize(22).fillColor(C.dark).text(text, ML, y(), { width: PW });
  gap(6);
  doc.moveTo(ML, y()).lineTo(ML + PW, y()).strokeColor(C.orange).lineWidth(2).stroke();
  gap(14);
}

function heading2(text) {
  gap(14);
  doc.rect(ML, y(), PW, 26).fill(C.light);
  doc.font('Helvetica-Bold').fontSize(13).fillColor(C.dark).text(text, ML + 8, y() + 7, { width: PW - 16 });
  doc.y += 26 - doc.currentLineHeight();
  gap(12);
}

function heading3(text) {
  gap(10);
  doc.font('Helvetica-Bold').fontSize(11).fillColor(C.orange).text(text, ML, y(), { width: PW });
  gap(4);
  doc.moveTo(ML, y()).lineTo(ML + 60, y()).strokeColor(C.orange).lineWidth(1).stroke();
  gap(8);
}

function body(text, opts = {}) {
  doc.font('Helvetica').fontSize(10).fillColor(opts.color || C.mid)
     .text(text, ML, y(), { width: PW, align: opts.align || 'left', ...opts });
  gap(4);
}

function bold(text, opts = {}) {
  doc.font('Helvetica-Bold').fontSize(10).fillColor(opts.color || C.dark)
     .text(text, ML, y(), { width: PW, ...opts });
  gap(4);
}

function bullet(text, indent = 0) {
  const x = ML + 10 + indent;
  const bx = ML + indent;
  doc.font('Helvetica').fontSize(9).fillColor(C.mid)
     .text('•', bx, y(), { width: 10, continued: false });
  doc.moveUp();
  doc.text(text, x, y(), { width: PW - 10 - indent });
  gap(2);
}

function codeBlock(lines) {
  const lineH = 13;
  const pad   = 10;
  const h     = lines.length * lineH + pad * 2;
  // Draw background
  doc.rect(ML, y(), PW, h).fill(C.codeBg).roundedRect(ML, y(), PW, h, 4).fill(C.codeBg);
  const startY = y() + pad;
  lines.forEach((line, i) => {
    // Simple syntax colouring
    let color = C.codeText;
    if (line.trimStart().startsWith('//') || line.trimStart().startsWith('#'))
      color = '#94A3B8';
    else if (/^(import|export|const|let|var|function|class|interface|return|if|else|try|catch|async|await|new|from|type)\b/.test(line.trim()))
      color = '#93C5FD';
    else if (line.includes('←'))
      color = '#6EE7B7';
    doc.font('Courier').fontSize(8).fillColor(color)
       .text(line, ML + pad, startY + i * lineH, { width: PW - pad * 2, lineBreak: false });
  });
  doc.y = y() + h;
  gap(10);
}

function infoBox(label, text, bgColor = '#EFF6FF', borderColor = C.blue) {
  const textH = doc.heightOfString(text, { width: PW - 50, fontSize: 9 });
  const h = Math.max(40, textH + 24);
  const startY = y();
  doc.rect(ML, startY, 4, h).fill(borderColor);
  doc.rect(ML + 4, startY, PW - 4, h).fill(bgColor);
  doc.font('Helvetica-Bold').fontSize(9).fillColor(borderColor)
     .text(label, ML + 14, startY + 8, { width: PW - 24 });
  doc.font('Helvetica').fontSize(9).fillColor(C.mid)
     .text(text, ML + 14, startY + 20, { width: PW - 24 });
  doc.y = startY + h;
  gap(10);
}

function tableRow(cols, widths, isHeader = false) {
  const rowH = 20;
  const startX = ML;
  const startY = y();
  const bg = isHeader ? C.orange : (doc._tableRowCount % 2 === 0 ? C.white : C.light);
  doc._tableRowCount = (doc._tableRowCount || 0) + (isHeader ? 0 : 1);
  doc.rect(startX, startY, PW, rowH).fill(bg);
  let cx = startX + 6;
  cols.forEach((col, i) => {
    const w = widths[i] * PW;
    doc.font(isHeader ? 'Helvetica-Bold' : 'Helvetica')
       .fontSize(isHeader ? 9 : 8.5)
       .fillColor(isHeader ? C.white : C.mid)
       .text(col, cx, startY + 5, { width: w - 8, lineBreak: false });
    cx += w;
  });
  doc.y = startY + rowH;
}

function flowBox(lines, title = '') {
  const lineH  = 15;
  const pad    = 12;
  const h      = lines.length * lineH + pad * 2 + (title ? 20 : 0);
  const startY = y();
  doc.rect(ML, startY, PW, h).fill('#F0FDF4').roundedRect(ML, startY, PW, h, 6).fill('#F0FDF4');
  doc.moveTo(ML, startY).lineTo(ML, startY + h).strokeColor(C.green).lineWidth(3).stroke();
  let fy = startY + pad;
  if (title) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(C.green).text(title, ML + 12, fy, { width: PW - 20 });
    fy += 18;
  }
  lines.forEach(line => {
    const isArrow = line.trim().startsWith('↓') || line.trim().startsWith('→');
    doc.font(isArrow ? 'Helvetica-Bold' : 'Courier')
       .fontSize(8)
       .fillColor(isArrow ? C.orange : C.mid)
       .text(line, ML + 12, fy, { width: PW - 20, lineBreak: false });
    fy += lineH;
  });
  doc.y = startY + h;
  gap(10);
}

// ═══════════════════════════════════════════════════════════════════════════
// COVER PAGE
// ═══════════════════════════════════════════════════════════════════════════
doc.rect(0, 0, doc.page.width, doc.page.height).fill(C.dark);
doc.rect(0, 0, doc.page.width, 8).fill(C.orange);
doc.rect(0, doc.page.height - 8, doc.page.width, 8).fill(C.orange);

doc.font('Helvetica').fontSize(13).fillColor(C.orange)
   .text('TVSD POWER — INDUSTRIAL AUTOMATION CATALOG', ML, 100, { width: PW, align: 'center' });

doc.font('Helvetica-Bold').fontSize(30).fillColor(C.white)
   .text('Complete Web Development', ML, 140, { width: PW, align: 'center' });
doc.font('Helvetica-Bold').fontSize(30).fillColor(C.orange)
   .text('Learning Guide', ML, 180, { width: PW, align: 'center' });

doc.moveTo(ML + 60, 230).lineTo(ML + PW - 60, 230).strokeColor(C.orange).lineWidth(1.5).stroke();

doc.font('Helvetica').fontSize(12).fillColor('#9CA3AF')
   .text('Based entirely on your own project source code', ML, 250, { width: PW, align: 'center' });
doc.font('Helvetica').fontSize(11).fillColor('#6B7280')
   .text('Zero prior knowledge assumed', ML, 272, { width: PW, align: 'center' });

// Tech badges
const techs = ['Angular 17', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'RxJS', 'CSS', 'HTML'];
let bx = ML + 20;
let by = 320;
techs.forEach((t, i) => {
  if (i === 4) { bx = ML + 20; by = 355; }
  const w = doc.widthOfString(t, { fontSize: 9 }) + 20;
  doc.roundedRect(bx, by, w, 22, 4).fill(C.orange).fillOpacity(0.15).stroke();
  doc.rect(bx, by, w, 22).fillOpacity(0);
  doc.font('Helvetica-Bold').fontSize(9).fillColor(C.orange).text(t, bx + 8, by + 6, { lineBreak: false });
  bx += w + 10;
});
doc.fillOpacity(1);

// Stats
const stats = [['15', 'Sections'], ['40+', 'Functions\nExplained'], ['5', 'Flow\nDiagrams'], ['40+', 'Terms in\nGlossary']];
let sx = ML + 20; const sy = 420;
stats.forEach(([num, label]) => {
  const sw = (PW - 40) / 4 - 10;
  doc.roundedRect(sx, sy, sw, 70, 6).fill('#FFFFFF').fillOpacity(0.05).stroke();
  doc.fillOpacity(1);
  doc.font('Helvetica-Bold').fontSize(22).fillColor(C.orange).text(num, sx, sy + 12, { width: sw, align: 'center' });
  doc.font('Helvetica').fontSize(8).fillColor('#9CA3AF').text(label, sx, sy + 40, { width: sw, align: 'center' });
  sx += sw + 13;
});
doc.fillOpacity(1);

doc.font('Helvetica').fontSize(9).fillColor('#4B5563')
   .text('Technologies: Angular 17 · TypeScript · Node.js · Express · MongoDB · Mongoose · RxJS · HTML5 · CSS3',
         ML, doc.page.height - 80, { width: PW, align: 'center' });
doc.font('Helvetica').fontSize(9).fillColor('#374151')
   .text(`Generated: ${new Date().toLocaleDateString('en-GB', { day:'2-digit', month:'long', year:'numeric' })}`,
         ML, doc.page.height - 60, { width: PW, align: 'center' });

pageNumber = 1;

// ═══════════════════════════════════════════════════════════════════════════
// TABLE OF CONTENTS
// ═══════════════════════════════════════════════════════════════════════════
newPage();
doc.rect(0, 0, doc.page.width, 8).fill(C.orange);
doc.y = MT;
doc.font('Helvetica-Bold').fontSize(20).fillColor(C.dark).text('Table of Contents', ML, y(), { width: PW });
gap(8);
rule(C.orange);

const toc = [
  ['1',  'How the Whole Project is Structured'],
  ['2',  'The Technology Stack'],
  ['3',  'How a Web Page Loads — The Full Flow'],
  ['4',  'HTML — The Skeleton of Every Page'],
  ['5',  'CSS — Making Things Look Good'],
  ['6',  'JavaScript & TypeScript — Making Things Work'],
  ['7',  'Angular — The Frontend Framework'],
  ['8',  'The Backend — Node.js & Express'],
  ['9',  'The Database — MongoDB & Mongoose'],
  ['10', 'How the Frontend Talks to the Backend'],
  ['11', 'Every Function in the Project — Explained'],
  ['12', 'Complete Data Flow Diagrams'],
  ['13', 'Environment & Configuration'],
  ['14', 'Key Concepts Glossary'],
  ['15', 'Quick Reference — What Each File Does'],
];

toc.forEach(([num, title]) => {
  const startY = y();
  doc.font('Helvetica-Bold').fontSize(10).fillColor(C.orange)
     .text(num + '.', ML, startY, { width: 24, continued: false });
  doc.font('Helvetica').fontSize(10).fillColor(C.mid)
     .text(title, ML + 28, startY, { width: PW - 60 });
  doc.moveTo(ML + 28, y()).lineTo(ML + PW - 40, y()).dash(2, { space: 3 }).strokeColor(C.border).lineWidth(0.5).stroke();
  doc.undash();
  gap(4);
});

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 1 — PROJECT STRUCTURE
// ═══════════════════════════════════════════════════════════════════════════
heading1('1. How the Whole Project is Structured');

body('Your project has two separate programs that work together. Think of them as two different workers doing different jobs:');
gap(6);

infoBox('BACKEND (The Waiter)',
  'Runs on your computer at port 5000. Receives requests, fetches data from the database, and sends it back. Written in Node.js.',
  '#FFF7ED', C.orange);

infoBox('FRONTEND (The Restaurant)',
  'Runs in the browser at port 4200. This is what users see and interact with. Written in Angular. Asks the backend for data.',
  '#EFF6FF', C.blue);

gap(6);
heading3('Folder Structure');

codeBlock([
  'plc-inverter/',
  '├── backend/                    ← THE SERVER (Node.js) — port 5000',
  '│   ├── server.js               Main server — handles all HTTP requests',
  '│   ├── config/db.js            Connects to MongoDB database',
  '│   ├── models/Product.js       Defines what a Product looks like',
  '│   └── seed.js                 Fills database with 6 sample products',
  '│',
  '└── frontend/                   ← THE WEBSITE (Angular) — port 4200',
  '    └── src/',
  '        ├── index.html          The one HTML page (Angular replaces it)',
  '        ├── main.ts             Entry point — boots Angular',
  '        ├── styles.css          Global styles for every page',
  '        ├── environments/       Config (API URL, contact info)',
  '        └── app/',
  '            ├── app.component.* Root component — holds everything',
  '            ├── app.config.ts   Registers global services',
  '            ├── services/       ProductService — makes HTTP calls',
  '            ├── pages/catalog/  The product listing page',
  '            └── components/',
  '                ├── header/     Top navigation bar',
  '                ├── footer/     Bottom info section',
  '                └── product-detail-modal/  Product popup dialog',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 2 — TECHNOLOGY STACK
// ═══════════════════════════════════════════════════════════════════════════
heading1('2. The Technology Stack');

body('Every technology in this project was chosen for a specific job. Here is what each one does:');
gap(8);

doc._tableRowCount = 0;
tableRow(['Technology', 'What It Is', 'Your Project Uses It For'], [0.18, 0.32, 0.50], true);
[
  ['HTML',          'Markup language',                     'Every .html file — defines page structure'],
  ['CSS',           'Styling language',                    'Colors, layout, fonts, animations'],
  ['TypeScript',    'JavaScript with strict types',        'All .ts files — all Angular logic'],
  ['JavaScript',    'Programming language',                'Backend server.js and config files'],
  ['Angular 17',    'Frontend framework by Google',        'Building the entire interactive UI'],
  ['Node.js',       'JS runtime outside the browser',      'Running the backend server'],
  ['Express',       'Web framework for Node.js',           'Defining API routes and middleware'],
  ['MongoDB',       'Document database',                   'Storing product data as JSON objects'],
  ['Mongoose',      'MongoDB helper library',              'Product schema, queries, validation'],
  ['RxJS',          'Reactive programming library',        'Debounced search, HTTP call streams'],
  ['helmet',        'Security middleware',                  'Adds HTTP security headers automatically'],
  ['cors',          'Cross-origin middleware',             'Allows Angular (4200) to call backend (5000)'],
  ['dotenv',        'Environment variable loader',         'Reads .env file for PORT, MONGO_URI'],
  ['express-rate-limit','Rate limiting middleware',        'Max 100 requests per 15 min per IP'],
].forEach(r => tableRow(r, [0.18, 0.32, 0.50]));

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 3 — HOW A WEB PAGE LOADS
// ═══════════════════════════════════════════════════════════════════════════
heading1('3. How a Web Page Loads — The Full Flow');

body('This is the complete journey from "user opens browser" to "products appear on screen". Every step happens automatically.');
gap(8);

flowBox([
  'STEP 1:  Browser opens http://localhost:4200',
  '  ↓',
  'STEP 2:  Angular serves index.html (contains only <app-root></app-root>)',
  '  ↓',
  'STEP 3:  main.ts runs — bootstrapApplication(AppComponent, appConfig)',
  '         This is the ignition key. Angular starts up.',
  '  ↓',
  'STEP 4:  AppComponent loads — renders Header + Catalog + Footer',
  '  ↓',
  'STEP 5:  CatalogComponent ngOnInit() fires',
  '         Calls productService.getCategories() AND productService.getProducts()',
  '  ↓',
  'STEP 6:  HTTP GET request → http://localhost:5000/api/products',
  '  ↓',
  'STEP 7:  Express server receives request, queries MongoDB',
  '  ↓',
  'STEP 8:  MongoDB returns 6 product documents',
  '  ↓',
  'STEP 9:  Express sends JSON back: { total: 6, products: [...] }',
  '  ↓',
  'STEP 10: Angular receives data, updates this.products array',
  '  ↓',
  'STEP 11: Angular re-renders HTML — product cards appear on screen ✓',
], 'Page Load Flow');

infoBox('Key Insight',
  'The Angular app and the backend server are two SEPARATE programs running at the same time. Angular runs in the browser at port 4200. The server runs on your computer at port 5000. They communicate over HTTP like two people passing notes.',
  '#FFF7ED', C.orange);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 4 — HTML
// ═══════════════════════════════════════════════════════════════════════════
heading1('4. HTML — The Skeleton of Every Page');

body('HTML (HyperText Markup Language) uses TAGS — words in angle brackets — to define the structure of a page. Tags wrap content and tell the browser what kind of content it is.');

heading3('Basic Tags Used in Your Project');
codeBlock([
  '<h2>This is a heading</h2>           ← Headings: h1 (biggest) to h6 (smallest)',
  '<p>This is a paragraph</p>           ← A block of text',
  '<div>This is a container</div>       ← A generic box (for grouping)',
  '<span>Inline text</span>             ← Inline content (inside a line)',
  '<ul><li>Item</li></ul>               ← Unordered list with bullet points',
  '<a href="https://...">Link</a>       ← A clickable link',
  '<img src="photo.png" alt="desc" />  ← An image',
  '<button>Click me</button>            ← A clickable button',
  '<input type="text" />                ← A text input field',
  '<header>Top section</header>         ← Semantic: page header',
  '<main>Main content</main>            ← Semantic: main content area',
  '<footer>Bottom section</footer>      ← Semantic: page footer',
  '<aside>Sidebar</aside>               ← Semantic: sidebar content',
  '<code>monospace text</code>          ← For code or model numbers',
  '<dl><dt>Key</dt><dd>Value</dd></dl>  ← Definition list (used in specs table)',
]);

heading3('HTML Attributes — Extra Information on Tags');
codeBlock([
  '<img src="image.png"            ← WHERE the image file is',
  '     alt="Product photo"        ← Text description for screen readers',
  '     loading="lazy"             ← Do not load until user scrolls to it',
  '     class="card-img" />        ← CSS class name to apply styles',
  '',
  '<a href="tel:+1234567"          ← Makes phone number dialable on mobile',
  '   target="_blank"              ← Opens link in a new browser tab',
  '   rel="noopener noreferrer"    ← Security: dont share browser info',
  '   class="btn-orange">',
  '  Call Us',
  '</a>',
  '',
  'aria-label="Close dialog"       ← Describes element for screen readers',
  'aria-hidden="true"              ← Hides decorative elements from screen readers',
  'role="dialog"                   ← Tells assistive tech this is a popup dialog',
  'maxlength="100"                 ← Limits input to 100 characters',
  'autocomplete="off"              ← Turns off browser autocomplete suggestions',
]);

heading3('Your index.html Explained Line by Line');
codeBlock([
  '<!doctype html>                 ← Tells browser: this is HTML5 format',
  '<html lang="en">               ← The whole document. lang= for accessibility',
  '<head>                         ← Invisible setup information',
  '  <meta charset="utf-8">       ← Support all characters (accents, emojis)',
  '  <title>TVSD Power</title>    ← The text shown in the browser tab',
  '  <base href="/">              ← Angular REQUIRES this for URL routing',
  '  <meta name="viewport"        ← Makes mobile layout work correctly',
  '        content="width=device-width, initial-scale=1">',
  '  <meta name="description"..> ← Google search result description',
  '</head>',
  '<body>',
  '  <app-root></app-root>        ← Angular replaces this with the whole app',
  '</body>',
  '</html>',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 5 — CSS
// ═══════════════════════════════════════════════════════════════════════════
heading1('5. CSS — Making Things Look Good');

body('CSS (Cascading Style Sheets) controls how HTML elements look — their colors, size, position, spacing, and animations.');

heading3('Basic CSS Syntax');
codeBlock([
  'selector {            ← Which HTML element to style',
  '  property: value;   ← What to change and how',
  '}',
  '',
  '/* Example from your project: */',
  '.product-card {',
  '  background: #fff;            ← White background',
  '  border: 1px solid #e8e8e8;  ← Thin grey border all around',
  '  border-radius: 8px;          ← Rounded corners',
  '  box-shadow: 0 1px 4px rgba(0,0,0,.08); ← Subtle shadow',
  '}',
]);

heading3('CSS Variables (Custom Properties) — from styles.css');
body('Variables let you define a colour once and reuse it everywhere. If you change it in one place, it updates the whole site.');
codeBlock([
  ':root {                     ← :root means "apply to the entire page"',
  '  --orange:      #FF6A00;   ← Define --orange as a variable',
  '  --border:      #E8E8E8;',
  '  --text-primary:#222222;',
  '  --shadow-sm:   0 1px 4px rgba(0,0,0,.08);',
  '}',
  '',
  '.btn-orange {',
  '  background: var(--orange); ← USE the variable — reads #FF6A00',
  '  border: 1px solid var(--border);',
  '}',
  '/* Change --orange once → every button updates automatically */',
]);

heading3('Flexbox — How Your Card Layout Works');
codeBlock([
  '.product-card {',
  '  display: flex;           ← Turn on flexbox layout',
  '  flex-direction: row;     ← Items go LEFT to RIGHT (default)',
  '  gap: 0;                  ← Space between items',
  '  align-items: center;     ← Vertically CENTER items in the row',
  '}',
  '/* Result: IMAGE | INFO | BUTTONS in a horizontal row */',
  '',
  '.card-actions {',
  '  display: flex;',
  '  flex-direction: column;  ← Items stack TOP to BOTTOM',
  '  justify-content: center; ← Centre items vertically',
  '  gap: 10px;               ← 10px space between buttons',
  '}',
]);

heading3('CSS Grid — Used in Footer Layout');
codeBlock([
  '.footer-inner {',
  '  display: grid;',
  '  grid-template-columns: 2fr 1fr 1fr 1.2fr;',
  '  /* 4 columns. fr = fraction of available space.',
  '     2fr = twice as wide as 1fr */',
  '  gap: 32px;   ← Space between columns AND rows',
  '}',
  '',
  '@media (max-width: 900px) {',
  '  .footer-inner { grid-template-columns: 1fr 1fr; }',
  '  /* On tablet: switch to 2 columns */',
  '}',
  '@media (max-width: 480px) {',
  '  .footer-inner { grid-template-columns: 1fr; }',
  '  /* On phone: switch to 1 column (stacked) */',
  '}',
]);

heading3('Position — Controlling Where Elements Sit');
codeBlock([
  'position: static;   ← DEFAULT. Follows normal document flow.',
  'position: relative; ← Stays in flow but can be offset with top/left.',
  'position: absolute; ← Removed from flow, placed relative to nearest',
  '                       positioned parent. Used for HOT badge on cards.',
  'position: fixed;    ← Stays in place even when you scroll.',
  '                       Used for: modal overlay, sticky header.',
  'position: sticky;   ← Like relative until you scroll past it,',
  '                       then it sticks to top. Used for: .top-bar.',
]);

heading3('CSS Animations — Spinner and Fade-in');
codeBlock([
  '@keyframes spin {',
  '  to { transform: rotate(360deg); }  ← Rotate 360 degrees at end',
  '}',
  '.spinner {',
  '  animation: spin 0.8s linear infinite;',
  '  /*         name  time    timing  repeat */',
  '}',
  '',
  '@keyframes fadeUp {',
  '  from { opacity: 0; transform: translateY(8px); } ← Invisible, 8px down',
  '  to   { opacity: 1; transform: translateY(0);   } ← Visible, normal pos',
  '}',
  '.fade-up { animation: fadeUp 0.25s ease forwards; }',
  '/* forwards = stay at the "to" state after animation ends */',
]);

heading3('Pseudo-classes — Styling Based on State');
codeBlock([
  '.btn-orange:hover  { background: #e55b00; }    ← Mouse is over it',
  '.search-input:focus { border-color: orange; }  ← User is typing in it',
  '.spec-row:nth-child(even) { background: #fafafa; } ← Every second row',
  '.spec-row:last-child { border-bottom: none; }  ← Only the final row',
  ':focus-visible { outline: 2px solid var(--orange); } ← Keyboard focus',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 6 — JAVASCRIPT & TYPESCRIPT
// ═══════════════════════════════════════════════════════════════════════════
heading1('6. JavaScript & TypeScript — Making Things Work');

body('JavaScript is the programming language of the web. TypeScript is JavaScript with TYPES added — it catches mistakes before the code even runs.');

heading3('Variables');
codeBlock([
  'const PORT = 5000;       ← const: value NEVER changes after set',
  'let searchTerm = "";     ← let: value CAN be changed later',
  'var oldStyle = true;     ← var: old style, avoid using it',
  '',
  '// TypeScript adds type safety:',
  'const name: string = "Siemens";   ← Must be text',
  'const count: number = 6;          ← Must be a number',
  'const active: boolean = true;     ← Must be true or false',
]);

heading3('Interfaces — TypeScript Blueprints');
codeBlock([
  '// From product.service.ts:',
  'export interface Product {',
  '  _id: string;                          ← Must have _id as text',
  '  name: string;',
  '  category: "PLC" | "Inverter" | "Display"; ← Only these 3 values allowed',
  '  brand: string;',
  '  specs: { [key: string]: string };     ← Object with string keys and values',
  '  featured: boolean;',
  '}',
  '// If a Product object is missing any field, TypeScript shows an error.',
]);

heading3('Operators — A Complete Reference');
codeBlock([
  '// ARITHMETIC',
  '+  -  *  /        ← add, subtract, multiply, divide',
  '%                 ← remainder: 10 % 3 = 1',
  'Math.min(a, b)    ← returns the smaller number',
  'parseInt("50")    ← converts "50" (string) to 50 (number)',
  '',
  '// COMPARISON',
  '===               ← strictly equal: "5" === 5 is FALSE (different types)',
  '!==               ← strictly not equal',
  '>  <  >=  <=      ← greater than, less than, etc.',
  '',
  '// LOGICAL',
  '&&                ← AND: both must be true',
  '||                ← OR: at least one must be true',
  '!                 ← NOT: flips true to false',
  '',
  '// SPECIAL',
  'process.env.PORT || 5000    ← If PORT is not set, use 5000',
  'closeBtn?.focus()           ← If closeBtn exists, call .focus()',
  'this.product?.modelNumber   ← If product is null, return undefined (no crash)',
]);

heading3('Template Literals — Strings with Variables');
codeBlock([
  '// Old style (hard to read):',
  'const url = "https://wa.me/" + phone + "?text=" + message;',
  '',
  '// Template literal with backticks (clean and readable):',
  'const url = `https://wa.me/${phone}?text=${message}`;',
  '// ${} inserts ANY JavaScript expression directly into the string',
]);

heading3('Ternary Operator — One-line If/Else');
codeBlock([
  '// Full if/else:',
  'let suffix;',
  'if (totalCount !== 1) { suffix = "s"; } else { suffix = ""; }',
  '',
  '// Ternary (same thing, one line):',
  'const suffix = totalCount !== 1 ? "s" : "";',
  '//             condition        ? if-true : if-false',
  '',
  '// Used in catalog template:',
  '{{ totalCount !== 1 ? "s" : "" }}    ← "1 product" vs "6 products"',
]);

heading3('Destructuring — Pulling Out Multiple Values');
codeBlock([
  '// Object destructuring:',
  'const { category, search, featured } = req.query;',
  '// Same as writing:',
  'const category = req.query.category;',
  'const search   = req.query.search;',
  '',
  '// Array destructuring:',
  'const [products, total] = await Promise.all([query1, query2]);',
  '// products = first result, total = second result',
]);

heading3('Spread Operator — Copying Objects');
codeBlock([
  '// The ... copies all properties from an object:',
  'const updated = { ...product, imageUrl: newUrl };',
  '// Creates a NEW object with ALL of product properties,',
  '// but imageUrl is overwritten with newUrl.',
  '',
  '// Used in catalog to fix image URLs:',
  'this.products = response.products.map(p => ({',
  '  ...p,                                      ← copy everything',
  '  imageUrl: this.productService.resolveImageUrl(p.imageUrl)',
  '}));',
]);

heading3('async / await — Handling Slow Operations');
codeBlock([
  '// Network calls and database queries take TIME.',
  '// async/await lets you WAIT for them without freezing the program.',
  '',
  '// Without async/await (hard to read):',
  'mongoose.connect(uri).then(conn => {',
  '  console.log("Connected");',
  '}).catch(err => { console.error(err); });',
  '',
  '// With async/await (reads like normal code):',
  'const connectDB = async () => {   ← async: this function can use await',
  '  try {',
  '    const conn = await mongoose.connect(uri);  ← WAIT here until connected',
  '    console.log("Connected: " + conn.connection.host);',
  '  } catch (error) {              ← If ANYTHING goes wrong, jump here',
  '    console.error(error.message);',
  '    process.exit(1);             ← Shut down. No DB = no point running.',
  '  }',
  '};',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 7 — ANGULAR
// ═══════════════════════════════════════════════════════════════════════════
heading1('7. Angular — The Frontend Framework');

body('Angular organises your UI into COMPONENTS. Each component is a self-contained piece of the page with its own HTML, CSS, and TypeScript logic.');

heading3('The @Component Decorator');
codeBlock([
  '@Component({',
  '  selector: "app-header",    ← The HTML tag: <app-header></app-header>',
  '  standalone: true,          ← Manages its own imports (Angular 17 style)',
  '  imports: [CommonModule],   ← What Angular features this component needs',
  '  templateUrl: "./header.component.html",  ← The HTML file',
  '  styleUrls: ["./header.component.css"]    ← The CSS file',
  '})',
  'export class HeaderComponent {',
  '  readonly phoneNumber = environment.contact.phone;',
  '}',
]);

heading3('Template Syntax — Angular HTML Superpowers');
codeBlock([
  '// 1. INTERPOLATION — Show a variable value:',
  '{{ phoneNumber }}              ← Displays the value from TypeScript',
  '{{ totalCount !== 1 ? "s" : "" }}  ← Can include expressions',
  '',
  '// 2. PROPERTY BINDING — Set HTML attributes dynamically:',
  '[href]="whatsappUrl"           ← href set from TypeScript property',
  '[src]="product.imageUrl"       ← src comes from product data',
  '[class.active]="selectedCategory === cat"  ← Add CSS class conditionally',
  '[attr.aria-label]="\'View \' + product.name"  ← Set HTML attribute',
  '',
  '// 3. EVENT BINDING — Respond to user actions:',
  '(click)="onClose()"           ← Call method when clicked',
  '(input)="onSearchChange()"    ← Called every time user types',
  '(click)="$event.stopPropagation()"  ← Stop click from bubbling up',
  '',
  '// 4. TWO-WAY BINDING — Sync input and TypeScript:',
  '[(ngModel)]="searchTerm"',
  '// When user types: searchTerm updates automatically',
  '// When searchTerm changes in code: input shows new value',
  '// Its a two-way street: UI <-> TypeScript',
]);

heading3('@if and @for — Angular 17 Control Flow');
codeBlock([
  '// @if — Conditional rendering:',
  '@if (loading) {',
  '  <div class="spinner"></div>    ← Only shown when loading = true',
  '}',
  '',
  '@if (product.imageUrl) {',
  '  <img [src]="product.imageUrl" />  ← Has an image',
  '} @else {',
  '  <div>No image</div>               ← No image',
  '}',
  '',
  '// @for — Loop (like a for-each):',
  '@for (product of products; track product._id) {',
  '  <li>{{ product.name }}</li>   ← Creates one <li> per product',
  '}',
  '// track product._id: tells Angular which item is which',
  '// (makes updates fast — Angular only re-renders changed items)',
  '',
  '// Loop with index (to show only first 4 specs):',
  '@for (spec of product.specs | keyvalue; track spec.key; let i = $index) {',
  '  @if (i < 4) { ... }     ← $index is the current position: 0, 1, 2, 3...',
  '}',
]);

heading3('Lifecycle Hooks — Angular Calls These Automatically');

gap(4);
infoBox('ngOnInit()', 'Called ONCE when component is created and ready. Use it to load data and set up subscriptions. CatalogComponent uses this to fetch products from the API.', '#F0FDF4', C.green);
infoBox('ngAfterViewInit()', 'Called ONCE after Angular has built the HTML. The DOM (page elements) now exist. The modal uses this to move keyboard focus to the close button.', '#F0FDF4', C.green);
infoBox('ngOnDestroy()', 'Called ONCE before component is removed from the page. Use it to cancel subscriptions and clean up resources. The modal restores scroll and returns keyboard focus here.', '#F0FDF4', C.green);

heading3('@Input and @Output — Parent ↔ Child Communication');
codeBlock([
  '// @Input: Parent passes data DOWN to child',
  '// In product-detail-modal.component.ts:',
  '@Input() product!: Product;   ← ! means "I promise this will be set"',
  '',
  '// In app.component.html (the parent):',
  '<app-product-detail-modal [product]="selectedProduct">',
  '// [product] passes selectedProduct into the modal component',
  '',
  '// @Output + EventEmitter: Child sends events UP to parent',
  '// In catalog.component.ts:',
  '@Output() viewProduct = new EventEmitter<Product>();',
  '',
  'openProductDetail(product: Product): void {',
  '  this.viewProduct.emit(product);   ← Fire the event, send product up',
  '}',
  '',
  '// In app.component.html (the parent):',
  '<app-catalog (viewProduct)="selectedProduct = $event">',
  '// $event = the product that was emitted',
  '// When event fires: selectedProduct = that product',
  '// This causes the modal to appear (@if selectedProduct)',
]);

heading3('@HostListener — Listening to Browser Events');
codeBlock([
  '// From product-detail-modal.component.ts:',
  '@HostListener("document:keydown.escape")',
  'onEscape(): void {',
  '  this.onClose();',
  '}',
  '// Listens to the ENTIRE document for Escape key press.',
  '// When Escape is pressed anywhere, the modal closes.',
  '// document: means listen on the whole page, not just this component.',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 8 — BACKEND
// ═══════════════════════════════════════════════════════════════════════════
heading1('8. The Backend — Node.js & Express');

body('The backend is a server — a program that waits for requests and sends back data. Your server.js file handles every incoming HTTP call.');

heading3('Middleware — Code That Runs on Every Request');
codeBlock([
  '// Middleware runs IN ORDER before the route handler.',
  '// Think of it as a series of checkpoints.',
  '',
  'app.use(helmet({...}));         ← CHECKPOINT 1: Add security headers',
  'app.use(cors({...}));           ← CHECKPOINT 2: Check if origin is allowed',
  'app.use(express.json({...}));   ← CHECKPOINT 3: Parse JSON body',
  'app.use("/api/", apiLimiter);   ← CHECKPOINT 4: Check rate limit',
  '// Then finally: the actual route handler runs',
]);

heading3('The Rate Limiter');
codeBlock([
  'const apiLimiter = rateLimit({',
  '  windowMs: 15 * 60 * 1000, ← 15 minutes (in milliseconds)',
  '  max: 100,                  ← Max 100 requests per window per IP',
  '  message: { message: "Too many requests. Try again later." }',
  '});',
  '// Protects against bots or automated attacks hammering your server.',
]);

heading3('API Routes — The URLs Your Backend Exposes');
codeBlock([
  '// GET /api/health',
  'app.get("/api/health", (_req, res) => {',
  '  res.json({ status: "ok", timestamp: new Date().toISOString() });',
  '  // _req: underscore = "I receive this but do not use it"',
  '  // new Date().toISOString() = "2025-06-23T10:30:00.000Z"',
  '});',
  '',
  '// GET /api/categories',
  'app.get("/api/categories", async (_req, res) => {',
  '  const categories = await Product.distinct("category");',
  '  // distinct() finds ALL unique values for the category field',
  '  // Returns: ["Display", "Inverter", "PLC"]',
  '  res.json(["All", ...categories.sort()]);',
  '  // Spread (...) puts array items in: ["All","Display","Inverter","PLC"]',
  '  // .sort() alphabetises them',
  '});',
]);

codeBlock([
  '// GET /api/products  (with optional filters)',
  'app.get("/api/products", async (req, res) => {',
  '  const { category, search, featured, limit, skip } = req.query;',
  '  // req.query holds URL parameters:',
  '  // /api/products?category=PLC&search=siemens',
  '',
  '  const query = {};  ← Start with empty query (matches everything)',
  '',
  '  if (category && category !== "All") {',
  '    const valid = ["PLC", "Inverter", "Display"];',
  '    if (!valid.includes(category)) {',
  '      return res.status(400).json({ message: "Invalid category." });',
  '    }',
  '    query.category = category;  ← Filter: { category: "PLC" }',
  '  }',
  '',
  '  if (search) {',
  '    // Escape special regex characters from user input:',
  '    const escaped = search.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\\\$&");',
  '    query.$or = [          ← $or: match if ANY condition is true',
  '      { name:        { $regex: escaped, $options: "i" } },',
  '      { brand:       { $regex: escaped, $options: "i" } },',
  '      { modelNumber: { $regex: escaped, $options: "i" } },',
  '    ];',
  '    // $regex: search by pattern',
  '    // $options: "i" = case-insensitive ("siemens" finds "Siemens")',
  '  }',
  '',
  '  const [products, total] = await Promise.all([',
  '    Product.find(query).sort({ featured: -1, createdAt: -1 })',
  '                       .limit(50).skip(0),',
  '    Product.countDocuments(query)',
  '  ]);',
  '  // Promise.all: runs BOTH queries at the SAME TIME (faster)',
  '  // .sort({ featured: -1 }): featured items come first',
  '  // .limit(50): return at most 50 products',
  '  res.json({ total, products });',
  '});',
]);

heading3('HTTP Status Codes');
gap(4);
doc._tableRowCount = 0;
tableRow(['Code', 'Name', 'Meaning'], [0.12, 0.2, 0.68], true);
[
  ['200', 'OK',                 'Request succeeded. Default for res.json({})'],
  ['400', 'Bad Request',        'Client sent invalid data (bad category, bad ID)'],
  ['404', 'Not Found',          'Product with that ID does not exist in the database'],
  ['500', 'Internal Server Error','Something crashed on the server side'],
].forEach(r => tableRow(r, [0.12, 0.2, 0.68]));

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 9 — DATABASE
// ═══════════════════════════════════════════════════════════════════════════
heading1('9. The Database — MongoDB & Mongoose');

body('MongoDB stores data as DOCUMENTS (like JSON objects). A group of documents is called a COLLECTION (like a table in traditional databases).');

heading3('MongoDB vs Traditional SQL');
gap(4);
doc._tableRowCount = 0;
tableRow(['SQL (Traditional)', 'MongoDB'], [0.5, 0.5], true);
[
  ['Table: products', 'Collection: products'],
  ['Row: | 1 | Siemens | PLC |', 'Document: { _id: "...", name: "Siemens S7", category: "PLC" }'],
  ['Column types are rigid', 'Each document can have different fields'],
  ['Structured queries in SQL', 'Flexible queries using JSON'],
].forEach(r => tableRow(r, [0.5, 0.5]));

heading3('The Product Schema — models/Product.js');
codeBlock([
  'const productSchema = new mongoose.Schema({',
  '  name: {',
  '    type: String,      ← Must be text',
  '    required: true,    ← Cannot save without this field',
  '    trim: true         ← Auto-removes spaces at start/end',
  '  },',
  '  category: {',
  '    type: String,',
  '    enum: ["PLC", "Inverter", "Display"],  ← Only 3 valid values',
  '  },',
  '  modelNumber: {',
  '    type: String,',
  '    unique: true,      ← No two products can have same model number',
  '  },',
  '  specs: {',
  '    type: Map,         ← Flexible key-value store',
  '    of: String         ← Each value must be a string',
  '    // Stores: { "Power": "1.5kW", "Voltage": "380V" }',
  '  },',
  '  featured: { type: Boolean, default: false },',
  '  createdAt: { type: Date, default: Date.now }',
  '});',
  '',
  'const Product = mongoose.model("Product", productSchema);',
  '// Creates the Product class with .find(), .findById(), etc.',
]);

heading3('Common Mongoose Query Methods');
codeBlock([
  'Product.find({})                        ← Find ALL products',
  'Product.find({ category: "PLC" })       ← Find where category = PLC',
  'Product.findById("507f1f77bcf86cd...")  ← Find by MongoDB _id',
  'Product.distinct("category")           ← All unique category values',
  'Product.countDocuments({ category: "PLC" }) ← Count matching docs',
  'Product.deleteMany({})                 ← Delete ALL (used in seed.js)',
  'Product.insertMany([...])              ← Insert multiple at once',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 10 — HTTP & RxJS
// ═══════════════════════════════════════════════════════════════════════════
heading1('10. How the Frontend Talks to the Backend');

body('The Angular frontend communicates with the backend using HTTP — the same protocol browsers use to load web pages. Angular\'s HttpClient makes this straightforward.');

heading3('Your API Endpoints');
codeBlock([
  'GET http://localhost:5000/api/health',
  '    → { "status": "ok", "timestamp": "..." }',
  '',
  'GET http://localhost:5000/api/categories',
  '    → ["All", "Display", "Inverter", "PLC"]',
  '',
  'GET http://localhost:5000/api/products',
  '    → { "total": 6, "products": [...] }',
  '',
  'GET http://localhost:5000/api/products?category=PLC',
  '    → { "total": 2, "products": [2 PLCs] }',
  '',
  'GET http://localhost:5000/api/products?search=siemens',
  '    → { "total": 2, "products": [Siemens products] }',
  '',
  'GET http://localhost:5000/api/products/507f1f77bcf86cd799439011',
  '    → { one specific product object }',
]);

heading3('What is an Observable? (RxJS)');
infoBox('Observable Explained Simply',
  'An Observable is like a recipe for getting data. Writing the recipe does not cook anything. When you SUBSCRIBE to it, the cooking (HTTP call) actually starts. The Observable can then deliver one or more values over time, and you handle them in next/error/complete callbacks.',
  '#EFF6FF', C.blue);

codeBlock([
  '// Observable does NOT fetch data immediately:',
  'const order = productService.getProducts({});',
  '// Nothing has happened yet. The order form is filled out but not submitted.',
  '',
  '// SUBSCRIBING actually starts the HTTP request:',
  'order.subscribe({',
  '  next: (response) => { this.products = response.products; },',
  '  error: (err) => { this.error = "Could not load products."; }',
  '});',
]);

heading3('The Debounced Search Pipeline — RxJS Operators Explained');
codeBlock([
  'this.searchSubject.pipe(',
  '',
  '  debounceTime(300),',
  '  // WAIT 300ms after the LAST keystroke before doing anything.',
  '  // User types "Siemens" (7 keys) → only 1 API call, not 7.',
  '  // Without this: every keystroke triggers a separate HTTP request.',
  '',
  '  distinctUntilChanged(),',
  '  // Only proceed if the value actually CHANGED.',
  '  // Prevents re-fetching if user presses arrow keys without typing.',
  '',
  '  switchMap(() => {',
  '    // For each signal: start a new HTTP call.',
  '    // "switch" means: if a new call starts before the old one',
  '    // finishes, CANCEL the old one. Always shows latest results.',
  '    this.loading = true;',
  '    return this.productService.getProducts({',
  '      category: this.selectedCategory,',
  '      search: this.searchTerm.trim() || undefined',
  '    });',
  '  })',
  '',
  ').subscribe({',
  '  next: (response) => {',
  '    this.products = response.products;',
  '    this.totalCount = response.total;',
  '    this.loading = false;',
  '  },',
  '  error: (err) => {',
  '    this.error = "Could not load products.";',
  '    this.loading = false;',
  '  }',
  '});',
]);

heading3('Search Flow — Step by Step');
flowBox([
  'User types "S" → onSearchChange() → searchSubject.next()',
  '  → debounceTime starts 300ms timer',
  'User types "Si" → searchSubject.next() → timer RESETS',
  'User types "Sie" → timer resets again',
  '  ...300ms of silence...',
  '  ↓',
  'distinctUntilChanged() → is "Sie" different from last value? YES',
  '  ↓',
  'switchMap fires → productService.getProducts({ search: "Sie" })',
  '  ↓',
  'HTTP GET http://localhost:5000/api/products?search=Sie',
  '  ↓',
  'MongoDB: { $or: [name, brand, modelNumber] matching "Sie" }',
  '  ↓',
  'Returns: { total: 2, products: [Siemens S7-1200, Siemens KTP700] }',
  '  ↓',
  'subscribe next() → this.products updated → Angular re-renders cards',
], 'Debounced Search Flow');

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 11 — EVERY FUNCTION
// ═══════════════════════════════════════════════════════════════════════════
heading1('11. Every Function in the Project — Explained');

heading2('config/db.js');
heading3('connectDB()');
codeBlock([
  'const connectDB = async () => {',
  '  try {',
  '    const conn = await mongoose.connect(',
  '      process.env.MONGO_URI || "mongodb://127.0.0.1:27017/industrial_db"',
  '    );',
  '    console.log(`MongoDB Connected: ${conn.connection.host}`);',
  '  } catch (error) {',
  '    console.error(`MongoDB Connection Error: ${error.message}`);',
  '    process.exit(1);  ← Exit with code 1 = failure',
  '  }',
  '};',
]);
body('PURPOSE: Connects to MongoDB. If it fails, the whole server shuts down because there is no point running without a database.');
body('CALLED: Once at the top of server.js — process.env.MONGO_URI reads the database address from the .env file, or falls back to localhost.');

heading2('seed.js');
heading3('seedDB()');
codeBlock([
  'const seedDB = async () => {',
  '  await connectDB();              ← Connect to database first',
  '  await Product.deleteMany({});   ← Wipe ALL existing products',
  '  await Product.insertMany(seedProducts);  ← Insert 6 sample products',
  '  process.exit(0);                ← Exit successfully (0 = success)',
  '};',
  'seedDB();  ← Run immediately when you execute: node seed.js',
]);
body('PURPOSE: Resets the database to a known starting state with 6 test products. Run once with: npm run seed');

heading2('server.js');
heading3('isValidObjectId(id)');
codeBlock([
  'function isValidObjectId(id) {',
  '  return mongoose.Types.ObjectId.isValid(id);',
  '}',
  '// MongoDB IDs are 24-character hex strings like: 507f1f77bcf86cd799439011',
  '// If someone calls /api/products/not-an-id, findById() would crash.',
  '// This checks first and returns a 400 error instead.',
]);

heading2('product.service.ts');
heading3('getProducts(filters)');
body('Builds an HttpParams query string and makes a GET request to /api/products. Returns an Observable of ProductsResponse.');
codeBlock([
  '// HttpParams is IMMUTABLE — .set() returns a NEW object:',
  'let params = new HttpParams();',
  'params = params.set("category", "PLC");  ← Must reassign!',
  '// NOT: params.set("category", "PLC")    ← This does nothing!',
]);

heading3('getCategories()');
body('Fetches [\'All\', \'Display\', \'Inverter\', \'PLC\'] from the backend. Used by CatalogComponent to populate the filter tabs dynamically from the actual database data.');

heading3('resolveImageUrl(imageUrl)');
codeBlock([
  'resolveImageUrl(imageUrl: string): string {',
  '  if (!imageUrl) return "";',
  '  if (imageUrl.startsWith("http")) return imageUrl;  ← Already full URL',
  '  return `${environment.apiUrl}${imageUrl}`;',
  '}',
  '// Database stores:  "/images/plc_siemens.png"',
  '// Frontend needs:   "http://localhost:5000/images/plc_siemens.png"',
]);

heading2('catalog.component.ts');
heading3('ngOnInit()');
body('1. Calls getCategories() to populate filter tabs from the API.  2. Sets up the debounced search subscription (the full RxJS pipe chain).  3. Calls triggerFetch() to load all products immediately on page load.');

heading3('triggerFetch()');
codeBlock([
  'triggerFetch(): void { this.searchSubject.next(); }',
  '// Pushes a signal into the Subject.',
  '// This triggers the entire debounce → HTTP call chain.',
  '// Called by: onSearchChange, clearSearch, selectCategory, resetFilters',
]);

heading3('onSearchChange()');
body('Called every time the user types in the search box (via the (input) event binding). Calls triggerFetch() which feeds the debounce pipeline.');

heading3('clearSearch()');
codeBlock([
  'clearSearch(): void { this.searchTerm = ""; this.triggerFetch(); }',
  '// Clears the search box and immediately reloads all products.',
  '// The clear button (✕) appears only when searchTerm is not empty (@if).',
]);

heading3('selectCategory(category)');
codeBlock([
  'selectCategory(category: string): void {',
  '  this.selectedCategory = category;',
  '  this.triggerFetch();',
  '}',
  '// Changes the active filter and refetches with the new category.',
]);

heading3('openProductDetail(product)');
codeBlock([
  'openProductDetail(product: Product): void {',
  '  this.viewProduct.emit(product);',
  '}',
  '// Fires the @Output event with the clicked product.',
  '// AppComponent catches it: selectedProduct = $event',
  '// This causes the modal to appear (@if selectedProduct).',
]);

heading3('getWhatsappUrl(product)');
body('Builds a WhatsApp link with a pre-filled message containing the product brand, name, and model number. Uses encodeURIComponent() to make the text URL-safe (spaces → %20, etc.).');

heading2('product-detail-modal.component.ts');
heading3('ngOnInit()');
codeBlock([
  'document.body.style.overflow = "hidden";',
  '// Prevents the page BEHIND the modal from scrolling while open.',
  '',
  'this.previousFocus = document.activeElement as HTMLElement;',
  '// Remembers WHICH button had focus before modal opened.',
  '// Restored in ngOnDestroy() so keyboard users return to where they were.',
]);

heading3('ngAfterViewInit()');
codeBlock([
  'const closeBtn = this.el.nativeElement.querySelector(".close-btn");',
  'closeBtn?.focus();',
  '// el.nativeElement = the actual DOM <div> of this component',
  '// querySelector(".close-btn") finds the first matching element',
  '// .focus() moves keyboard focus to the close button',
  '// This makes the modal fully accessible to keyboard-only users.',
]);

heading3('ngOnDestroy()');
codeBlock([
  'document.body.style.overflow = "";   ← Restore page scrolling',
  'this.previousFocus?.focus();          ← Return focus to previous element',
  '// Called when selectedProduct becomes null and modal is removed from DOM.',
]);

heading3('get whatsappUrl() and get emailUrl()');
body('These are COMPUTED PROPERTIES (getters). The get keyword makes them behave like properties but execute as functions. They build fully-formatted WhatsApp and mailto: URLs with the product details pre-filled.');

heading3('onClose()');
codeBlock([
  'onClose(): void { this.close.emit(); }',
  '// Emits the "close" event up to AppComponent.',
  '// AppComponent sets selectedProduct = null.',
  '// Angular removes the modal from the DOM.',
  '// ngOnDestroy() runs automatically when component is removed.',
]);

heading3('copyModelNumber()');
codeBlock([
  'navigator.clipboard.writeText(this.product.modelNumber)',
  '  .then(() => { /* success */ })',
  '  .catch(() => { /* not available — silently ignore */ });',
  '// navigator.clipboard is a browser API for clipboard access.',
  '// .writeText() copies text. Returns a Promise (async operation).',
]);

heading2('footer.component.ts');
heading3('Property initialisation');
codeBlock([
  'readonly currentYear = new Date().getFullYear();',
  '// new Date() = current date and time',
  '// .getFullYear() = just the year number (e.g. 2025)',
  '// readonly = can never be changed after set',
  '',
  'readonly whatsappUrl =',
  '  `https://wa.me/${environment.contact.whatsappNumber}?text=` +',
  '  encodeURIComponent("Hello, I am interested in your products.");',
  '// encodeURIComponent converts spaces/special chars to URL-safe form',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 12 — FLOW DIAGRAMS
// ═══════════════════════════════════════════════════════════════════════════
heading1('12. Complete Data Flow Diagrams');

heading2('Flow 1 — Page First Opens');
flowBox([
  'Browser opens http://localhost:4200',
  '  ↓',
  'Angular serves index.html (just <app-root> tag)',
  '  ↓',
  'main.ts: bootstrapApplication(AppComponent, appConfig)',
  '  ↓',
  'AppComponent renders: <app-header> + <app-catalog> + <app-footer>',
  '  ↓',
  'HeaderComponent: reads environment.ts → phoneNumber, whatsappUrl',
  '  ↓',
  'CatalogComponent ngOnInit() fires:',
  '  → productService.getCategories()',
  '     → HTTP GET :5000/api/categories',
  '     → MongoDB: Product.distinct("category")',
  '     → returns ["All", "Display", "Inverter", "PLC"]',
  '     → categories[] updated → filter tabs re-render',
  '  → triggerFetch() → searchSubject.next()',
  '     → 300ms debounce',
  '     → productService.getProducts({})',
  '     → HTTP GET :5000/api/products',
  '     → MongoDB: Product.find({}).sort({featured:-1, createdAt:-1})',
  '     → returns { total: 6, products: [...] }',
  '     → this.products updated → 6 product cards render on screen',
  '  ↓',
  'FooterComponent: reads environment.ts → contact info displayed',
], 'Page Load');

heading2('Flow 2 — User Searches for a Product');
flowBox([
  'User types "s" → onSearchChange() → searchSubject.next() → debounce 300ms',
  'User types "si" → debounce resets',
  'User types "sie" → debounce resets',
  '  ...300ms of silence...',
  '  ↓',
  'distinctUntilChanged(): "sie" is new → proceed',
  '  ↓',
  'switchMap → productService.getProducts({ search: "sie" })',
  '  ↓',
  'HTTP GET http://localhost:5000/api/products?search=sie',
  '  ↓',
  'server.js: escape regex chars in "sie" → safe pattern',
  '  ↓',
  'MongoDB: $or [ name, brand, modelNumber, description match "sie" ]',
  '  ↓',
  'Finds: SIMATIC S7-1200 (brand: Siemens), SIMATIC KTP700 (brand: Siemens)',
  '  ↓',
  'Returns: { total: 2, products: [...] }',
  '  ↓',
  'Angular re-renders: 2 cards, result count shows "2 products found"',
], 'Search Flow');

heading2('Flow 3 — User Clicks View Details');
flowBox([
  'User clicks "View Details" button on product card',
  '  ↓',
  '(click)="openProductDetail(product)"',
  '  ↓',
  'openProductDetail() → this.viewProduct.emit(product)',
  '  ↓',
  'Event travels UP to AppComponent',
  '  ↓',
  '(viewProduct)="selectedProduct = $event"',
  '  ↓',
  'selectedProduct is now the product object (was null)',
  '  ↓',
  '@if (selectedProduct) → true → Angular renders <app-product-detail-modal>',
  '  ↓',
  'ProductDetailModalComponent created:',
  '  → ngOnInit(): document.body.overflow = "hidden" (lock scroll)',
  '                previousFocus saved (the "View Details" button)',
  '  → @Input() product = selectedProduct (data passed in)',
  '  → ngAfterViewInit(): focus moved to ✕ close button',
  '  ↓',
  'Modal renders: product name, image, specs table, WhatsApp/email buttons',
], 'View Details Flow');

heading2('Flow 4 — User Closes Modal');
flowBox([
  'THREE ways to close:',
  '  A) Press Escape key anywhere',
  '  B) Click the ✕ close button',
  '  C) Click outside the dialog (on dark overlay)',
  '  ↓',
  'A: @HostListener("document:keydown.escape") → onEscape() → onClose()',
  'B: (click)="onClose()" on close button',
  'C: (click)="onClose()" on .modal-overlay div',
  '   BUT: (click)="$event.stopPropagation()" on .dialog div',
  '   → Clicks INSIDE dialog are stopped before reaching the overlay',
  '  ↓',
  'onClose(): this.close.emit()',
  '  ↓',
  'Event travels UP to AppComponent',
  '  ↓',
  '(close)="selectedProduct = null"',
  '  ↓',
  'selectedProduct = null → @if(selectedProduct) = false',
  '  ↓',
  'Angular removes modal from DOM',
  '  ↓',
  'ngOnDestroy() runs automatically:',
  '  → document.body.overflow = "" (scrolling restored)',
  '  → previousFocus.focus() (keyboard focus back to "View Details" button)',
], 'Close Modal Flow');

heading2('Flow 5 — Category Filter');
flowBox([
  'User clicks "PLCs" tab',
  '  ↓',
  '(click)="selectCategory(\'PLC\')"',
  '  ↓',
  'selectCategory("PLC"):',
  '  this.selectedCategory = "PLC"',
  '  this.triggerFetch()',
  '  ↓',
  'searchSubject.next() → 300ms debounce',
  '  ↓',
  'switchMap → productService.getProducts({ category: "PLC" })',
  '  ↓',
  'HTTP GET http://localhost:5000/api/products?category=PLC',
  '  ↓',
  'server.js validates: "PLC" is in ["PLC", "Inverter", "Display"] ✓',
  '  ↓',
  'MongoDB: Product.find({ category: "PLC" })',
  '  ↓',
  'Returns 2 PLC products',
  '  ↓',
  '"PLCs" tab shows orange underline (active state via [class.active])',
  'Sidebar: "PLCs" link highlighted',
  'Product list re-renders with 2 PLC cards',
], 'Category Filter Flow');

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 13 — ENVIRONMENT & CONFIG
// ═══════════════════════════════════════════════════════════════════════════
heading1('13. Environment & Configuration');

body('All configurable values — the API URL, phone numbers, email — are stored in one file: environment.ts. This is best practice: change one value in one place and it updates everywhere.');

heading3('environment.ts');
codeBlock([
  'export const environment = {',
  '  production: false,',
  '  apiUrl: "http://localhost:5000",  ← All services read this, not hardcoded',
  '  contact: {',
  '    phone: "+49 89 1234 5678",',
  '    whatsappNumber: "498912345678",',
  '    email: "sales@nexuspower.de",',
  '    officeAddress: "Gewerbepark Nord 14, 80333 Munich, Germany",',
  '    businessHours: "Mon - Fri: 8:00 - 17:00 CET"',
  '  }',
  '};',
  '',
  '// environment.prod.ts is used when you run: ng build',
  '// angular.json fileReplacements swaps the file automatically.',
  '// So production uses the real server URL, not localhost.',
]);

infoBox('Why Centralised Config Matters',
  'Without environment.ts, the phone number "+49 89 1234 5678" would be written in header.component.ts, footer.component.ts, AND product-detail-modal.component.ts. To change it, you would edit 3 files. With environment.ts, you change it in ONE place and all 3 components update automatically.',
  '#FFF7ED', C.orange);

heading3('app.config.ts — Global Service Registration');
codeBlock([
  'export const appConfig: ApplicationConfig = {',
  '  providers: [',
  '    provideRouter(routes),   ← Enables URL routing (currently empty)',
  '    provideHttpClient()      ← Enables Angular HttpClient EVERYWHERE',
  '  ]',
  '};',
  '// Without provideHttpClient(), ProductService could not make HTTP calls.',
  '// Without provideRouter(), the app would not handle URL changes.',
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 14 — GLOSSARY
// ═══════════════════════════════════════════════════════════════════════════
heading1('14. Key Concepts Glossary');

body('Every technical term used in this project, explained in plain English:');
gap(8);

const glossary = [
  ['API', 'A set of URLs your server exposes so apps can request data. Your API lives at /api/products, /api/categories, etc.'],
  ['async/await', 'Tools for waiting on slow operations (database, network) without freezing the program. async marks a function. await pauses it until a Promise resolves.'],
  ['Bootstrap (Angular)', 'The startup process. main.ts calls bootstrapApplication() to boot Angular, like pressing a power button.'],
  ['Component', 'A reusable piece of UI with its own HTML, CSS, and TypeScript. Examples: HeaderComponent, CatalogComponent, FooterComponent.'],
  ['CORS', 'Browser security rule blocking cross-origin requests. Your server uses the cors package to allow requests from Angular (port 4200) to reach Express (port 5000).'],
  ['CSS Variable', 'A reusable value in CSS: --orange: #FF6A00. Used with var(--orange). Change it once, updates everywhere.'],
  ['Decorator', 'The @Component, @Input, @Output, @HostListener annotations that configure Angular classes before they run.'],
  ['Dependency Injection', 'Angular automatically provides services to components. You declare what you need in the constructor and Angular creates and gives it to you.'],
  ['Destructuring', 'Pulling multiple values from an object in one line: const { a, b } = obj instead of const a = obj.a; const b = obj.b'],
  ['Emit', 'Sending an event from a child component up to its parent using an EventEmitter. Like the child shouting "something happened!" to the parent.'],
  ['encodeURIComponent', 'Converts text to URL-safe format. Spaces → %20, & → %26. Used to safely embed messages in WhatsApp and mailto links.'],
  ['EventEmitter', 'Angular tool for child-to-parent communication via @Output(). Child emits, parent listens.'],
  ['Flexbox', 'CSS layout for arranging items in a row or column. Used in product cards (image | info | buttons in a row).'],
  ['GET request', 'HTTP request to READ data from a server. Your entire API uses only GET requests.'],
  ['Grid', 'CSS layout for 2-dimensional rows + columns. Used in the footer (4 columns).'],
  ['HttpClient', 'Angular\'s built-in tool for HTTP calls. Injected via constructor. Enabled globally by provideHttpClient() in app.config.ts.'],
  ['HttpParams', 'Builds URL query strings: ?category=PLC&search=siemens. Immutable — .set() returns a new object.'],
  ['inject()', 'Modern Angular function to get a service without adding it to the constructor. Used in the modal for ElementRef.'],
  ['Interface', 'TypeScript blueprint. Defines what properties an object MUST have. If a field is missing, TypeScript shows an error before the code runs.'],
  ['JSON', 'JavaScript Object Notation. The format for exchanging data between frontend and backend: { "name": "Siemens", "category": "PLC" }'],
  ['Lifecycle Hook', 'A method Angular calls at specific moments: ngOnInit (component ready), ngAfterViewInit (DOM ready), ngOnDestroy (component removed).'],
  ['Middleware', 'Express function running on EVERY request before route handlers. Your server uses: helmet, cors, express.json, rate limiter.'],
  ['Model (Mongoose)', 'A class representing a database collection. Product = mongoose.model("Product", schema) gives you Product.find(), Product.findById(), etc.'],
  ['Observable', 'An RxJS stream of values over time. Subscribe to receive values. Like a TV channel — subscribe to watch, unsubscribe to stop.'],
  ['Optional chaining (?.)', 'Safely accesses properties on possibly-null objects. closeBtn?.focus() means: if closeBtn is not null, call focus(). If null, do nothing.'],
  ['pipe()', 'Chains RxJS operators together: observable.pipe(debounceTime(300), switchMap(...))'],
  ['Promise', 'A JavaScript object representing an eventual result. .then() handles success, .catch() handles failure. async/await is a cleaner way to use Promises.'],
  ['readonly', 'TypeScript modifier meaning the value is set once and never changes. Used for contact info in Header, Footer, Modal components.'],
  ['Service', 'An Angular class holding shared logic, injectable into multiple components. ProductService handles all HTTP calls.'],
  ['Spread operator (...)', 'Copies all properties from an object. { ...product, imageUrl: newUrl } = new object with all product fields but imageUrl replaced.'],
  ['standalone component', 'Angular 17 style. The component declares its own imports instead of relying on an NgModule.'],
  ['Subject', 'An Observable you can manually trigger. searchSubject.next() pushes a value into the stream. Used to drive the search pipeline.'],
  ['subscribe()', 'Starts listening to an Observable. Provides next (success), error (failure), and complete (done) callbacks.'],
  ['Template literal', 'String using backticks that can embed expressions: `Hello ${name}` instead of "Hello " + name'],
  ['Ternary operator', 'Short if/else on one line: condition ? valueIfTrue : valueIfFalse. Example: count !== 1 ? "s" : ""'],
  ['TypeScript', 'JavaScript with type safety. Compiled to JavaScript before running. Catches type errors like passing a number where a string is expected.'],
  ['Two-way binding', '[(ngModel)]="searchTerm" — the input field and the TypeScript variable stay perfectly in sync. Changes to one immediately update the other.'],
];

doc._tableRowCount = 0;
tableRow(['Term', 'Plain English Explanation'], [0.22, 0.78], true);
glossary.forEach(r => tableRow(r, [0.22, 0.78]));

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 15 — FILE REFERENCE
// ═══════════════════════════════════════════════════════════════════════════
heading1('15. Quick Reference — What Each File Does');

doc._tableRowCount = 0;
tableRow(['File', 'Purpose'], [0.42, 0.58], true);
[
  ['backend/server.js',               'Express server. All API routes, security middleware, rate limiting, error handling.'],
  ['backend/config/db.js',            'Connects to MongoDB. Shuts down server if connection fails.'],
  ['backend/models/Product.js',       'Mongoose schema and model. Defines Product fields, types, and validation rules.'],
  ['backend/seed.js',                 'Populates database with 6 test products. Run once: npm run seed'],
  ['frontend/src/index.html',         'The single HTML page. Contains <app-root> which Angular replaces with the app.'],
  ['frontend/src/main.ts',            'Entry point. Calls bootstrapApplication to start Angular.'],
  ['frontend/src/styles.css',         'Global CSS: CSS variables (colours, shadows), button styles, animations, scrollbar.'],
  ['frontend/src/environments/environment.ts', 'Config: API URL, phone, email, WhatsApp number, office address.'],
  ['frontend/src/app/app.component.*','Root component. Holds header, catalog, footer. Manages the selectedProduct for the modal.'],
  ['frontend/src/app/app.config.ts',  'Registers provideRouter and provideHttpClient globally.'],
  ['frontend/src/app/app.routes.ts',  'URL routing definitions. Currently empty — single-page app.'],
  ['frontend/src/app/services/product.service.ts', 'ALL HTTP calls. getProducts, getCategories, getProductById, resolveImageUrl.'],
  ['frontend/src/app/pages/catalog/*','Product listing page. Search, category filter, sidebar, product cards, loading/error/empty states.'],
  ['frontend/src/app/components/header/*', 'Top navigation. Logo, phone number, WhatsApp button, category nav strip.'],
  ['frontend/src/app/components/footer/*', 'Bottom section. Brand info, product links, contact details, office hours, copyright.'],
  ['frontend/src/app/components/product-detail-modal/*', 'Product popup. Full specs, supplier info, WhatsApp/email/call CTAs, keyboard accessible.'],
].forEach(r => tableRow(r, [0.42, 0.58]));

gap(20);
rule(C.orange);
doc.font('Helvetica-Bold').fontSize(10).fillColor(C.orange)
   .text('End of Learning Guide', ML, y(), { width: PW, align: 'center' });
gap(4);
doc.font('Helvetica').fontSize(9).fillColor(C.muted)
   .text('Technologies covered: Angular 17 · TypeScript · Node.js · Express · MongoDB · Mongoose · RxJS · HTML5 · CSS3',
         ML, y(), { width: PW, align: 'center' });

// ═══════════════════════════════════════════════════════════════════════════
// PAGE NUMBERS
// ═══════════════════════════════════════════════════════════════════════════
const range = doc.bufferedPageRange();
for (let i = range.start + 1; i < range.start + range.count; i++) {
  doc.switchToPage(i);
  const pageNum = i - range.start + 1;
  // Footer line
  doc.moveTo(ML, doc.page.height - 40).lineTo(ML + PW, doc.page.height - 40)
     .strokeColor(C.border).lineWidth(0.5).stroke();
  doc.font('Helvetica').fontSize(8).fillColor(C.muted)
     .text('TVSD Power — Web Development Learning Guide',
           ML, doc.page.height - 30, { width: PW / 2 });
  doc.font('Helvetica').fontSize(8).fillColor(C.muted)
     .text(`Page ${pageNum}`,
           ML + PW / 2, doc.page.height - 30, { width: PW / 2, align: 'right' });
}

doc.end();

stream.on('finish', () => {
  console.log('\n✅  PDF generated successfully!');
  console.log(`📄  File: ${OUTPUT}`);
  const size = (fs.statSync(OUTPUT).size / 1024).toFixed(1);
  console.log(`📦  Size: ${size} KB\n`);
});

stream.on('error', (err) => {
  console.error('❌  Error generating PDF:', err.message);
});
