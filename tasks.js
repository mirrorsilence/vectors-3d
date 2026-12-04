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
  {topic:'dot',setup:{mode:'vectors',a:[2,-1,3],b:[1,5,1],operation:'angle'},question:'u = (2; −1; 3), v = (1; m; 1). При каком m векторы перпендикулярны?',answer:[5],
    solution:'Скалярное произведение равно 2 − m + 3. Приравниваем его к нулю и получаем m = 5.'}
];
