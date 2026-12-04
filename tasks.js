'use strict';
const origin = [0, 0, 0];
const add = (a, b) => a.map((x, i) => x + b[i]);
const sub = (a, b) => a.map((x, i) => x - b[i]);
const scale = (a, k) => a.map(x => x * k);
const dot = (a, b) => a.reduce((total, x, i) => total + x * b[i], 0);
const norm = a => Math.hypot(...a);
const angle = (a, b) => norm(a) && norm(b)
  ? Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (norm(a) * norm(b))))) * 180 / Math.PI
  : null;
const fmt = n => new Intl.NumberFormat('ru', {maximumFractionDigits: 2}).format(n);
const triple = a => '(' + a.map(fmt).join('; ') + ')';
const topics = {
  coordinates: 'Координаты', length: 'Длина и расстояние', arithmetic: 'Действия с векторами',
  midpoint: 'Середина и деление отрезка', dot: 'Скалярное произведение и угол', parallel: 'Коллинеарность'
};

const pointCases = [
  [[1,-2,1],[3,1,4]], [[-2,3,1],[1,-1,1]], [[2,2,-3],[-2,2,0]],
  [[-3,-2,2],[3,1,-4]]
];
const vectorCases = [
  [[2,1,0],[-1,2,2]], [[1,1,0],[1,0,1]], [[1,-2,2],[-2,4,-4]],
  [[2,0,2],[0,2,2]]
];

const taskBank = [
  ...pointCases.flatMap(([a,b], i) => {
    const setup = {mode:'points', a,b};
    const ab = sub(b,a);
    const start = 'A' + triple(a) + ', B' + triple(b) + '. ';
    const fraction = i % 2 ? 2 / 3 : 1 / 2;
    const point = add(a,scale(ab,fraction));
    return [
      {topic:'coordinates', setup, question:start+'Найди координаты вектора →AB.', answer:ab,
        solution:'По каждой оси вычитаем координату A из координаты B. Получаем '+triple(ab)+'.',
        mistakes:[{answer:sub(a,b), hint:'Ты нашёл вектор BA. Для AB вычти координаты A из координат B.'}]},
      {topic:'length', setup, question:start+'Найди расстояние AB. Округли до сотых.', answer:[norm(ab)],
        solution:'Вектор AB имеет координаты '+triple(ab)+'. Сумма квадратов его координат равна '+dot(ab,ab)+'. Извлекаем корень и получаем '+fmt(norm(ab))+'.',
        mistakes:[{answer:[dot(ab,ab)],hint:'Это сумма квадратов координат. Из неё ещё нужно извлечь квадратный корень.'}]},
      {topic:'midpoint', setup, question:start+(i%2?'Точка P делит AB в отношении AP : PB = 2 : 1. Найди P до сотых.':'Найди координаты середины AB.'),
        answer:point, solution:'От точки A проходим '+(i%2?'две трети':'половину')+' вектора AB = '+triple(ab)+'. Получаем '+triple(point)+'.'}
    ];
  }),
  ...vectorCases.flatMap(([a,b], i) => {
    const start = 'u = '+triple(a)+', v = '+triple(b)+'. ';
    return [
      {topic:'arithmetic',setup:{mode:'vectors',a,b,operation:'sum'},question:start+'Найди u + v.',answer:add(a,b),
        solution:'Складываем соответствующие координаты. Ответ '+triple(add(a,b))+'.'},
      {topic:'arithmetic',setup:{mode:'vectors',a,b,operation:'scale',factor:-2},question:start+'Найди −2u.',answer:scale(a,-2),
        solution:'Умножаем каждую координату u на −2. Ответ '+triple(scale(a,-2))+'.',
        mistakes:[{answer:scale(a,2),hint:'Коэффициент отрицательный. Вместе с длиной меняется направление.'}]},
      {topic:'dot',setup:{mode:'vectors',a,b,operation:'angle'},question:start+'Найди скалярное произведение u и v.',answer:[dot(a,b)],
        solution:'Произведения соответствующих координат: '+a.map((x,j)=>x*b[j]).join(', ')+'. Их сумма равна '+dot(a,b)+'.'},
      {topic:'dot',setup:{mode:'vectors',a,b,operation:'angle'},question:start+'Найди угол в градусах. Округли до сотых.',answer:[angle(a,b)],
        solution:'Делим скалярное произведение '+dot(a,b)+' на произведение длин векторов. Арккосинус даёт '+fmt(angle(a,b))+'°.'},
      ...(i === 2 ? [{topic:'parallel',setup:{mode:'vectors',a,b,operation:'angle'},question:start+'Найди число k, для которого v = ku.',answer:[-2],
        solution:'Делим каждую координату v на соответствующую координату u. Во всех трёх случаях получаем −2.'}] : [])
    ];
  }),
  {topic:'parallel',setup:{mode:'vectors',a:[2,-1,2],b:[6,-3,6],operation:'angle'},question:'u = (2; −1; 2), v = (6; −3; 6). Найди число k, для которого v = ku.',answer:[3],
    solution:'6 ÷ 2 = (−3) ÷ (−1) = 6 ÷ 2 = 3.'},
  {topic:'dot',diagram:()=>vectorScene([[[2,-1,3],'u'],[[1,0,1],'v при m=0']],'Показан опорный случай m = 0. Параметр m меняет компоненту вдоль оси y.'),setup:{mode:'vectors',a:[2,-1,3],b:[1,5,1],operation:'angle'},question:'u = (2; −1; 3), v = (1; m; 1). При каком m векторы перпендикулярны?',answer:[5],
    solution:'Скалярное произведение равно 2 − m + 3. Приравниваем его к нулю и получаем m = 5.'}
];

Object.assign(topics,{coplanar:'Компланарность',basis:'Базис и компланарность', real:'Из реальной жизни', solid:'Стереометрия', properties:'Свойства скалярного произведения'});
taskBank.push(
  {topic:'basis',question:'Найди координаты вектора 3i − 2j + k.',answer:[3,-2,1],setup:{mode:'basis',a:[3,-2,1],b:origin},
    solution:'Коэффициенты при i, j и k дают координаты x, y и z.'},
  {topic:'coplanar',diagram:()=>planeScene([2,-3,2],'Эскиз показывает пример ненулевой высоты. Найди высоту, при которой стрелка окажется в плоскости xy.'),question:'Вектор v = (2; −3; t) лежит в плоскости, заданной i и j. Чему равно t?',answer:[0],
    solution:'У любого вектора в плоскости xy вертикальная компонента равна нулю.'},
  {topic:'basis',diagram:()=>vectorScene([[[1,1,0],'a'],[J,'b'],[K,'c'],[[2,5,3],'d']],'Три направления a, b, c и вектор d, который нужно по ним разложить.'),question:'Разложи (2; 5; 3) по векторам a=(1; 1; 0), b=(0; 1; 0), c=(0; 0; 1). Введи коэффициенты при a, b, c.',answer:[2,3,3],labels:['при a','при b','при c'],
    solution:'По x первый коэффициент равен 2. По y сумма первых двух равна 5, значит второй равен 3. По z третий равен 3.'},
  {topic:'coplanar',diagram:()=>({lines:[arrowSegment([1,1,0],'a'),arrowSegment([1,-1,0],'b',1),arrowSegment([4,2,0],'c₀',2),edge([4,2,-2],[4,2,3],'m',true)],points:[point(origin,'O')],caption:'Пунктир показывает, как меняется конец c при изменении m. c₀ соответствует m = 0.'}),question:'a=(1; 1; 0), b=(1; −1; 0), c=(4; 2; m). При каком m эти три вектора компланарны?',answer:[0],
    solution:'a и b неколлинеарны и задают плоскость xy. Для компланарности вектор c должен лежать в этой плоскости, поэтому m=0.'},
  {topic:'real',diagram:()=>pathScene(origin,[6,8,24],['6 м · восток','8 м · север','24 м · вверх'],'Три участка показаны пунктиром, прямая стрелка показывает смещение.','Дрон'),question:'Дрон переместился на 6 м к востоку, на 8 м к северу и на 24 м вверх. Найди длину смещения в метрах.',answer:[26],
    solution:'Горизонтальное смещение равно 10 м. Квадрат пространственного смещения равен 10²+24²=676, значит длина 26 м.'},
  {topic:'real',diagram:()=>pathScene([1,2,1],[5,5,13],['Δx','Δy','Δz'],'A — исходная точка, B — место назначения. Прямая AB показывает маршрут спасателя.'),question:'Спасатель прошёл по прямой из точки (1; 2; 1) в точку (5; 5; 13). Координаты в метрах. Сколько метров он прошёл?',answer:[13],
    solution:'Координаты смещения (4; 3; 12). Квадрат длины 16+9+144=169. Длина равна 13 м.'},
  {topic:'real',diagram:()=>pathScene(origin,[2,1,3],['2 м · вправо','1 м · вперёд','3 м · вверх'],'Из трёх участков нужно составить одно итоговое смещение.','Робот'),question:'Робот сместился на 2 м вправо и 1 м вперёд, затем ещё на 3 м вверх. Введи итоговое смещение по этим трём осям в метрах.',answer:[2,1,3],setup:{mode:'basis',a:[2,1,3],b:origin},
    solution:'Складываем (2; 1; 0) и (0; 0; 3). Получаем (2; 1; 3).'},
  {topic:'real',diagram:()=>vectorScene([[[4,3,0],'s'],[[5,0,0],'F']],'s — перемещение тележки, F — сила. Масштаб стрелок условный: величины выражены в разных единицах.'),question:'Тележку переместили на (4; 3; 0) м. Сила постоянна и равна (5; 0; 0) Н. Найди работу силы в джоулях.',answer:[20],
    solution:'Работа равна скалярному произведению силы и перемещения: 5·4+0·3+0·0=20 Дж.'},
  {topic:'solid',question:'Рёбра прямоугольного параллелепипеда из одной вершины равны 2, 3 и 6. Найди длину пространственной диагонали.',answer:[7],setup:{mode:'points',a:origin,b:[2,3,6]},
    solution:'Вектор диагонали имеет координаты (2; 3; 6). Сумма квадратов равна 49, длина равна 7.'},
  {topic:'properties',diagram:()=>vectorScene([[[4,1,0],'u'],[[-3,0,1],'v'],[I,'w']],'Один из возможных рисунков: w единичный, проекции u и v на его направление равны 4 и −3.'),question:'Известно, что u·w=4 и v·w=−3. Вычисли (2u+3v)·w.',answer:[-1],
    solution:'Раскрываем скобки и выносим множители: 2(u·w)+3(v·w)=8−9=−1.'}
);

taskBank.push(
  {topic:'coordinates',question:'Из O сделай 2 шага вдоль +x, 1 шаг вдоль −y и 3 шага вдоль +z. Запиши координаты точки P.',answer:[2,-1,3],
    diagram:()=>pathScene(origin,[2,-1,3],['+2 по x','−1 по y','+3 по z'],'Пунктир показывает порядок шагов от O к P.','P'),
    solution:'По порядку осей x, y, z получаем P(2; −1; 3).'},
  {topic:'equality',question:'A=(0;0;0), B=(2;1;1), C=(0;2;0). Найди координаты D, если CD = AB как векторы.',answer:[2,3,1],
    diagram:()=>({lines:[arrowSegment([2,1,1],'AB'),edge(origin,[0,2,0],'',true)],points:[point(origin,'A'),point([2,1,1],'B'),point([0,2,0],'C')],caption:'Перенеси стрелку AB так, чтобы её начало оказалось в C. Конец перенесённой стрелки — точка D.'}),
    solution:'AB = (2; 1; 1). Прибавляем это смещение к C и получаем D(2; 3; 1).'}
);
topics.equality='Равные векторы';
