import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { ArrowLeft, BookOpen, ClipboardCheck, Download, FileText, GraduationCap, Layers, ListChecks, Loader2, Printer, Sparkles, Table2 } from 'lucide-react';
import { BLOOM, EVALUATION_TYPES, FORMATS, INITIAL_INPUT, LANGUAGES, LEVELS, questionPlan, validateInput, type Assessment, type EvaluationInput } from './types';
import { downloadDocx, getLabels, localize, type View } from './exportDocx';
import './evaluation.css';

const tabs: {id:View; label:string; icon:typeof FileText}[]=[
  {id:'student',label:'Sujet',icon:FileText},{id:'correction',label:'Corrigé',icon:ListChecks},{id:'specification',label:'Spécifications',icon:Table2},{id:'rubric',label:'Grille',icon:ClipboardCheck}
];
const fmt=(n:number)=>n.toLocaleString('fr-FR');
function Field({label,children,wide=false}:{label:string;children:ReactNode;wide?:boolean}) {
  return <label className={'ev-field'+(wide?' ev-wide':'')}><span>{label}</span>{children}</label>;
}
function Choice({value,values,onChange}:{value:string;values:readonly string[];onChange:(v:string)=>void}){
  return <select value={value} onChange={e=>onChange(e.target.value)}>{values.map(v=><option key={v}>{v}</option>)}</select>;
}
function DocumentPreview({a,view}:{a:Assessment;view:View}){
  const l=getLabels(a.input.language), i=a.input;
  return <article className="ev-document print-sheet" dir={i.language==='العربية'?'rtl':'ltr'}>
    <div className="ev-doc-brand">STEM &amp; Évaluation Hub</div>
    <p className="ev-doc-kind">{l[view]}</p>
    <h2>{a.title}</h2>
    <div className="ev-doc-meta"><span>{i.level} · {i.subject} · {localize(i.type,i.language)}</span><span>{l.duration}: {i.duration} min</span><strong>{l.points}: /{i.total}</strong></div>
    {view==='student'&&<>
      <div className="ev-identity"><span>{l.name}: ____________________</span><span>{l.date}: __________</span></div>
      <p className="ev-instructions">{a.instructions}</p>
      {a.questions.map(q=><section key={q.number} className="ev-question print-avoid-break"><div className="ev-question-title"><strong>{l.question} {q.number}</strong><span>{fmt(q.points)} pts</span></div><p>{q.prompt}</p>{q.options.length>0?<ul className="ev-options">{q.options.map((option,n)=><li key={n}><span>□</span> {String.fromCharCode(65+n)}. {option}</li>)}</ul>:<div className="ev-answer-lines"><div/><div/></div>}</section>)}
    </>}
    {view==='correction'&&<>{a.questions.map(q=><section key={q.number} className="ev-question print-avoid-break"><div className="ev-question-title"><strong>{l.question} {q.number}</strong><span>{fmt(q.points)} pts</span></div><p>{q.answer}</p></section>)}<section className="ev-remediation print-avoid-break"><strong>{l.remediation}</strong><p>{a.remediation}</p></section></>}
    {view==='specification'&&<div className="ev-table-wrap"><table><thead><tr><th>{l.question}</th><th>{l.objective}</th><th>{l.bloom}</th><th>{l.format}</th><th>{l.points}</th></tr></thead><tbody>{a.questions.map(q=><tr key={q.number}><td>{q.number}</td><td>{q.objective}</td><td>{localize(q.bloom,i.language)}</td><td>{localize(q.format,i.language)}</td><td>{fmt(q.points)}</td></tr>)}<tr><th colSpan={4}>{l.total}</th><th>{i.total}</th></tr></tbody></table></div>}
    {view==='rubric'&&<div className="ev-table-wrap"><table><thead><tr><th>{l.question}</th><th>{l.criteria}</th><th>{l.evidence}</th><th>{l.points}</th></tr></thead><tbody>{a.questions.map(q=>q.criteria.map((c,index)=><tr key={q.number+'-'+index}>{index===0&&<td rowSpan={q.criteria.length}>{q.number}</td>}<td>{c.label}</td><td>{c.evidence}</td>{index===0&&<td rowSpan={q.criteria.length}>___ / {fmt(q.points)}</td>}</tr>))}<tr><th colSpan={3}>{l.total}</th><th>___ / {i.total}</th></tr></tbody></table></div>}
  </article>;
}
export default function EvaluationApp(){
  const [input,setInput]=useState<EvaluationInput>(INITIAL_INPUT);
  const [assessment,setAssessment]=useState<Assessment|null>(null);
  const [view,setView]=useState<View>('student');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const resultRef=useRef<HTMLElement>(null);
  useEffect(()=>{document.title='Créer vos évaluations | STEM & Évaluation Hub';},[]);
  const set=<K extends keyof EvaluationInput>(key:K,value:EvaluationInput[K])=>setInput(old=>({...old,[key]:value}));
  const plan=input.count>0&&input.count<=20&&input.bloom.length>0?questionPlan(input):[];
  const bloomToggle=(b:string)=>setInput(old=>({...old,bloom:old.bloom.includes(b)?old.bloom.filter(x=>x!==b):[...old.bloom,b]}));
  const generate=async(e:FormEvent)=>{
    e.preventDefault();setError('');
    let clean;
    try{clean=validateInput(input);}catch(err){setError((err as Error).message);return;}
    setBusy(true);
    try{
      const res=await fetch('/api/generate-evaluation',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(clean)});
      let data;try{data=await res.json();}catch{throw Error('Le serveur n’a pas renvoyé de réponse valide. Vérifiez le déploiement.');}
      if(!res.ok||!data.assessment) throw Error(data.error||'La génération a échoué.');
      setAssessment(data.assessment);setView('student');
      setTimeout(()=>resultRef.current?.scrollIntoView({behavior:'smooth',block:'start'}),70);
    }catch(err){setError(err instanceof Error?err.message:'Erreur de connexion. Réessayez.');}finally{setBusy(false);}
  };
  return <div className="ev-app">
    <header className="ev-header no-print"><a className="ev-brand" href="/evaluations"><div className="ev-brand-icon"><GraduationCap size={23}/></div><span>STEM &amp; Évaluation <b>Hub</b></span></a><a className="ev-back" href="/"><ArrowLeft size={16}/> Préparer vos leçons</a></header>
    <main className="ev-main">
      <div className="ev-hero no-print">
        <div><p className="ev-eyebrow"><Sparkles size={16}/> Assistant pédagogique IA</p><h1>Créer vos évaluations</h1><p>Concevez des évaluations structurées, alignées sur vos objectifs et adaptées à votre public.</p></div>
        <div className="ev-hero-art"><div className="ev-hero-sheet"><ClipboardCheck size={48}/><div/><div/><div/></div><span><Table2 size={24}/></span></div>
      </div>
      <div className="ev-layout">
        <form className="ev-form no-print" onSubmit={generate}>
          <section className="ev-card"><div className="ev-section-head"><BookOpen size={20}/><div><h2>Contexte pédagogique</h2><p>Précisez le public et les apprentissages à évaluer.</p></div></div>
          <div className="ev-fields">
            <Field label="Cycle"><Choice value={input.cycle} values={Object.keys(LEVELS)} onChange={v=>setInput(o=>({...o,cycle:v,level:LEVELS[v][0]}))}/></Field>
            <Field label="Niveau"><Choice value={input.level} values={LEVELS[input.cycle]} onChange={v=>set('level',v)}/></Field>
            <Field label="Matière / Module *"><input required maxLength={150} value={input.subject} onChange={e=>set('subject',e.target.value)} placeholder="Ex. Mathématiques"/></Field>
            <Field label="Langue du document"><Choice value={input.language} values={LANGUAGES} onChange={v=>set('language',v)}/></Field>
            <Field label="Leçon / Thème *" wide><input required maxLength={250} value={input.topic} onChange={e=>set('topic',e.target.value)} placeholder="Ex. Les fractions"/></Field>
            <Field label="Objectifs et compétences (facultatif)" wide><textarea value={input.objectives} maxLength={1800} onChange={e=>set('objectives',e.target.value)} rows={3} placeholder="Ex. Comparer des fractions, résoudre des problèmes…"/></Field>
          </div></section>
          <section className="ev-card"><div className="ev-section-head"><Layers size={20}/><div><h2>Paramètres de l'évaluation</h2><p>Définissez la forme et le niveau d'exigence.</p></div></div>
          <div className="ev-fields">
            <Field label="Type"><Choice value={input.type} values={EVALUATION_TYPES} onChange={v=>set('type',v)}/></Field>
            <Field label="Difficulté"><Choice value={input.difficulty} values={['Facile','Intermédiaire','Avancé','Progressif']} onChange={v=>set('difficulty',v)}/></Field>
            <Field label="Format des questions" wide><Choice value={input.format} values={FORMATS} onChange={v=>set('format',v)}/></Field>
            <Field label="Nombre de questions"><input type="number" min={1} max={20} required value={input.count||''} onChange={e=>set('count',Number(e.target.value))}/></Field>
            <Field label="Note totale (points)"><input type="number" min={1} max={100} required value={input.total||''} onChange={e=>set('total',Number(e.target.value))}/></Field>
            <Field label="Durée (minutes)"><input type="number" required min={5} max={300} value={input.duration||''} onChange={e=>set('duration',Number(e.target.value))}/></Field>
          </div></section>
          <section className="ev-card"><div className="ev-section-head"><ListChecks size={20}/><div><h2>Taxonomie de Bloom</h2><p>Sélectionnez les opérations cognitives visées.</p></div></div>
            <div className="ev-bloom">{BLOOM.map(b=><label key={b} className={input.bloom.includes(b)?'ev-check active':'ev-check'}><input type="checkbox" checked={input.bloom.includes(b)} onChange={()=>bloomToggle(b)}/>{b}</label>)}</div>
            {plan.length>0&&<div className="ev-allocation"><p>Répartition prévisionnelle</p>{input.bloom.map(b=>{const qs=plan.filter(q=>q.bloom===b);const pts=qs.reduce((s,q)=>s+q.points,0);return <div key={b} className="ev-alloc-row"><span>{b}</span><div><i style={{width:(input.total>0? Math.max(0,Math.min(100,pts/input.total*100)):0)+'%'}}/></div><strong>{fmt(pts)} pts</strong></div>})}</div>}
            <Field label="Indications supplémentaires (facultatif)" wide><textarea rows={2} maxLength={1500} value={input.notes} onChange={e=>set('notes',e.target.value)} placeholder="Programme, supports, contraintes, besoins spécifiques…"/></Field>
          </section>
          {error&&<div className="ev-error" role="alert">{error}</div>}
          <button className="ev-primary" disabled={busy} type="submit">{busy?<Loader2 className="ev-spin" size={20}/>:<Sparkles size={20}/>} {busy?'Génération en cours…':'Générer mon évaluation'}</button>
          <p className="ev-hint">Vérifiez les questions, le corrigé et les critères avant leur utilisation en classe.</p>
        </form>
        <section ref={resultRef} className="ev-results" aria-label="Résultats">
          <div className="ev-results-top no-print"><div><h2>Votre évaluation</h2><p>{assessment?'Documents prêts à relire et à exporter.':'Les documents apparaîtront ici après génération.'}</p></div>{assessment&&<strong className="ev-score">/{assessment.input.total}</strong>}</div>
          {assessment?<><div className="ev-tabs no-print" role="tablist">{tabs.map(t=><button type="button" role="tab" aria-selected={view===t.id} key={t.id} onClick={()=>setView(t.id)} className={view===t.id?'selected':''}><t.icon size={16}/>{t.label}</button>)}</div><div className="ev-export no-print"><button type="button" onClick={()=>window.print()}><Printer size={16}/> PDF / Imprimer</button><button type="button" onClick={()=>downloadDocx(assessment,view)}><Download size={16}/> Word (.docx)</button></div><DocumentPreview a={assessment} view={view}/></>:<div className="ev-empty no-print"><div className="ev-empty-icon"><ClipboardCheck size={45}/></div><h3>Prêt à concevoir ?</h3><p>Renseignez le formulaire pour générer une évaluation personnalisée.</p><div className="ev-deliverable-list">{tabs.map(t=><div key={t.id}><t.icon size={20}/><span>{getLabels('Français')[t.id]}</span></div>)}</div></div>}
        </section>
      </div>
    </main>
    <footer className="ev-footer no-print">STEM &amp; Évaluation Hub · Apprendre · Évaluer · Innover</footer>
  </div>;
}
