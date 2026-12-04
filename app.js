'use strict';
const $ = id => document.getElementById(id);
const scene = $('scene');
const ctx = scene.getContext('2d');
const colors = {a:'#76bbff', b:'#ffae71', result:'#61f0cf', x:'#ff8492', y:'#95ecac', z:'#9dbaff'};
const state = {mode:'points',a:[-2,-1,0],b:[2,2,3],operation:'sum',factor:2,view:'3D',yaw:-0.62,pitch:0.5,zoom:1};
const axes = ['x','y','z'];
const basisNames = ['i','j','k'];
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
  if (mode === 'basis') {
    const basis = axes.map((axis,i)=>[origin,unit(i),colors[axis],basisNames[i]]);
    return {arrows:[...basis,[origin,a,colors.result,'v']],points:[]};
  }
  if (mode === 'points') return {arrows:[[a,b,colors.result,'AB']], points:[[a,'A',colors.a],[b,'B',colors.b]]};
  if (operation==='scale') return {arrows:[[origin,scale(a,factor),colors.result,'ku'],[origin,a,colors.a,'u']],points:[]};
  const arrows = [[origin,a,colors.a,'u'],[origin,b,colors.b,'v']];
  if (operation === 'sum') arrows.push([origin,add(a,b),colors.result,'u + v']);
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
  const radius = Math.max(state.mode==='basis'?2:4,...arrows.flatMap(([a,b])=>[...a,...b]).map(Math.abs));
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
    if (mode==='basis') {
      const start=[a[0],0,0], floor=[a[0],a[1],0];
      [[origin,start,colors.x],[start,floor,colors.y],[floor,a,colors.z]].forEach(([p,q,c])=>
        line(screen(p),screen(q),c,2.5,[6,4]));
    } else if (mode==='points') {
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
  arrows.forEach(([a,b,c,label])=>{
    if (state.mode==='basis' && basisNames.includes(label) && Math.hypot(...project(b))<0.001) return;
    arrow(a,b,c,3.5,state.mode==='points'?'':state.operation==='scale' && state.mode==='vectors' && state.factor===1?'u = ku':label);
  });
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
function lengthFormula(name, a) {
  const squares=a.map(n=>'<msup><mrow><mo>(</mo><mtext>'+fmt(n)+'</mtext><mo>)</mo></mrow><mn>2</mn></msup>').join('<mo>+</mo>');
  const length=norm(a);
  const rounded=Number(length.toFixed(2));
  return '<math><mo>|</mo>'+vector(name)+'<mo>|</mo><mo>=</mo><msqrt>'+squares+'</msqrt><mo>'+
    (Math.abs(length-rounded)<1e-10?'=':'≈')+'</mo><mtext>'+fmt(length)+'</mtext></math>';
}
function update() {
  const {a,b,mode,operation,factor} = state;
  if (mode==='basis') {
    const decomposition=a.map((n,i)=>(i && n>=0?' + ':i?' − ':n<0?'−':'')+fmt(Math.abs(n))+basisNames[i]).join('');
    $('readout').innerHTML='<p>'+math(vector('v'),decomposition)+'</p><p>'+lengthFormula('v',a)+'</p>'+
      '<p><b class="axis-x">i</b> вдоль +x → (1; 0; 0)</p><p><b class="axis-y">j</b> вдоль +y → (0; 1; 0)</p><p><b class="axis-z">k</b> вдоль +z → (0; 0; 1)</p>'+
      '<p>Все три начинаются в O, длина каждой — 1.</p><p>'+(a[2]===0?'v лежит в плоскости i и j.':'v выходит из плоскости i и j. Для разложения нужна компонента вдоль k.')+'</p>';
  } else if (mode==='points') {
    const ab = sub(b,a);
    $('readout').innerHTML = '<p>'+math(vector('AB'),triple(ab))+'</p><p>'+lengthFormula('AB',ab)+'</p>'
      +(norm(ab)===0?'<p>Точки совпадают. Получился нулевой вектор.</p>':'<p>Пунктир показывает шаги по осям.</p>');
  } else if (operation==='scale') {
    const direction=norm(a)===0 || factor===0?'Получается нулевой вектор.':
      factor>0?'Векторы сонаправлены.':'Векторы противоположно направлены.';
    $('readout').innerHTML='<p class="a">'+math(vector('u'),triple(a))+'</p><p>'+
      math('<mi>k</mi>'+vector('u'),triple(scale(a,factor)))+'</p><p>'+direction+'</p>';
  } else {
    const theta=angle(a,b);
    const results = {
      sum:math(vector('u')+'<mo>+</mo>'+vector('v'),triple(add(a,b))),
      angle:math(vector('u')+'<mo>⋅</mo>'+vector('v'),fmt(dot(a,b)))+' · '+(theta===null?'угол не определён':fmt(theta)+'°')
    };
    $('readout').innerHTML='<p class="a">'+math(vector('u'),triple(a))+'</p><p class="b">'+math(vector('v'),triple(b))+'</p><p>'+results[operation]+'</p>';
  }
  draw();
}
function activate(mode) {
  state.mode = mode;
  document.querySelectorAll('[data-mode]').forEach(button=>button.setAttribute('aria-pressed',button.dataset.mode===mode));
  const names = mode==='basis'?['v']:mode==='points'?['A','B']:['u','v'];
  $('inputs').innerHTML=names.map((name,i)=>'<fieldset'+(i?' id="secondVector"':'')+'><legend class="'+(i?'b':'a')+'">'+name+'</legend><div class="coordinates">'+
    axes.map((axis,j)=>'<label>'+axis+' <input aria-label="'+name+', '+axis+'" type="number" inputmode="decimal" min="-8" max="8" step="any" data-key="'+(i?'b':'a')+'" data-axis="'+j+'" value="'+(i?state.b:state.a)[j]+'"></label>').join('')+
    '</div></fieldset>').join('');
  if (mode==='vectors') {
    $('inputs').insertAdjacentHTML('beforeend','<label>Действие <select id="operation"><option value="sum">Сложение</option><option value="scale">Умножение на число</option><option value="angle">Скалярное и угол</option></select></label> <label id="factorLabel">k <input id="factor" type="number" min="-4" max="4" step="any" value="'+state.factor+'"></label>');
    $('operation').value=state.operation;
    $('factorLabel').hidden=state.operation!=='scale';
    $('secondVector').hidden=state.operation==='scale';
  }
  $('presets').innerHTML=mode==='basis'
    ? '<button data-preset="plane">В плоскости</button><button data-preset="spaceBasis">В пространстве</button>'
    : mode==='points'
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
document.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>button.dataset.mode==='basis'?loadExample({mode:'basis',a:[2,-1,2],b:state.b}):activate(button.dataset.mode));
$('reset').onclick=()=>setView('3D',true);
$('plus').onclick=()=>{state.zoom=Math.min(2,state.zoom*1.18);draw();};
$('minus').onclick=()=>{state.zoom=Math.max(0.45,state.zoom/1.18);draw();};
['grid','guides'].forEach(id=>$(id).onchange=draw);
$('inputs').addEventListener('input',({target})=>{
  if (target.id==='operation') {
    state.operation=target.value;
    $('factorLabel').hidden=state.operation!=='scale';
    $('secondVector').hidden=state.operation==='scale';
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
  plane:{a:[2,-1,0],b:origin},
  spaceBasis:{a:[2,-1,2],b:origin},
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


const params=new URLSearchParams(location.search);
const taskIndex=params.get('task');
const example=taskIndex!==null && /^\d+$/.test(taskIndex) ? taskBank[Number(taskIndex)]?.setup : null;
if (params.get('mode')==='basis') loadExample({mode:'basis',...presets.spaceBasis});
else activate('points');
if (example) loadExample(example);

const lessonSelect=$('lessonSelect');
const lessonCanvas=$('lessonCanvas');
let lessonVariant=0;
for(const [id,lesson] of Object.entries(lessons)) lessonSelect.add(new Option(lesson.title,id));
function redrawLesson() {
  const lesson=lessons[lessonSelect.value];
  if (!lesson?.variants) return;
  const data=lesson.variants[lessonVariant][1]();
  drawDiagram(lessonCanvas,data);
  $('lessonCaption').textContent=data.caption;
  lessonCanvas.setAttribute('aria-label',data.caption);
}
function selectLesson() {
  const lesson=lessons[lessonSelect.value];
  lessonVariant=0;
  $('lessonDiagram').hidden=!lesson?.variants;
  $('lab').hidden=Boolean(lesson?.variants);
  $('lessonText').textContent=lesson?.text??'';
  $('lessonPractice').hidden=!lesson;
  if (!lesson) return;
  $('lessonPractice').href='./practice.html?topic='+lesson.topic;
  if (lesson.setup) loadExample(lesson.setup);
  if (lesson.variants) {
    $('lessonVariants').replaceChildren(...lesson.variants.map(([title],i)=>{
      const button=document.createElement('button');
      button.textContent=title;
      button.setAttribute('aria-pressed',i===0);
      button.onclick=()=>{
        lessonVariant=i;
        for(const sibling of $('lessonVariants').children) sibling.setAttribute('aria-pressed',sibling===button);
        redrawLesson();
      };
      return button;
    }));
    redrawLesson();
  }
}
lessonSelect.onchange=selectLesson;
new ResizeObserver(redrawLesson).observe(lessonCanvas);
const lessonId=params.get('lesson');
if (Object.hasOwn(lessons,lessonId)) {
  lessonSelect.value=lessonId;
  selectLesson();
}
