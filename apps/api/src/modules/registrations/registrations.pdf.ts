import PDFDocument from 'pdfkit';
import {
  REGISTRATION_STEPS,
  SIGNATURE_FIELDS,
  SIGNATURE_HEIGHT,
  SIGNATURE_WIDTH,
  detailKey,
  type FormField,
  type FormStep,
  type Signature,
} from '@apus/shared';

import type { Registration } from '../../entities/Registration';
import { LOGO_PNG } from './logo';

const NAVY = '#0D1F4F';
const GOLD = '#B07D0A';
const MUTED = '#5A6275';
const LINE = '#D9DCE3';

const MARGIN = 40;
const GAP = 14;

function text(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value.join(', ');
  return value ?? '';
}

function valueOf(registration: Registration, field: FormField): { shown: string; highlight: boolean } {
  const raw = registration.values[field.key];
  if (field.kind === 'yesno') {
    const detail = text(registration.values[detailKey(field.key)]);
    if (raw === 'Sim') return { shown: detail ? `Sim - ${detail}` : 'Sim', highlight: true };
    return { shown: raw === 'Não' ? 'Não' : '', highlight: false };
  }
  if (field.kind === 'multi') {
    const list = Array.isArray(raw) ? raw : [];
    return { shown: list.length ? list.join(', ') : 'Nenhuma', highlight: list.length > 0 };
  }
  return { shown: text(raw), highlight: false };
}

// A data sai no horário de Brasília, que é onde a secretaria trabalha.
function formatDate(date: Date): string {
  return date.toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' });
}

function drawHeader(doc: PDFKit.PDFDocument, step: FormStep) {
  doc.image(LOGO_PNG, MARGIN, MARGIN - 6, { width: 46 });
  doc
    .fillColor(NAVY)
    .font('Helvetica-Bold')
    .fontSize(17)
    .text(step.title, MARGIN + 58, MARGIN + 2, { lineBreak: false });
  doc
    .fillColor(MUTED)
    .font('Helvetica')
    .fontSize(9)
    .text('Clube de Desbravadores APUS - São Roque/SP', MARGIN + 58, MARGIN + 24, { lineBreak: false });
  doc.y = MARGIN + 54;
  doc.moveTo(MARGIN, doc.y).lineTo(doc.page.width - MARGIN, doc.y).strokeColor(GOLD).lineWidth(1.5).stroke();
  doc.y += 12;
}

function ensureSpace(doc: PDFKit.PDFDocument, step: FormStep, height: number) {
  if (doc.y + height > doc.page.height - MARGIN - 20) {
    doc.addPage();
    drawHeader(doc, step);
  }
}

function drawSectionTitle(doc: PDFKit.PDFDocument, step: FormStep, title: string) {
  ensureSpace(doc, step, 50);
  doc.y += 2;
  doc.fillColor(NAVY).font('Helvetica-Bold').fontSize(11).text(title.toUpperCase(), MARGIN, doc.y);
  doc.y += 3;
  doc.moveTo(MARGIN, doc.y).lineTo(doc.page.width - MARGIN, doc.y).strokeColor(LINE).lineWidth(0.8).stroke();
  doc.y += 6;
}

// Os campos entram em duas colunas; os longos ocupam a linha toda.
function drawFields(doc: PDFKit.PDFDocument, step: FormStep, registration: Registration, fields: FormField[]) {
  const width = doc.page.width - MARGIN * 2;
  const colWidth = (width - GAP) / 2;
  let column = 0;
  let rowTop = doc.y;
  let rowHeight = 0;

  const flushRow = () => {
    doc.y = rowTop + rowHeight + 4;
    rowTop = doc.y;
    rowHeight = 0;
    column = 0;
  };

  for (const field of fields) {
    const { shown, highlight } = valueOf(registration, field);
    const wide = field.kind === 'multi' || field.kind === 'longtext' || field.label.length > 48 || shown.length > 34;
    if (wide && column === 1) flushRow();
    const w = wide ? width : colWidth;

    doc.font('Helvetica-Bold').fontSize(10);
    const valueHeight = doc.heightOfString(shown || '-', { width: w });
    doc.font('Helvetica').fontSize(7.5);
    const labelHeight = doc.heightOfString(field.label, { width: w });
    const height = labelHeight + valueHeight + 3;

    if (column === 0) ensureSpace(doc, step, height + 6);
    if (column === 0) rowTop = doc.y;

    const x = MARGIN + (column === 1 ? colWidth + GAP : 0);
    doc.fillColor(MUTED).font('Helvetica').fontSize(7.5).text(field.label, x, rowTop, { width: w });
    doc
      .fillColor(highlight ? '#B3261E' : '#111827')
      .font(highlight ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(10)
      .text(shown || '-', x, rowTop + labelHeight + 1, { width: w });

    rowHeight = Math.max(rowHeight, height);
    if (wide || column === 1) flushRow();
    else column = 1;
  }
  if (column === 1) flushRow();
  doc.y = rowTop;
}

// Traços no quadro de 1000 x 300, encaixados na caixa (x, y, largura, altura) mantendo a proporção.
function drawSignatureStrokes(doc: PDFKit.PDFDocument, signature: Signature, x: number, y: number, width: number, height: number) {
  const scale = Math.min(width / SIGNATURE_WIDTH, height / SIGNATURE_HEIGHT);
  doc.save().lineWidth(1.4).lineCap('round').lineJoin('round').strokeColor(NAVY);
  for (const stroke of signature) {
    const [first, ...rest] = stroke;
    doc.moveTo(x + first[0] * scale, y + first[1] * scale);
    if (rest.length === 0) doc.lineTo(x + first[0] * scale + 0.1, y + first[1] * scale);
    for (const [px, py] of rest) doc.lineTo(x + px * scale, y + py * scale);
    doc.stroke();
  }
  doc.restore();
}

function drawSignature(doc: PDFKit.PDFDocument, step: FormStep, registration: Registration) {
  ensureSpace(doc, step, 125);
  doc.y += 4;
  const noun = step.id === 'registration' ? 'Ficha de Cadastro' : 'Ficha Médica';
  doc
    .fillColor('#111827')
    .font('Helvetica')
    .fontSize(9)
    .text(`Me responsabilizo por todas as informações desta ${noun}, e garanto como fiel e verdadeiro.`, MARGIN, doc.y);
  doc.y += 8;

  const top = doc.y;
  drawSignatureStrokes(doc, registration.signature, MARGIN, top, 200, 46);
  doc.moveTo(MARGIN, top + 50).lineTo(MARGIN + 220, top + 50).strokeColor('#111827').lineWidth(0.8).stroke();
  doc
    .fillColor(MUTED)
    .fontSize(8)
    .text(`Assinatura do responsável: ${text(registration.values[SIGNATURE_FIELDS.guardianName])}`, MARGIN, top + 54, { width: 260 });
  doc.text(`CPF do responsável: ${text(registration.values[SIGNATURE_FIELDS.guardianCpf])}`, MARGIN, top + 65);
  doc.text(
    `Data: ${formatDate(registration.createdAt)}    Local: ${text(registration.values[SIGNATURE_FIELDS.place])}`,
    MARGIN + 290,
    top + 54,
  );
  doc.y = top + 80;
}

export function buildRegistrationPdf(registration: Registration): PDFKit.PDFDocument {
  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
    bufferPages: true,
    info: {
      Title: `Fichas - ${registration.fullName}`,
      Author: 'Clube APUS',
    },
  });

  REGISTRATION_STEPS.forEach((step, index) => {
    if (index > 0) doc.addPage();
    drawHeader(doc, step);
    if (step.id === 'health') {
      doc.fillColor('#111827').font('Helvetica-Bold').fontSize(10).text(`Nome: ${registration.fullName}`, MARGIN, doc.y);
      doc.y += 6;
    }
    for (const section of step.sections) {
      drawSectionTitle(doc, step, section.title);
      drawFields(doc, step, registration, section.fields);
    }
    drawSignature(doc, step, registration);
  });

  // Rodapé com a página, depois que o total é conhecido.
  const range = doc.bufferedPageRange();
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    const y = doc.page.height - MARGIN + 8;
    doc.page.margins.bottom = 0;
    doc
      .fillColor(MUTED)
      .font('Helvetica')
      .fontSize(7.5)
      .text(`Enviada pelo app do Clube APUS em ${formatDate(registration.createdAt)}  -  Página ${i + 1} de ${range.count}`, MARGIN, y, {
        width: doc.page.width - MARGIN * 2,
        align: 'center',
        lineBreak: false,
      });
  }

  doc.end();
  return doc;
}

// PDF inteiro em memória (a ficha é pequena), para devolver como cópia ao responsável.
export function renderRegistrationPdf(registration: Registration): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const doc = buildRegistrationPdf(registration);
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}
