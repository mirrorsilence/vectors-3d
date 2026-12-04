'use strict';
const $ = id => document.getElementById(id);
const scene = $('scene');
const ctx = scene.getContext('2d');
const colors = {a:'#76bbff', b:'#ffae71', result:'#61f0cf', x:'#ff8492', y:'#95ecac', z:'#9dbaff'};
const state = {mode:'points',a:[-2,-1,0],b:[2,2,3],operation:'sum',factor:2,view:'3D',yaw:-0.62,pitch:0.5,zoom:1};
const axes = ['x','y','z'];
const unit = (i, v=1) => origin.map((_,j)=>i===j ? v : 0);
const coordinate = n => Math.max(-8,Math.min(8,n));

function project([x,y,z]) {
  if (state.view === 'XY') return [x,-y];
  if (state.view === 'XZ') return [x,-z];
  if (state.view === 'YZ') return [y,-z];
  const c = Math.cos(state.yaw), s = Math.sin(state.yaw);
  return [c*x+s*y, (-s*x+c*y)*Math.sin(state.pitch)-z*Math.cos(state.pitch)];
}

function geometry() {
  const {a,b,mode,operation,factor} = state;
  if (mode === 'points') return {arrows:[[a,b,colors.result,'AB']], points:[[a,'A',colors.a],[b,'B',colors.b]]};
  const arrows = [[origin,a,colors.a,'u'],[origin,b,colors.b,'v']];
  if (operation === 'sum') arrows.push([origin,add(a,b),colors.result,'u + v']);
  if (operation === 'scale') arrows.push([origin,scale(a,factor),colors.result,'ku']);
  return {arrows,points:[]};
}

function draw() {
  const w = scene.clientWidth, h = scene.clientHeight;
  if (!w || !h || !ctx) return;
  const density = Math.min(2,window.devicePixelRatio || 1);
  scene.width = Math.round(w*density);
  scene.height = Math.round(h*density);
  ctx.setTransform(scene.width/w,0,0,scene.height/h,0,0);
  const {arrows,points} = geometry();
  const radius = Math.max(4,...arrows.flatMap(([a,b])=>[...a,...b]).map(Math.abs));
  const extent = radius + 1;
  const visibleAxes = {XY:[0,1],XZ:[0,2],YZ:[1,2],'3D':[0,1,2]}[state.view];
  const projectedAxes = visibleAxes.flatMap(i=>[project(unit(i,extent)),project(unit(i,-extent))]);
  if (state.view === '3D') {
    for (const x of [-extent,extent]) for (const y of [-extent,extent]) projectedAxes.push(project([x,y,0]));
  }
  const projectedPoints = arrows.flatMap(([a,b])=>[a,b]).map(project);
  const bounds = [...projectedAxes,...projectedPoints];
  const step = state.zoom*Math.min(
    (w-48)/(2*Math.max(...bounds.map(p=>Math.abs(p[0])))),
    (h-52)/(2*Math.max(...bounds.map(p=>Math.abs(p[1]))))
  );
  const screen = p => {
    const [x,y] = project(p);
    return [w/2+x*step,h/2+y*step];
  };
  function line(a,b,color,width=1,dash=[]) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function text(label, at, color, dx=0, dy=0, size=13) {
    ctx.font = '700 '+size+'px system-ui';
    const x = Math.max(4,Math.min(w-ctx.measureText(label).width-4,at[0]+dx));
    const y = Math.max(15,Math.min(h-4,at[1]+dy));
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#101d33';
    ctx.strokeText(label,x,y);
    ctx.fillStyle = color;
    ctx.fillText(label,x,y);
  }
  function circle(p,color,r) {
    ctx.beginPath();
    ctx.arc(...p,r,0,Math.PI*2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function arrow(a,b,color,width,label='') {
    const p = screen(a), q = screen(b);
    const length = Math.hypot(q[0]-p[0],q[1]-p[1]);
    if (length < 1) {
      circle(q,color,4);
      if (label) text(label+' ·',q,color,9,-9);
      return;
    }
    const direction = Math.atan2(q[1]-p[1],q[0]-p[0]);
    const tip = Math.min(13,length*0.6);
    line(p,q,'#101d33',width+4);
    line(p,q,color,width);
    ctx.beginPath();
    ctx.moveTo(...q);
    for (const offset of [-0.5,0.5]) {
      ctx.lineTo(q[0]-tip*Math.cos(direction+offset),q[1]-tip*Math.sin(direction+offset));
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    if (label) text(label,q,color,8,-9,15);
  }
  ctx.fillStyle = '#101d33';
  ctx.fillRect(0,0,w,h);
  if ($('grid').checked) {
    const [i,j] = visibleAxes;
    const gridSpacing = extent > 15 ? 5 : extent > 8 ? 2 : 1;
    for (let k=-Math.floor(extent/gridSpacing)*gridSpacing;k<=extent;k+=gridSpacing) {
      line(screen(add(unit(i,k),unit(j,-extent))),screen(add(unit(i,k),unit(j,extent))),'#283b55');
      line(screen(add(unit(j,k),unit(i,-extent))),screen(add(unit(j,k),unit(i,extent))),'#283b55');
    }
  }
  visibleAxes.forEach(i=>{
    const color=colors[axes[i]];
    line(screen(unit(i,-extent)),screen(origin),color,1,[4,5]);
    arrow(origin,unit(i,extent),color,1.4,axes[i]);
    const tick = extent > 15 ? 5 : extent > 8 ? 2 : 1;
    for (let n=-Math.floor((extent-1)/tick)*tick;n<extent;n+=tick) {
      if (n===0) continue;
      const p=screen(unit(i,n));
      line([p[0],p[1]-3],[p[0],p[1]+3],color);
      text(String(n),p,color,3,13,10);
    }
  });
  text('O',screen(origin),'#d6e2f6',-13,14);
  if ($('guides').checked) {
    const {a,b,mode,operation} = state;
    if (mode==='points') {
      const elbow=[b[0],a[1],a[2]], floor=[b[0],b[1],a[2]];
      [[a,elbow,colors.x],[elbow,floor,colors.y],[floor,b,colors.z]].forEach(([p,q,c])=>
        line(screen(p),screen(q),c,1.8,[5,5]));
    } else if (operation==='sum') {
      line(screen(a),screen(add(a,b)),colors.b,2,[6,5]);
      line(screen(b),screen(add(a,b)),colors.a,2,[6,5]);
    } else if (operation==='angle' && state.view==='3D') {
      const theta=angle(a,b);
      if (theta!==null && theta>0.01 && theta<179.99) {
        const u=scale(a,1/norm(a));
        const remainder=sub(b,scale(u,dot(b,u)));
        const v=scale(remainder,1/norm(remainder));
        const r=Math.min(norm(a),norm(b),radius*0.6)*0.55;
        let previous=screen(scale(u,r));
        for (let i=1;i<=32;i++) {
          const t=theta*Math.PI/180*i/32;
          const next=screen(add(scale(u,r*Math.cos(t)),scale(v,r*Math.sin(t))));
          line(previous,next,colors.result,2);
          previous=next;
        }
      }
    }
  }
  arrows.forEach(([a,b,c,label])=>arrow(a,b,c,3.5,state.mode==='points'?'':label));
  points.forEach(([p,label,c],i)=>{
    circle(screen(p),c,5);
    text(label,screen(p),c,8,i===0?-10:17,16);
  });
  if (state.mode==='points' && norm(sub(state.a,state.b))!==0) {
    text('AB',screen(scale(add(state.a,state.b),0.5)),colors.result,6,-10,15);
  }
}

const vector = name => '<mover accent="true"><mi>'+name+'</mi><mo>→</mo></mover>';
const math = (lhs,rhs) => '<math>'+lhs+'<mo>=</mo><mtext>'+rhs+'</mtext></math>';
function update() {
  const {a,b,mode,operation,factor} = state;
  if (mode==='points') {
    const ab = sub(b,a);
    $('readout').innerHTML = '<p>'+math(vector('AB'),triple(ab))+'</p><p>'+math('<mo>|</mo>'+vector('AB')+'<mo>|</mo>',fmt(norm(ab)))+'</p>'
      +(norm(ab)===0?'<p>Точки совпадают. Получился нулевой вектор.</p>':'<p>Пунктир показывает шаги по осям.</p>');
  } else {
    const theta=angle(a,b);
    const results = {
      sum:math(vector('u')+'<mo>+</mo>'+vector('v'),triple(add(a,b))),
      scale:math('<mi>k</mi>'+vector('u'),triple(scale(a,factor))),
      angle:math(vector('u')+'<mo>⋅</mo>'+vector('v'),fmt(dot(a,b)))+' · '+(theta===null?'угол не определён':fmt(theta)+'°')
    };
    $('readout').innerHTML='<p class="a">'+math(vector('u'),triple(a))+'</p><p class="b">'+math(vector('v'),triple(b))+'</p><p>'+results[operation]+'</p>';
  }
  draw();
}
function activate(mode) {
  state.mode = mode;
  document.querySelectorAll('[data-mode]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.mode===mode));
  const names = mode==='points'?['A','B']:['u','v'];
  $('inputs').innerHTML=names.map((name,i)=>'<fieldset><legend class="'+(i?'b':'a')+'">'+name+'</legend><div class="coordinates">'+
    axes.map((axis,j)=>'<label>'+axis+' <input aria-label="'+name+', '+axis+'" type="number" inputmode="decimal" min="-8" max="8" step="any" data-key="'+(i?'b':'a')+'" data-axis="'+j+'" value="'+(i?state.b:state.a)[j]+'"></label>').join('')+
    '</div></fieldset>').join('');
  if (mode==='vectors') {
    $('inputs').insertAdjacentHTML('beforeend','<label>Действие <select id="operation"><option value="sum">Сложение</option><option value="scale">Умножение на число</option><option value="angle">Скалярное и угол</option></select></label> <label id="factorLabel">k <input id="factor" type="number" min="-4" max="4" step="any" value="'+state.factor+'"></label>');
    $('operation').value=state.operation;
    $('factorLabel').hidden=state.operation!=='scale';
  }
  $('presets').innerHTML=mode==='points'
    ? '<button data-preset="space">Пример AB</button><button data-preset="box">Диагональ</button>'
    : '<button data-preset="right">Угол 90°</button><button data-preset="parallel">Коллинеарные</button>';
  update();
}

function setView(view, reset=false) {
  state.view=view;
  if (reset) Object.assign(state,{yaw:-0.62,pitch:0.5,zoom:1});
  document.querySelectorAll('[data-view]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.view===view));
  $('viewHint').textContent=view==='3D'?'Перетащи график, чтобы повернуть его':'Проекция на плоскость '+view.toLowerCase();
  draw();
}
document.querySelectorAll('[data-view]').forEach(button=>button.onclick=()=>setView(button.dataset.view));
document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>activate(button.dataset.mode));
$('reset').onclick=()=>setView('3D',true);
$('plus').onclick=()=>{state.zoom=Math.min(2,state.zoom*1.18);draw();};
$('minus').onclick=()=>{state.zoom=Math.max(0.45,state.zoom/1.18);draw();};
['grid','guides'].forEach(id=>$(id).onchange=draw);
$('inputs').addEventListener('input',({target})=>{
  if (target.id==='operation') {
    state.operation=target.value;
    $('factorLabel').hidden=state.operation!=='scale';
  } else {
    if (!Number.isFinite(target.valueAsNumber)) return;
    if (target.id==='factor') state.factor=Math.max(-4,Math.min(4,target.valueAsNumber));
    else state[target.dataset.key][target.dataset.axis]=coordinate(target.valueAsNumber);
  }
  update();
});
$('inputs').addEventListener('change',({target})=>{
  if (target.id==='factor') target.value=state.factor;
  if (target.dataset.key) target.value=state[target.dataset.key][target.dataset.axis];
});
const presets = {
  space:{a:[-2,-1,0],b:[2,2,3]},
  box:{a:[0,0,0],b:[2,3,4]},
  right:{a:[2,1,1],b:[-1,1,1],operation:'angle'},
  parallel:{a:[1,-1,2],b:[-2,2,-4],operation:'angle'}
};
function loadExample(example) {
  Object.assign(state,example,{a:[...example.a],b:[...example.b]});
  setView('3D',true);
  activate(state.mode);
}
$('presets').onclick=({target})=>{
  if (target.dataset.preset) loadExample(presets[target.dataset.preset]);
};
let drag;
function rotate(dx,dy) {
  state.yaw -= dx*0.012;
  state.pitch=Math.max(-1.56,Math.min(1.56,state.pitch+dy*0.012));
  if (state.view==='3D') draw();
  else setView('3D');
}
scene.onpointerdown=e=>{
  if (e.button!==0 || drag) return;
  scene.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY};
};
scene.onpointermove=e=>{
  if (drag?.id!==e.pointerId) return;
  rotate(e.clientX-drag.x,e.clientY-drag.y);
  drag.x=e.clientX;
  drag.y=e.clientY;
};
scene.onlostpointercapture=e=>{if(drag?.id===e.pointerId) drag=undefined;};
scene.onkeydown=e=>{
  const shift={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
  if (shift) {e.preventDefault();rotate(...shift);}
};
new ResizeObserver(draw).observe(scene);

Object.entries(topics).forEach(([id,label])=>$('topic').add(new Option(label,id)));
let pool, index;
function showTask() {
  const task=pool[index];
  $('counter').textContent='Задача '+(index+1)+' из '+pool.length;
  $('question').textContent=task.question;
  $('solutionText').textContent=task.solution;
  $('solution').open=false;
  $('feedback').textContent='';
  $('answerFields').replaceChildren(...task.answer.map((_,i)=>{
    const label=document.createElement('label');
    label.textContent=task.answer.length===1?'Ответ':axes[i];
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
$('inLab').onclick=()=>{loadExample(pool[index].setup);location.hash='lab';};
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
activate('points');
filter();
