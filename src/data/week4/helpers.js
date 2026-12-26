export { step as s } from '../week1/helpers.js'
import { step as s } from '../week1/helpers.js'
export const m = String.raw
export const polynomial = (a,b,c) => [
  a ? (a===1?'':a===-1?'-':String(a))+'x^2' : '',
  b ? (b>0&&a?'+':'')+(b===1?'':b===-1?'-':String(b))+'x' : '',
  c ? (c>0&&(a||b)?'+':'')+String(c) : '',
].join('') || '0'
export const latexAnswer = (value) => String(value).replaceAll('∞','\\infty').replaceAll('∪','\\cup').replaceAll('∅','\\varnothing').replaceAll('≤','\\le').replaceAll('≥','\\ge').replaceAll('−','-').replaceAll('{','\\{').replaceAll('}','\\}')
export const example = (item) => ({level:'Средний',...item,answer:String(item.answer)})
export const exercise = (item) => ({
  difficulty:'Средний',...item,answer:String(item.answer),
  type:item.type || (item.options?'choice':'input'),
  feedbackExplanation:item.explanation,
})

// A reusable explanation for discriminant drills; each item still has its own
// explicit answer and independent audit data. Method-selection tasks are handwritten.
export const rootQuestion = ({a,b,c,...item}) => {
  const d=b*b-4*a*c
  return exercise({
    ...item,formula:item.formula || polynomial(a,b,c)+'=0',answerKind:'set',
    answerHint:'Запишите все действительные корни через ;. Порядок не важен. Если корней нет, введите ∅.',
    audit:{kind:'roots',a,b,c},
    explanation:item.explanation || (d<0?'Действительных корней нет. В решении показано, почему равенство невозможно.':d===0?'Есть один различный действительный корень; записываем его один раз.':'Есть два различных действительных корня. В полном ответе нужны оба.'),
    solution:item.solution || [
      s('Записываем коэффициенты со знаками','Приводим к ax² + bx + c = 0. Коэффициент a не равен нулю.',m`a=${a},\quad b=${b},\quad c=${c}`),
      s('Находим дискриминант','Он показывает, сколько действительных корней можно получить.',m`D=(${b})^2-4\cdot(${a})\cdot(${c})=${d}`),
      ...(d<0?[s('Сравниваем с нулём','При D < 0 действительного квадратного корня из D нет. В этой теме работаем только с действительными числами.',m`D<0\quad\Longrightarrow\quad x\in\varnothing`)]:[
        s('Используем формулу корней','В числителе стоит −b, в знаменателе весь множитель 2a. При D = 0 оба знака дают одно значение.',m`x=\frac{-(${b})\pm\sqrt{${d}}}{2\cdot(${a})}`),
        s('Записываем все различные корни','Подставьте каждый корень в исходное выражение: должно получиться 0.',m`x\in${latexAnswer(item.answer)}`),
      ]),
    ],
  })
}
export const graph = (a,b,c,domain,title,caption,showFeatures=true) => ({kind:'quadratic',a,b,c,domain,title,caption,showFeatures})
export const segment = (start,end,leftClosed=false,rightClosed=false) => ({start,end,leftClosed,rightClosed})
export const line = (segments,min=-6,max=8,title,caption) => ({kind:'numberLine',segments,min,max,title,caption})
export const condition = (a,b,c,op) => ({a,b,c,op})
export const inequality = (conditions,combine='all') => ({kind:'inequality',conditions,combine})
export const intervalQuestion = ({a,b,c,op,roots,...item}) => {
  const d=b*b-4*a*c
  const sign = a>0?'положителен':'отрицателен'
  const signs = a>0?'+, −, +':'−, +, −'
  const relation = {'<':'<','>':'>','<=':'\\le','>=':'\\ge'}[op]
  const meaning = op==='<'?'строго отрицательные':op==='>'?'строго положительные':op==='<='?'отрицательные и нулевые':'положительные и нулевые'
  return exercise({
    ...item,formula:item.formula || polynomial(a,b,c)+relation+'0',answerKind:'interval',
    audit:inequality([condition(a,b,c,op)]),
    explanation:item.explanation || `Выбираем ${meaning} значения. `+(d>0?`При a ${a>0?'>':'<'} 0 знаки по промежуткам: ${signs}.`:d===0?`По обе стороны двойного корня знак совпадает со знаком a.`:`D < 0: трёхчлен всюду строго ${sign}.`),
    solution:item.solution || [
      s('Находим нули выражения','Сначала решаем соответствующее равенство; это границы, а не готовое решение неравенства.',m`D=(${b})^2-4\cdot(${a})\cdot(${c})=${d}`),
      s('Исследуем знак',d>0?`Разные корни ${roots.join(' и ')} делят прямую на три части. Знаки: ${signs}; это следует из a(x − r₁)(x − r₂).`:d===0?`В точке ${roots[0]} значение нулевое. С обеих сторон квадрат имеет один знак, совпадающий со знаком a.`:`Нулей нет. Проверка знака a показывает: выражение строго ${sign} для каждого x.`),
      s('Выбираем нужные части',`Нужны ${meaning} значения. ${op.length===2?'Нули включаем.':'Нули исключаем.'} У бесконечности всегда круглая скобка.`),
      s('Записываем ответ','Проверьте границы и хотя бы одно число внутри каждого выбранного промежутка.',latexAnswer(item.answer)),
    ],
  })
}
export const vocabulary = [
  {term:'Quadratic equation',chinese:'一元二次方程',translation:'Квадратное уравнение',explanation:'Уравнение ax² + bx + c = 0 при a ≠ 0.'},
  {term:'Discriminant',chinese:'判别式',translation:'Дискриминант',explanation:'D = b² − 4ac определяет число действительных корней.'},
  {term:'Root',chinese:'根',translation:'Корень',explanation:'Значение переменной, при котором равенство выполняется.'},
  {term:'Factorisation',chinese:'因式分解',translation:'Разложение на множители',explanation:'Запись выражения в виде произведения.'},
  {term:'Vieta’s formulas',chinese:'韦达定理',translation:'Формулы Виета',explanation:'Связывают сумму и произведение корней с коэффициентами.'},
  {term:'Parabola',chinese:'抛物线',translation:'Парабола',explanation:'График квадратной функции y = ax² + bx + c, a ≠ 0.'},
  {term:'Vertex',chinese:'顶点',translation:'Вершина',explanation:'Точка, где парабола достигает минимума или максимума.'},
  {term:'Axis of symmetry',chinese:'对称轴',translation:'Ось симметрии',explanation:'Прямая x = −b/(2a), делящая параболу на зеркальные половины.'},
  {term:'Range',chinese:'值域',translation:'Область значений',explanation:'Все значения y, которые может принимать функция.'},
  {term:'Quadratic inequality',chinese:'一元二次不等式',translation:'Квадратное неравенство',explanation:'Сравнение квадратного выражения с нулём после переноса всех членов.'},
  {term:'Sign chart',chinese:'符号表',translation:'Таблица знаков',explanation:'Показывает знак выражения на промежутках между его нулями.'},
  {term:'Intersection',chinese:'交集',translation:'Пересечение',explanation:'Общая часть решений, когда условия должны выполняться одновременно.'},
  {term:'Double root',chinese:'二重根',translation:'Двойной корень',explanation:'При D = 0 два совпавших корня дают одну различную точку.'},
]
