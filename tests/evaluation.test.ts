import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { INITIAL_INPUT, validateInput, questionPlan } from '../src/evaluation/types.ts';
import { normalizeAssessment, generateEvaluation } from '../lib/evaluationGenerator.ts';
import { buildDocx } from '../src/evaluation/exportDocx.ts';

async function main(){
  const input=validateInput({...INITIAL_INPUT,subject:'Mathématiques',topic:'Les fractions'});
  assert.equal(questionPlan(input).reduce((s,q)=>s+q.points,0),20);
  for(let total=1;total<=100;total++) for(let count=1;count<=Math.min(20,total*2);count++){
    const p=questionPlan({...input,total,count,bloom:['Appliquer']});
    assert.equal(p.reduce((s,q)=>s+q.points,0),total);
    assert.ok(p.every(q=>q.points>=0.5));
  }
  assert.throws(()=>validateInput({...input,count:1,bloom:['Comprendre','Appliquer']}));
  assert.throws(()=>validateInput({...input,format:'QCM',bloom:['Créer']}));
  assert.throws(()=>validateInput({...input,subject:''}));
  const mock={title:'Les fractions',instructions:'Répondez aux questions.',remediation:'Réviser les fractions.',questions:questionPlan(input).map(q=>({objective:'Comparer des fractions',prompt:'Quelle fraction est la plus grande : 1/2 ou 1/4 ?',options:['QCM','Vrai / Faux'].includes(q.format)?['1/2','1/4']:[],answer:'1/2. Attribuer les points pour le raisonnement selon le barème.',criteria:[{label:'Exactitude',evidence:'Réponse correcte'}]}))};
  const a=normalizeAssessment(mock,input);
  assert.equal(a.questions.length,8);
  assert.throws(()=>normalizeAssessment({...mock,questions:[]},input));
  for(const view of ['student','correction','specification','rubric'] as const){
    const bytes=buildDocx(a,view);assert.equal(new DataView(bytes.buffer).getUint32(0,true),0x04034b50);
    if(process.env.TEST_EXPORT_DIRECTORY) writeFileSync(process.env.TEST_EXPORT_DIRECTORY+'/'+view+'.docx',bytes);
  }
  assert.equal((await generateEvaluation({})).status,400);
  console.log('Tests OK : validation, 100 × 20 répartitions, réponse structurée, export DOCX et API.');
}
main();
