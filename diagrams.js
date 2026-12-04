'use strict';
const diagramColors = ['#83c0ff','#ffb587','#7deed4','#e3fb86'];
const I = [1,0,0], J = [0,1,0], K = [0,0,1];
const arrowSegment = (end, label, color=0, start=origin) => ({start,end,label,color,arrow:true});
const edge = (start,end,label='',dash=false) => ({start,end,label,dash});
const point = (position,label) => ({position,label});
const vectorScene = (vectors, caption) => ({
  lines:vectors.map(([v,name],i)=>arrowSegment(v,name,i%4)),
  points:[point(origin,'O')], caption
});
function pathScene(a,b,labels,caption,end='B') {
  const x=[b[0],a[1],a[2]], y=[b[0],b[1],a[2]];
  return {
    lines:[edge(a,x,labels[0],true),edge(x,y,labels[1],true),edge(y,b,labels[2],true),
      arrowSegment(b,end==='B'?'AB':'Смещение',2,a)],
    points:[point(a,'A'),point(b,end)],
    caption
  };
}
function boxScene([x,y,z]) {
  const vertices=[[0,0,0],[x,0,0],[x,y,0],[0,y,0],[0,0,z],[x,0,z],[x,y,z],[0,y,z]];
  const edges=[[0,1,'2'],[1,2,'3'],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4,'6'],[1,5],[2,6],[3,7]];
  return {
    lines:[...edges.map(([a,b,label])=>edge(vertices[a],vertices[b],label,[2,3].includes(a)&&b!==6)),
      arrowSegment(vertices[6],'AC₁',2)],
    points:[point(vertices[0],'A'),point(vertices[6],'C₁')],
    caption:'Прямоугольный параллелепипед. Пространственная диагональ соединяет противоположные вершины.'
  };
}
function planeScene(c, caption, translated=false) {
  const a=[2,0,0], b=[0,2,0];
  const offsets=translated?[[-1,-1,0],[0,-1,1],[1,0,2]]:[origin,origin,origin];
  return {
    lines:[a,b,c].map((v,i)=>arrowSegment(add(offsets[i],v),['a','b','c'][i],i,offsets[i])),
    planes:translated?offsets.map(([,,z])=>[[-1.5,-1.5,z],[3.5,-1.5,z],[3.5,3,z],[-1.5,3,z]])
      :[[[-1,-1,0],[3,-1,0],[3,3,0],[-1,3,0]]],
    points:translated?[]:[point(origin,'O')],caption
  };
}
const lessons = {
  basis:{title:'Базис i, j, k',topic:'basis',setup:{mode:'basis',a:[2,-1,2],b:origin},
    text:'Все три единичных вектора начинаются в O. Измени координаты v, чтобы увидеть вклад каждого направления.'},
  decomposition:{title:'Разложение в плоскости и в пространстве',topic:'basis',variants:[
    ['Два направления',()=>planeScene([2,1,0],'c = a + ½b. Двух независимых направлений достаточно для любой стрелки в этой плоскости.')],
    ['Три направления',()=>vectorScene([[[1,1,0],'a'],[J,'b'],[K,'c'],[[2,5,3],'d']],
      'В неортогональном базисе d = 2a + 3b + 3c. Вектор a идёт по диагонали плоскости xy.')] ]},
  properties:{title:'Свойства скалярного произведения',topic:'properties',variants:[
    ['Сумма',()=>vectorScene([[[4,1,0],'u'],[[-3,0,1],'v'],[I,'w'],[[-1,2,3],'2u+3v']],
      'w направлен вдоль x. Проекции 4 и −3 дают (2u+3v)·w = 2·4 + 3·(−3) = −1.')]]},
  real:{title:'Смещение дрона',topic:'real',variants:[
    ['Траектория и смещение',()=>pathScene(origin,[30,40,120],['30 м','40 м','120 м'],
      'Горизонтальная проекция равна 50 м. Её и подъём 120 м используем как катеты, чтобы получить 130 м.','Дрон')]]},
  axes:{title:'Оси и точки',topic:'coordinates',setup:{mode:'points',a:origin,b:[2,-1,3]},
    text:'Точка B достигается тремя шагами по осям: +2, −1 и +3. Переключи вид на xy, чтобы увидеть проекцию.'},
  length:{title:'Длина и равенство',topic:'length',variants:[
    ['Длина',()=>pathScene(origin,[2,3,6],['2','3','6'],'Сложи квадраты приращений. Длина AB равна √(4 + 9 + 36) = 7.')],
    ['Равные векторы',()=>({lines:[arrowSegment([2,1,1],'AB'),arrowSegment([2,3,1],'CD',1,[0,2,0])],
      points:[point(origin,'A'),point([0,2,0],'C')],caption:'Перенос начала из A в C сохраняет смещение (2; 1; 1), направление и длину.'})]]},
  coordinates:{title:'Координаты вектора',topic:'coordinates',setup:{mode:'points',a:[-2,-1,0],b:[2,2,3]},
    text:'От A к B пунктир показывает шаги +4, +3 и +3. Измени любую точку и проследи, как меняется B − A.'},
  arithmetic:{title:'Сложение и умножение',topic:'arithmetic',setup:{mode:'vectors',a:[2,1,1],b:[-1,2,1],operation:'sum',factor:-2},
    text:'В сложении пунктир переносит второй вектор к концу первого. Переключи действие на умножение и меняй k.'},
  parallel:{title:'Коллинеарность',topic:'parallel',setup:{mode:'vectors',a:[1,2,1],b:origin,operation:'scale',factor:-2},
    text:'Попробуй k = 2, −2, 1 и 0. При отрицательном k направление меняется, при нулевом получается нулевой вектор.'},
  coplanar:{title:'Свойства компланарности',topic:'coplanar',variants:[
    ['В одной плоскости',()=>planeScene([2,1,0],'Два неколлинеарных вектора a и b задают плоскость. c = a + ½b остаётся в ней.')],
    ['Параллельный перенос',()=>planeScene([2,1,0],'Векторы лежат на параллельных плоскостях. Перенос к общему началу сохраняет их координаты и компланарность.',true)],
    ['Выход из плоскости',()=>planeScene([2,1,2],'У a и b вертикальная компонента нулевая. Ни одна их линейная комбинация не даст вертикальный шаг c = 2.')]]},
  midpoint:{title:'Деление отрезка',topic:'midpoint',variants:[
    ['Середина',()=>divisionScene(1/2,'AP : PB = 1 : 1. От A пройди половину вектора AB.')],
    ['Отношение 2 : 1',()=>divisionScene(2/3,'AP : PB = 2 : 1. От A пройди две трети вектора AB.')]]},
  dot:{title:'Скалярное произведение и угол',topic:'dot',setup:{mode:'vectors',a:[2,1,1],b:[-1,1,1],operation:'angle'},
    text:'Дуга показывает угол между ненулевыми векторами. При 90° их скалярное произведение равно нулю.'},
  solid:{title:'Диагональ параллелепипеда',topic:'solid',variants:[
    ['Параллелепипед',()=>boxScene([2,3,6])]]}
};
function divisionScene(fraction,caption) {
  return {lines:[edge(origin,[6,3,3])],points:[point(origin,'A'),point(scale([6,3,3],fraction),'P'),point([6,3,3],'B')],caption};
}

function taskDiagram(task) {
  const {setup,topic,diagram} = task;
  if (diagram) return diagram();
  const {a,b,mode,operation} = setup;
  if (topic==='solid') return boxScene(b);
  if (topic==='midpoint') return {lines:[edge(a,b)],points:[point(a,'A'),point(task.answer,'P'),point(b,'B')],
    caption:'P делит отрезок AB. На схеме показано положение точки, её координаты нужно найти.'};
  if (mode==='points') return topic==='length'
    ? pathScene(a,b,['Δx','Δy','Δz'],'Пунктир показывает три приращения. Зелёная стрелка — AB.')
    : {lines:[arrowSegment(b,'AB',2,a)],points:[point(a,'A'),point(b,'B')],caption:'Вектор AB направлен от A к B.'};
  if (mode==='basis') return vectorScene([[I,'i'],[J,'j'],[K,'k'],[a,'v']],'Три единичных направления и заданный вектор.');
  return vectorScene(operation==='scale'?[[a,'u']]:[[a,'u'],[b,'v']],
    operation==='scale'?'Дан вектор u. Длину и направление кратного вектора определи по коэффициенту.':'Оба вектора отложены от общего начала O.');
}

function drawDiagram(canvas, data, view='3D') {
  const ctx=canvas.getContext('2d');
  const w=canvas.clientWidth || 360, h=canvas.clientHeight || 250;
  const dpr=Math.min(2,window.devicePixelRatio||1);
  canvas.width=w*dpr;
  canvas.height=h*dpr;
  ctx.scale(dpr,dpr);
  ctx.fillStyle='#101d33';
  ctx.fillRect(0,0,w,h);
  const project=([x,y,z])=>view==='xy'?[x,-y]:view==='xz'?[x,-z]:
    [0.82*x-0.6*y,0.29*x+0.39*y-0.88*z];
  const planes=data.planes||[];
  const coordinates=[origin,...data.lines.flatMap(({start,end})=>[start,end]),
    ...data.points.map(p=>p.position),...planes.flat()];
  const size=Math.max(2,...coordinates.flat().map(Math.abs));
  const axisLines=[I,J,K].filter((_,i)=>view==='3D'||(view==='xy'?i!==2:i!==1))
    .map(axis=>scale(axis,size*0.32));
  const bounds=[...coordinates,...axisLines].map(project);
  const minX=Math.min(...bounds.map(p=>p[0])), maxX=Math.max(...bounds.map(p=>p[0]));
  const minY=Math.min(...bounds.map(p=>p[1])), maxY=Math.max(...bounds.map(p=>p[1]));
  const zoom=Math.min((w-92)/Math.max(1,maxX-minX),(h-60)/Math.max(1,maxY-minY));
  const screen=p=>{
    const [x,y]=project(p);
    return [w/2+(x-(maxX+minX)/2)*zoom,h/2+(y-(maxY+minY)/2)*zoom];
  };
  function label(text,[x,y],color) {
    if (!text) return;
    ctx.font='bold 13px system-ui';
    const left=Math.max(5,Math.min(x,w-ctx.measureText(text).width-5));
    const top=Math.max(16,Math.min(y,h-5));
    ctx.lineWidth=4;ctx.strokeStyle='#101d33';ctx.strokeText(text,left,top);
    ctx.fillStyle=color;ctx.fillText(text,left,top);
  }
  function line(item) {
    const p=screen(item.start), q=screen(item.end);
    const color=diagramColors[item.color] || '#879bb7';
    ctx.strokeStyle=color;ctx.lineWidth=item.arrow?3:1.5;
    ctx.setLineDash(item.dash?[5,5]:[]);
    ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q);ctx.stroke();ctx.setLineDash([]);
    if (item.arrow && Math.hypot(q[0]-p[0],q[1]-p[1])>3) {
      const theta=Math.atan2(q[1]-p[1],q[0]-p[0]);
      ctx.beginPath();ctx.moveTo(...q);
      for (const turn of [-0.48,0.48]) ctx.lineTo(q[0]-11*Math.cos(theta+turn),q[1]-11*Math.sin(theta+turn));
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    label(item.label,item.arrow?[q[0]+7,q[1]-8]:[(p[0]+q[0])/2+4,(p[1]+q[1])/2-5],color);
  }
  for(const plane of planes){
    ctx.beginPath();plane.map(screen).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    ctx.closePath();ctx.fillStyle='#486c9a62';ctx.strokeStyle='#668bb9';ctx.lineWidth=1;ctx.fill();ctx.stroke();
  }
  axisLines.forEach(axis=>line(edge(origin,axis,axis[0]?'x':axis[1]?'y':'z',true)));
  data.lines.forEach(line);
  data.points.forEach(({position,label:name})=>{
    const [x,y]=screen(position);
    ctx.beginPath();ctx.arc(x,y,4,0,Math.PI*2);ctx.fillStyle='#f6f3ff';ctx.fill();
    label(name,[x-12,y+17],'#f6f3ff');
  });
}
