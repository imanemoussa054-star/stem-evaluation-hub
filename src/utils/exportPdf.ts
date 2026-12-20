import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { LessonPlan } from '../types/lesson';

interface PdfWithAutoTable extends jsPDF {
  lastAutoTable?: { finalY: number };
}

interface FontBundle {
  regular: string;
  bold: string;
  italic: string;
}

const FONT_NAME = 'LiberationSans';
let cachedFonts: FontBundle | null = null;

// Brand palette (RGB tuples matching app design)
const NAVY: [number, number, number] = [11, 37, 69]; // #0B2545
const AZURE: [number, number, number] = [3, 105, 161]; // #0369A1
const TEAL: [number, number, number] = [13, 148, 136]; // #0D9488
const TEAL_DARK: [number, number, number] = [15, 118, 110]; // #0F766E
const TEXT_DARK: [number, number, number] = [30, 58, 95]; // #1E3A5F
const TEXT_MUTED: [number, number, number] = [71, 85, 105]; // #475569
const TEXT_LIGHT: [number, number, number] = [100, 116, 139]; // #64748B
const BG_ICE: [number, number, number] = [240, 247, 252]; // #F0F7FC
const BG_SOFT: [number, number, number] = [248, 251, 254]; // #F8FBFE
const BG_TEAL_SOFT: [number, number, number] = [239, 250, 249]; // #EFFAF9
const BORDER: [number, number, number] = [217, 229, 240]; // #D9E5F0
const WHITE: [number, number, number] = [255, 255, 255];

const PAGE_W = 210; // A4 mm
const PAGE_H = 297; // A4 mm
const MARGIN_X = 14;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_CONTENT_Y = 20;
const BOTTOM_LIMIT_Y = PAGE_H - 18;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

async function fetchFontBase64(url: string): Promise<string> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Impossible de charger la police ${url} (${response.status})`);
  }
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('text/html')) {
    throw new Error(`Réponse HTML inattendue lors du chargement de la police ${url}`);
  }
  const buffer = await response.arrayBuffer();
  return arrayBufferToBase64(buffer);
}

async function loadUnicodeFonts(doc: jsPDF): Promise<boolean> {
  try {
    if (!cachedFonts) {
      const [regular, bold, italic] = await Promise.all([
        fetchFontBase64('/fonts/LiberationSans-Regular.ttf'),
        fetchFontBase64('/fonts/LiberationSans-Bold.ttf'),
        fetchFontBase64('/fonts/LiberationSans-Italic.ttf'),
      ]);
      cachedFonts = { regular, bold, italic };
    }

    doc.addFileToVFS('LiberationSans-Regular.ttf', cachedFonts.regular);
    doc.addFont('LiberationSans-Regular.ttf', FONT_NAME, 'normal');

    doc.addFileToVFS('LiberationSans-Bold.ttf', cachedFonts.bold);
    doc.addFont('LiberationSans-Bold.ttf', FONT_NAME, 'bold');

    doc.addFileToVFS('LiberationSans-Italic.ttf', cachedFonts.italic);
    doc.addFont('LiberationSans-Italic.ttf', FONT_NAME, 'italic');

    doc.setFont(FONT_NAME, 'normal');
    return true;
  } catch (err) {
    console.warn('Chargement de la police UTF-8 impossible, repli sur Helvetica:', err);
    return false;
  }
}

function normalizeForFallback(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .replace(/\u00E6/g, 'ae')
    .replace(/\u00C6/g, 'AE')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u2022/g, '-')
    .replace(/[\u00A0\u202F]/g, ' ');
}

function buildSafeFilename(plan: LessonPlan): string {
  const raw = `${plan.metadata.niveauScolaire} ${plan.metadata.titreLecon}`
    .replace(/\u0153/g, 'oe')
    .replace(/\u0152/g, 'OE')
    .replace(/\u00E6/g, 'ae')
    .replace(/\u00C6/g, 'AE')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 68);
  return `fiche-pedagogique-${raw || 'stem-evaluation-hub'}.pdf`;
}

function cleanArray(items: string[] | undefined): string[] {
  if (!Array.isArray(items)) return [];
  return items.map((s) => (s ?? '').trim()).filter(Boolean);
}

export async function exportLessonPlanToPdf(plan: LessonPlan): Promise<string> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  }) as PdfWithAutoTable;

  const hasUnicodeFont = await loadUnicodeFonts(doc);
  const activeFont = hasUnicodeFont ? FONT_NAME : 'helvetica';
  const tx = (value: string | undefined | null): string => {
    const safe = (value ?? '').toString().trim();
    return hasUnicodeFont ? safe : normalizeForFallback(safe);
  };

  doc.setProperties({
    title: tx(`${plan.metadata.titreLecon} - STEM & Évaluation Hub`),
    subject: tx(`${plan.metadata.niveauScolaire} - ${plan.metadata.matiere}`),
    author: 'STEM & Évaluation Hub',
    creator: 'STEM & Évaluation Hub',
  });

  let y = 0;

  const getLastY = (fallback: number): number => doc.lastAutoTable?.finalY ?? fallback;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > BOTTOM_LIMIT_Y) {
      doc.addPage();
      y = TOP_CONTENT_Y;
    }
  };

  const drawSectionHeading = (number: string, title: string, minFollowingSpace = 18) => {
    ensureSpace(12 + minFollowingSpace);
    doc.setFont(activeFont, 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...TEAL);
    doc.text(`${number}.`, MARGIN_X, y);

    doc.setFontSize(12);
    doc.setTextColor(...NAVY);
    doc.text(tx(title), MARGIN_X + 8.5, y);

    // Subtle crisp turquoise + blue underline
    doc.setDrawColor(...TEAL);
    doc.setLineWidth(0.6);
    doc.line(MARGIN_X, y + 2, MARGIN_X + 18, y + 2);
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X + 18, y + 2, PAGE_W - MARGIN_X, y + 2);

    y += 6.5;
  };

  const drawBulletedItems = (
    items: string[],
    options: { ordered?: boolean; bulletColor?: [number, number, number] } = {}
  ) => {
    const cleaned = cleanArray(items);
    if (cleaned.length === 0) {
      doc.setFont(activeFont, 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(...TEXT_LIGHT);
      doc.text(tx('Aucun élément renseigné.'), MARGIN_X + 2, y);
      y += 6;
      return;
    }

    doc.setFontSize(9.5);
    cleaned.forEach((item, index) => {
      const marker = options.ordered ? `${index + 1}.` : '•';
      const lines = doc.splitTextToSize(tx(item), CONTENT_W - 8) as string[];
      const blockHeight = lines.length * 4.5 + 1.5;
      ensureSpace(blockHeight);

      doc.setFont(activeFont, 'bold');
      doc.setTextColor(...(options.bulletColor ?? AZURE));
      doc.text(tx(marker), MARGIN_X + 1, y);

      doc.setFont(activeFont, 'normal');
      doc.setTextColor(...TEXT_DARK);
      doc.text(lines, MARGIN_X + 6.5, y);

      y += blockHeight;
    });
  };

  // =========================================================================
  // PAGE 1 TOP BANNER — Professional Blue & Turquoise Header
  // =========================================================================
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, PAGE_W, 24, 'F');
  doc.setFillColor(...TEAL);
  doc.rect(0, 24, PAGE_W, 2.2, 'F');

  doc.setFont(activeFont, 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(...WHITE);
  doc.text(tx('STEM & Évaluation Hub'), MARGIN_X, 11.2);

  doc.setFont(activeFont, 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(196, 224, 242);
  doc.text(
    tx('Assistant pédagogique intelligent · Fiche de préparation (Cycle primaire au Maroc)'),
    MARGIN_X,
    17.5
  );

  // Duration badge text on right of banner
  const durationLabel = tx(`Durée : ${plan.metadata.duree}`);
  doc.setFont(activeFont, 'bold');
  doc.setFontSize(9);
  doc.setTextColor(153, 246, 228); // soft bright turquoise on navy
  doc.text(durationLabel, PAGE_W - MARGIN_X, 11.2, { align: 'right' });

  doc.setFont(activeFont, 'normal');
  doc.setFontSize(8);
  doc.setTextColor(196, 224, 242);
  doc.text(tx(plan.metadata.niveauScolaire), PAGE_W - MARGIN_X, 17.5, { align: 'right' });

  y = 35;

  // Lesson Title
  doc.setFont(activeFont, 'bold');
  doc.setFontSize(16.5);
  doc.setTextColor(...NAVY);
  const titleLines = doc.splitTextToSize(tx(plan.metadata.titreLecon), CONTENT_W) as string[];
  doc.text(titleLines, MARGIN_X, y);
  y += titleLines.length * 6.8 + 3;

  // Metadata Box Table
  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X },
    theme: 'grid',
    styles: {
      font: activeFont,
      fontSize: 8.8,
      cellPadding: { top: 2.8, bottom: 2.8, left: 3.5, right: 3.5 },
      lineColor: BORDER,
      lineWidth: 0.25,
      textColor: NAVY,
      valign: 'top',
    },
    body: [
      [
        {
          content: tx('Niveau scolaire'),
          styles: { fontStyle: 'bold', textColor: AZURE, fillColor: BG_ICE, cellWidth: 32 },
        },
        {
          content: tx(plan.metadata.niveauScolaire),
          styles: { fillColor: WHITE, cellWidth: 59 },
        },
        {
          content: tx('Matière'),
          styles: { fontStyle: 'bold', textColor: AZURE, fillColor: BG_ICE, cellWidth: 32 },
        },
        {
          content: tx(plan.metadata.matiere),
          styles: { fillColor: WHITE, cellWidth: 59 },
        },
      ],
      [
        {
          content: tx('Domaine'),
          styles: { fontStyle: 'bold', textColor: TEAL_DARK, fillColor: BG_TEAL_SOFT },
        },
        {
          content: tx(plan.metadata.domaine),
          styles: { fillColor: WHITE },
        },
        {
          content: tx('Approche'),
          styles: { fontStyle: 'bold', textColor: TEAL_DARK, fillColor: BG_TEAL_SOFT },
        },
        {
          content: tx(plan.metadata.methode),
          styles: { fillColor: WHITE },
        },
      ],
    ],
  });

  y = getLastY(y) + 8;

  // =========================================================================
  // 01. OBJECTIFS PÉDAGOGIQUES
  // =========================================================================
  drawSectionHeading('01', 'Objectifs pédagogiques', 16);
  drawBulletedItems(plan.objectifsPedagogiques, { ordered: true, bulletColor: AZURE });
  y += 4;

  // =========================================================================
  // 02. COMPÉTENCES
  // =========================================================================
  drawSectionHeading('02', 'Compétences', 16);
  drawBulletedItems(plan.competences, { bulletColor: TEAL });
  y += 4;

  // =========================================================================
  // 03. MATÉRIEL DIDACTIQUE
  // =========================================================================
  drawSectionHeading('03', 'Matériel didactique', 16);
  const materiel = cleanArray(plan.materielDidactique);
  if (materiel.length > 0) {
    const mid = Math.ceil(materiel.length / 2);
    const matRows: string[][] = [];
    for (let i = 0; i < mid; i += 1) {
      matRows.push([
        materiel[i] ? `• ${tx(materiel[i])}` : '',
        materiel[i + mid] ? `• ${tx(materiel[i + mid])}` : '',
      ]);
    }
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
      theme: 'plain',
      styles: {
        font: activeFont,
        fontSize: 9.2,
        textColor: TEXT_DARK,
        cellPadding: { top: 1.8, bottom: 1.8, left: 2, right: 3 },
        valign: 'top',
      },
      columnStyles: {
        0: { cellWidth: CONTENT_W / 2 },
        1: { cellWidth: CONTENT_W / 2 },
      },
      body: matRows,
    });
    y = getLastY(y) + 6;
  } else {
    y += 2;
  }

  // =========================================================================
  // 04. SITUATION DE DÉPART
  // =========================================================================
  drawSectionHeading('04', 'Situation de départ', 28);
  const hypothesesText = cleanArray(plan.situationDeDepart.hypothesesAttendues)
    .map((h) => `— ${tx(h)}`)
    .join('\n');

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
    theme: 'grid',
    styles: {
      font: activeFont,
      fontSize: 9.2,
      textColor: TEXT_DARK,
      lineColor: BORDER,
      lineWidth: 0.25,
      cellPadding: { top: 3, bottom: 3, left: 4, right: 4 },
      fillColor: BG_ICE,
      valign: 'top',
    },
    columnStyles: {
      0: { cellWidth: 42, fontStyle: 'bold', textColor: AZURE, fillColor: BG_SOFT },
      1: { cellWidth: CONTENT_W - 42, fillColor: BG_ICE },
    },
    body: [
      [tx('Contexte'), tx(plan.situationDeDepart.contexte)],
      [
        { content: tx('Question déclenchante'), styles: { textColor: TEAL_DARK } },
        {
          content: tx(`« ${plan.situationDeDepart.questionDeclenchante} »`),
          styles: { fontStyle: 'bold', textColor: NAVY, fillColor: BG_TEAL_SOFT },
        },
      ],
      [
        tx('Hypothèses attendues'),
        { content: hypothesesText || tx('Aucune hypothèse renseignée.'), styles: { fillColor: WHITE } },
      ],
    ],
  });
  y = getLastY(y) + 8;

  // =========================================================================
  // 05. DÉROULEMENT DÉTAILLÉ DE LA SÉANCE (Main full-width table)
  // =========================================================================
  drawSectionHeading('05', 'Déroulement détaillé de la séance', 28);
  const phaseRows = (plan.deroulement ?? []).map((phase, idx) => [
    `${idx + 1}. ${tx(phase.etape)}\n${tx(phase.duree)} · ${tx(phase.modalite)}\n\n${tx(phase.description)}`,
    tx(phase.activiteEnseignant),
    tx(phase.activiteApprenants),
    tx(phase.traceEcrite),
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
    theme: 'grid',
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    head: [
      [
        tx('Étape et durée'),
        tx('Activités de l’enseignant'),
        tx('Activités des apprenants'),
        tx('Trace écrite / Repère'),
      ],
    ],
    headStyles: {
      font: activeFont,
      fontSize: 8.8,
      fontStyle: 'bold',
      fillColor: NAVY,
      textColor: WHITE,
      cellPadding: { top: 3.2, bottom: 3.2, left: 3, right: 3 },
      lineColor: NAVY,
      lineWidth: 0.25,
    },
    styles: {
      font: activeFont,
      fontSize: 8.4,
      lineColor: BORDER,
      lineWidth: 0.25,
      textColor: TEXT_DARK,
      cellPadding: { top: 2.8, bottom: 2.8, left: 2.8, right: 2.8 },
      valign: 'top',
      overflow: 'linebreak',
    },
    alternateRowStyles: {
      fillColor: BG_SOFT,
    },
    columnStyles: {
      0: { cellWidth: 37, fontStyle: 'bold', textColor: NAVY },
      1: { cellWidth: 50 },
      2: { cellWidth: 50 },
      3: { cellWidth: 45 },
    },
    body: phaseRows,
  });
  y = getLastY(y) + 8;

  // =========================================================================
  // 06. ACTIVITÉS DE L'ENSEIGNANT & 07. ACTIVITÉS DES APPRENANTS
  // =========================================================================
  drawSectionHeading('06 & 07', 'Synthèse : activités de l’enseignant et des apprenants', 26);
  const teacherText = cleanArray(plan.activitesEnseignant)
    .map((item) => `• ${tx(item)}`)
    .join('\n\n');
  const learnerText = cleanArray(plan.activitesApprenants)
    .map((item) => `• ${tx(item)}`)
    .join('\n\n');

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
    theme: 'grid',
    showHead: 'everyPage',
    head: [
      [
        {
          content: tx('06. Activités de l’enseignant'),
          styles: { fillColor: AZURE, textColor: WHITE },
        },
        {
          content: tx('07. Activités des apprenants'),
          styles: { fillColor: TEAL_DARK, textColor: WHITE },
        },
      ],
    ],
    headStyles: {
      font: activeFont,
      fontSize: 9,
      fontStyle: 'bold',
      cellPadding: { top: 2.8, bottom: 2.8, left: 3.5, right: 3.5 },
    },
    styles: {
      font: activeFont,
      fontSize: 8.8,
      textColor: TEXT_DARK,
      lineColor: BORDER,
      lineWidth: 0.25,
      cellPadding: { top: 3.2, bottom: 3.2, left: 3.5, right: 3.5 },
      valign: 'top',
    },
    columnStyles: {
      0: { cellWidth: CONTENT_W / 2, fillColor: BG_ICE },
      1: { cellWidth: CONTENT_W / 2, fillColor: BG_TEAL_SOFT },
    },
    body: [[teacherText || '-', learnerText || '-']],
  });
  y = getLastY(y) + 8;

  // =========================================================================
  // 08. DIFFÉRENCIATION PÉDAGOGIQUE
  // =========================================================================
  drawSectionHeading('08', 'Différenciation pédagogique', 28);
  const fmtBucket = (items: string[] | undefined): string =>
    cleanArray(items)
      .map((s) => `• ${tx(s)}`)
      .join('\n\n') || '-';

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
    theme: 'grid',
    rowPageBreak: 'avoid',
    styles: {
      font: activeFont,
      fontSize: 8.6,
      textColor: TEXT_DARK,
      lineColor: BORDER,
      lineWidth: 0.25,
      cellPadding: { top: 3, bottom: 3, left: 3.5, right: 3.5 },
      valign: 'top',
    },
    columnStyles: {
      0: { cellWidth: CONTENT_W / 2 },
      1: { cellWidth: CONTENT_W / 2 },
    },
    body: [
      [
        {
          content: tx('Soutien et étayage (élèves en difficulté)'),
          styles: { fontStyle: 'bold', textColor: AZURE, fillColor: BG_ICE },
        },
        {
          content: tx('Consolidation (groupe intermédiaire)'),
          styles: { fontStyle: 'bold', textColor: NAVY, fillColor: BG_SOFT },
        },
      ],
      [
        fmtBucket(plan.differenciationPedagogique?.soutien),
        fmtBucket(plan.differenciationPedagogique?.consolidation),
      ],
      [
        {
          content: tx('Approfondissement (élèves rapides)'),
          styles: { fontStyle: 'bold', textColor: TEAL_DARK, fillColor: BG_TEAL_SOFT },
        },
        {
          content: tx('Adaptations inclusives (supports et rythmes)'),
          styles: { fontStyle: 'bold', textColor: NAVY, fillColor: BG_SOFT },
        },
      ],
      [
        fmtBucket(plan.differenciationPedagogique?.approfondissement),
        fmtBucket(plan.differenciationPedagogique?.adaptations),
      ],
    ],
  });
  y = getLastY(y) + 8;

  // =========================================================================
  // 09. ÉVALUATION
  // =========================================================================
  drawSectionHeading('09', 'Évaluation', 28);
  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
    theme: 'grid',
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    head: [
      [
        tx('Évaluation diagnostique'),
        tx('Évaluation formative'),
        tx('Évaluation sommative'),
      ],
    ],
    headStyles: {
      font: activeFont,
      fontSize: 8.8,
      fontStyle: 'bold',
      fillColor: AZURE,
      textColor: WHITE,
      cellPadding: { top: 2.8, bottom: 2.8, left: 3, right: 3 },
    },
    styles: {
      font: activeFont,
      fontSize: 8.6,
      textColor: TEXT_DARK,
      lineColor: BORDER,
      lineWidth: 0.25,
      cellPadding: { top: 3, bottom: 3, left: 3, right: 3 },
      fillColor: BG_SOFT,
      valign: 'top',
    },
    columnStyles: {
      0: { cellWidth: CONTENT_W / 3 },
      1: { cellWidth: CONTENT_W / 3 },
      2: { cellWidth: CONTENT_W / 3 },
    },
    body: [
      [
        tx(plan.evaluation?.diagnostique),
        tx(plan.evaluation?.formative),
        tx(plan.evaluation?.sommative),
      ],
    ],
  });
  y = getLastY(y) + 4;

  const consignes = cleanArray(plan.evaluation?.consigneEleves);
  if (consignes.length > 0) {
    ensureSpace(18);
    autoTable(doc, {
      startY: y,
      margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
      theme: 'grid',
      rowPageBreak: 'avoid',
      head: [[tx('Consignes et exercices prêts pour la classe')]],
      headStyles: {
        font: activeFont,
        fontSize: 8.8,
        fontStyle: 'bold',
        fillColor: BG_ICE,
        textColor: NAVY,
        lineColor: BORDER,
        lineWidth: 0.25,
        cellPadding: { top: 2.5, bottom: 2.5, left: 3.5, right: 3.5 },
      },
      styles: {
        font: activeFont,
        fontSize: 8.8,
        textColor: TEXT_DARK,
        lineColor: BORDER,
        lineWidth: 0.25,
        cellPadding: { top: 2.8, bottom: 2.8, left: 3.5, right: 3.5 },
      },
      body: [[consignes.map((c, idx) => `${idx + 1}. ${tx(c)}`).join('\n\n')]],
    });
    y = getLastY(y) + 8;
  } else {
    y += 4;
  }

  // =========================================================================
  // 10. CRITÈRES DE RÉUSSITE
  // =========================================================================
  drawSectionHeading('10', 'Critères de réussite', 26);
  const criteriaRows = (plan.criteresDeReussite ?? []).map((item) => [
    tx(item.critere),
    tx(item.indicateur),
    tx(item.niveauAttendu),
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
    theme: 'grid',
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    head: [[tx('Critère'), tx('Indicateur observable'), tx('Niveau attendu')]],
    headStyles: {
      font: activeFont,
      fontSize: 8.8,
      fontStyle: 'bold',
      fillColor: NAVY,
      textColor: WHITE,
      cellPadding: { top: 2.8, bottom: 2.8, left: 3.2, right: 3.2 },
    },
    styles: {
      font: activeFont,
      fontSize: 8.6,
      textColor: TEXT_DARK,
      lineColor: BORDER,
      lineWidth: 0.25,
      cellPadding: { top: 2.8, bottom: 2.8, left: 3.2, right: 3.2 },
      valign: 'top',
    },
    alternateRowStyles: {
      fillColor: BG_SOFT,
    },
    columnStyles: {
      0: { cellWidth: 48, fontStyle: 'bold', textColor: NAVY },
      1: { cellWidth: 78 },
      2: { cellWidth: 56, textColor: TEAL_DARK },
    },
    body: criteriaRows,
  });
  y = getLastY(y) + 8;

  // =========================================================================
  // 11. REMÉDIATION
  // =========================================================================
  drawSectionHeading('11', 'Remédiation', 26);
  const remediationRows = (plan.remediation ?? []).map((item) => [
    tx(item.difficulteCiblee),
    tx(item.strategie),
    tx(item.activiteProposee),
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: MARGIN_X, right: MARGIN_X, top: TOP_CONTENT_Y, bottom: 18 },
    theme: 'grid',
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    head: [[tx('Difficulté ciblée'), tx('Stratégie'), tx('Activité proposée')]],
    headStyles: {
      font: activeFont,
      fontSize: 8.8,
      fontStyle: 'bold',
      fillColor: TEAL_DARK,
      textColor: WHITE,
      cellPadding: { top: 2.8, bottom: 2.8, left: 3.2, right: 3.2 },
    },
    styles: {
      font: activeFont,
      fontSize: 8.6,
      textColor: TEXT_DARK,
      lineColor: BORDER,
      lineWidth: 0.25,
      cellPadding: { top: 2.8, bottom: 2.8, left: 3.2, right: 3.2 },
      valign: 'top',
    },
    alternateRowStyles: {
      fillColor: BG_TEAL_SOFT,
    },
    columnStyles: {
      0: { cellWidth: 52, fontStyle: 'bold', textColor: NAVY },
      1: { cellWidth: 62 },
      2: { cellWidth: 68 },
    },
    body: remediationRows,
  });

  // =========================================================================
  // RUNNING HEADERS (pages 2+) & FOOTERS (all pages)
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  const shortTitle =
    plan.metadata.titreLecon.length > 65
      ? `${plan.metadata.titreLecon.slice(0, 62)}...`
      : plan.metadata.titreLecon;

  for (let page = 1; page <= totalPages; page += 1) {
    doc.setPage(page);

    if (page > 1) {
      doc.setFont(activeFont, 'bold');
      doc.setFontSize(8);
      doc.setTextColor(...NAVY);
      doc.text(tx('STEM & Évaluation Hub'), MARGIN_X, 11);

      doc.setFont(activeFont, 'normal');
      doc.setTextColor(...TEXT_LIGHT);
      doc.text(tx(shortTitle), PAGE_W - MARGIN_X, 11, { align: 'right' });

      doc.setDrawColor(...TEAL);
      doc.setLineWidth(0.45);
      doc.line(MARGIN_X, 13.2, MARGIN_X + 24, 13.2);
      doc.setDrawColor(...BORDER);
      doc.setLineWidth(0.2);
      doc.line(MARGIN_X + 24, 13.2, PAGE_W - MARGIN_X, 13.2);
    }

    // Footer separator
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.25);
    doc.line(MARGIN_X, PAGE_H - 12.5, PAGE_W - MARGIN_X, PAGE_H - 12.5);

    doc.setFont(activeFont, 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...TEXT_LIGHT);
    doc.text(
      tx('STEM & Évaluation Hub · Assistant pédagogique intelligent (Primaire Maroc)'),
      MARGIN_X,
      PAGE_H - 8
    );

    doc.setFont(activeFont, 'bold');
    doc.setTextColor(...AZURE);
    doc.text(`Page ${page} / ${totalPages}`, PAGE_W - MARGIN_X, PAGE_H - 8, {
      align: 'right',
    });
  }

  const filename = buildSafeFilename(plan);

  // Trigger reliable direct download via Blob + object URL (works cleanly inside iframes too)
  const pdfBlob = doc.output('blob');
  const blobUrl = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(blobUrl);
  }, 1500);

  return filename;
}
