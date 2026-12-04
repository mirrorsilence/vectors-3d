'use strict';
const $ = id => document.getElementById(id);
const axes=['x','y','z'];
Object.entries(topics).forEach(([id,label])=>$('topic').add(new Option(label,id)));
let pool, index;
function showTask() {
  const task=pool[index];
  $('inLab').hidden=!task.setup;
  $('counter').textContent='Задача '+(index+1)+' из '+pool.length;
  $('question').textContent=task.question;
  renderSketch(task);
  $('solutionText').textContent=task.solution;
  $('solution').open=false;
  $('feedback').textContent='';
  $('answerFields').replaceChildren(...task.answer.map((_,i)=>{
    const label=document.createElement('label');
    label.textContent=task.labels?.[i] ?? (task.answer.length===1?'Ответ':axes[i]);
    const input=document.createElement('input');
    input.type='number';
    input.step='any';
    input.inputMode='decimal';
    input.required=true;
    label.append(input);
    return label;
  }));
}
function filter() {
  pool=taskBank.filter(task=>$('topic').value==='all' || task.topic===$('topic').value);
  index=0;
  showTask();
}
$('topic').onchange=filter;
$('next').onclick=()=>{index=(index+1)%pool.length;showTask();};
$('inLab').onclick=()=>{location.href='./index.html?task='+taskBank.indexOf(pool[index])+'#lab';};
$('answerForm').onsubmit=e=>{
  e.preventDefault();
  const task=pool[index];
  const answer=Array.from($('answerFields').querySelectorAll('input'),input=>input.valueAsNumber);
  const matches=expected=>expected.every((value,i)=>Math.abs(value-answer[i])<=0.005000001);
  const correct=matches(task.answer);
  const mistake=task.mistakes?.find(item=>matches(item.answer));
  const feedback=$('feedback');
  feedback.className=correct?'good':'retry';
  feedback.textContent=correct?'Верно.':mistake?.hint??'Пока не сходится. Сверь координаты или открой решение.';
};

function renderSketch(task) {
  const diagram=taskDiagram(task);
  drawDiagram($('taskCanvas'),diagram);
  $('taskCaption').textContent=diagram.caption;
  $('taskCanvas').setAttribute('aria-label',diagram.caption);
}
new ResizeObserver(()=>{if(pool) renderSketch(pool[index]);}).observe($('taskCanvas'));
const topic = new URLSearchParams(location.search).get('topic');
if (Object.hasOwn(topics,topic)) $('topic').value=topic;
filter();
