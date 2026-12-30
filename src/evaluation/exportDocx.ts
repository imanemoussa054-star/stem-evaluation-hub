// Minimal standards-compliant, uncompressed Open XML Word document; no added dependency.
import type { Assessment } from './types';
export type View = 'student' | 'correction' | 'specification' | 'rubric';
const encoder = new TextEncoder();
const escape = (s: string) => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]!)).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'');
const labels = {
  'Français': {student:'Sujet apprenant',correction:'Corrigé et barème',specification:'Tableau de spécification',rubric:'Grille d’évaluation',name:'Nom et prénom',date:'Date',duration:'Durée',points:'Note',objective:'Objectif',question:'Question',bloom:'Bloom',format:'Format',criteria:'Critères',evidence:'Indicateurs',remediation:'Remédiation',total:'Total'},
  'العربية': {student:'موضوع التقييم',correction:'التصحيح وسلم التنقيط',specification:'جدول المواصفات',rubric:'شبكة التقييم',name:'الاسم الكامل',date:'التاريخ',duration:'المدة',points:'النقطة',objective:'الهدف',question:'السؤال',bloom:'بلوم',format:'الصيغة',criteria:'المعايير',evidence:'المؤشرات',remediation:'المعالجة',total:'المجموع'},
  'English': {student:'Student paper',correction:'Answer key and marking scheme',specification:'Table of specifications',rubric:'Assessment rubric',name:'Full name',date:'Date',duration:'Duration',points:'Score',objective:'Objective',question:'Question',bloom:'Bloom',format:'Format',criteria:'Criteria',evidence:'Indicators',remediation:'Remediation',total:'Total'}
};
const translate: Record<string, Record<string,string>> = {
  'العربية': {'Mémoriser':'التذكر','Comprendre':'الفهم','Appliquer':'التطبيق','Analyser':'التحليل','Évaluer':'التقييم','Créer':'الإبداع','QCM':'اختيار من متعدد','Vrai / Faux':'صحيح / خطأ','Réponses courtes':'إجابات قصيرة','Questions ouvertes':'أسئلة مفتوحة','Étude de cas / Situation-problème':'دراسة حالة / وضعية مشكلة','Observation / Tâche pratique':'ملاحظة / مهمة تطبيقية','Diagnostique':'تشخيصي','Formative':'تكويني','Sommative':'إجمالي','Certificative':'إشهادي'},
  'English': {'Mémoriser':'Remember','Comprendre':'Understand','Appliquer':'Apply','Analyser':'Analyze','Évaluer':'Evaluate','Créer':'Create','QCM':'Multiple choice','Vrai / Faux':'True / False','Réponses courtes':'Short answer','Questions ouvertes':'Open-ended questions','Étude de cas / Situation-problème':'Case study / Problem-solving','Observation / Tâche pratique':'Observation / Practical task','Diagnostique':'Diagnostic','Formative':'Formative','Sommative':'Summative','Certificative':'Certifying'},
};
export const localize = (value:string, language:string) => translate[language]?.[value] || value;
export const getLabels = (language: string) => labels[language as keyof typeof labels] || labels.Français;
function crc32(data: Uint8Array) {
  let n = 0xffffffff;
  for (const byte of data) { n ^= byte; for (let i=0;i<8;i++) n = (n >>> 1) ^ ((n & 1) ? 0xedb88320 : 0); }
  return (n ^ 0xffffffff) >>> 0;
}
function header(size: number) { const bytes=new Uint8Array(size); const view=new DataView(bytes.buffer); return {bytes, u16:(o:number,v:number)=>view.setUint16(o,v,true), u32:(o:number,v:number)=>view.setUint32(o,v,true)}; }
function zip(files: Record<string,string>): Uint8Array {
  const local: Uint8Array[] = [], directory: Uint8Array[] = [];
  let offset=0, dirSize=0;
  for (const [path,content] of Object.entries(files)) {
    const name=encoder.encode(path), data=encoder.encode(content), crc=crc32(data);
    const h=header(30); h.u32(0,0x04034b50); h.u16(4,20); h.u16(6,0x800); h.u32(14,crc); h.u32(18,data.length); h.u32(22,data.length); h.u16(26,name.length);
    local.push(h.bytes,name,data);
    const d=header(46); d.u32(0,0x02014b50); d.u16(4,20); d.u16(6,20); d.u16(8,0x800); d.u32(16,crc); d.u32(20,data.length); d.u32(24,data.length); d.u16(28,name.length); d.u32(42,offset);
    directory.push(d.bytes,name); dirSize+=46+name.length; offset+=30+name.length+data.length;
  }
  const e=header(22); e.u32(0,0x06054b50); e.u16(8,Object.keys(files).length); e.u16(10,Object.keys(files).length); e.u32(12,dirSize); e.u32(16,offset);
  const out=new Uint8Array(offset+dirSize+22); let pos=0;
  for(const chunk of [...local,...directory,e.bytes]) {out.set(chunk,pos);pos+=chunk.length;}
  return out;
}
export function buildDocx(a: Assessment, view: View): Uint8Array {
  const l=getLabels(a.input.language), rtl=a.input.language==='العربية';
  const p=(text:string,bold=false,size=23)=>'<w:p><w:pPr>'+ (rtl?'<w:bidi/><w:jc w:val="right"/>':'') +'<w:spacing w:after="120"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>'+ (bold?'<w:b/><w:bCs/>':'') +(rtl?'<w:rtl/>':'') +'<w:sz w:val="'+size+'"/><w:szCs w:val="'+size+'"/></w:rPr>'+text.split('\n').map((line,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+escape(line)+'</w:t>').join('')+'</w:r></w:p>';
  const table=(rows:string[][])=>'<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(x=>'<w:'+x+' w:val="single" w:sz="4" w:color="A6B9C7"/>').join('')+'</w:tblBorders></w:tblPr>'+rows.map((row,i)=>'<w:tr>'+row.map(cell=>'<w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/>'+(i===0?'<w:shd w:fill="E6F2F6"/>':'')+'</w:tcPr>'+p(cell,i===0,21)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
  let body=p('STEM & Évaluation Hub',true,22)+p(l[view],true,28)+p(a.title,true,32)+p(a.input.level+' · '+a.input.subject+' · '+localize(a.input.type,a.input.language)+' · '+l.duration+': '+a.input.duration+' min · '+l.points+': /'+a.input.total);
  if(view==='student'){
    body+=p(l.name+': ________________________     '+l.date+': __________')+p(a.instructions);
    for(const q of a.questions){body+=p(l.question+' '+q.number+'  ('+q.points+' pts)',true)+p(q.prompt)+q.options.map((opt,i)=>p('☐  '+String.fromCharCode(65+i)+'. '+opt)).join(''); if(!q.options.length) body+=p('_____________________________________________________\n_____________________________________________________');}
  } else if(view==='correction'){
    for(const q of a.questions) body+=p(l.question+' '+q.number+' ('+q.points+' pts)',true)+p(q.answer);
    body+=p(l.remediation,true)+p(a.remediation);
  } else if(view==='specification'){
    body+=table([[l.question,l.objective,l.bloom,l.format,l.points],...a.questions.map(q=>[String(q.number),q.objective,localize(q.bloom,a.input.language),localize(q.format,a.input.language),String(q.points)]),[l.total,'','','',String(a.input.total)]]);
  } else {
    body+=table([[l.question,l.criteria,l.evidence,l.points],...a.questions.map(q=>[String(q.number),q.criteria.map(c=>c.label).join('\n'),q.criteria.map(c=>c.evidence).join('\n'),'____ / '+q.points]),[l.total,'','','____ / '+a.input.total]]);
  }
  const doc='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000"/></w:sectPr></w:body></w:document>';
  return zip({
    '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    '_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    'word/document.xml':doc,
  });
}
export function downloadDocx(a: Assessment, view: View){
  const bytes=buildDocx(a,view), blob=new Blob([bytes.buffer as ArrayBuffer],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  const url=URL.createObjectURL(blob), link=document.createElement('a');
  link.href=url;link.download='STEM-evaluation-'+view+'.docx';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
