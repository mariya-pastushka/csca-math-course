import { useId, useState } from 'react'
import LimitExplorer from './LimitExplorer'
import MathFormula from './MathFormula'
import { quadraticFeatures,quadraticValue } from '../utils/quadratic'

const graphNumber=(value)=>Number.isInteger(value)?String(value):'≈'+Number(value.toFixed(2))

export function QuadraticGraph({a,b,c,domain=[-5,5],title,caption,showFeatures=true}) {
  const clipId='parabola-'+useId().replace(/[^a-zA-Z0-9_-]/g,'')
  const [featuresVisible,setFeaturesVisible]=useState(showFeatures)
  const {h,k,roots}=quadraticFeatures(a,b,c)
  const [min,max]=domain
  const values=[0,quadraticValue(a,b,c,min),quadraticValue(a,b,c,max),...(h>=min&&h<=max?[k]:[])]
  const low=Math.min(...values),high=Math.max(...values),padding=Math.max(1,(high-low)*0.13)
  const bottom=low-padding,top=high+padding
  const px=(x)=>48+(x-min)/(max-min)*440
  const py=(y)=>230-(y-bottom)/(top-bottom)*200
  const path=Array.from({length:241},(_,i)=>{
    const x=min+(max-min)*i/240
    return (i?'L':'M')+px(x).toFixed(2)+' '+py(quadraticValue(a,b,c,x)).toFixed(2)
  }).join(' ')
  const tickStep=Math.max(1,Math.ceil((max-min)/9))
  const ticks=[]
  for(let x=Math.ceil(min/tickStep)*tickStep;x<=max;x+=tickStep)ticks.push(x)
  const yStep=Math.max(1,Math.ceil((top-bottom)/6)),yTicks=[]
  for(let y=Math.ceil(bottom/yStep)*yStep;y<=top;y+=yStep)yTicks.push(y)
  const zeroY=py(0),zeroX=px(Math.max(min,Math.min(max,0)))
  return <figure className="sets-number-line">
    {title&&<figcaption>{title}</figcaption>}
    <div className="sets-visual-switch"><button type="button" className={featuresVisible?'is-active':''} aria-pressed={featuresVisible} onClick={()=>setFeaturesVisible((visible)=>!visible)}>{featuresVisible?'Скрыть вершину и нули':'Показать вершину и нули'}</button></div>
    <svg viewBox="0 0 530 280" role="img" aria-label={'Парабола. '+(a>0?'Ветви вверх. ':'Ветви вниз. ')+(featuresVisible?'Вершина '+h+'; '+k+'. Нулей: '+roots.length+'.':'')}>
      <defs><clipPath id={clipId}><rect x="48" y="30" width="440" height="200"/></clipPath></defs>
      {ticks.map((x)=><g key={x}><line x1={px(x)} x2={px(x)} y1="30" y2="230" stroke="#e0e5da"/><text x={px(x)} y="250" textAnchor="middle">{x}</text></g>)}
      {yTicks.map((y)=><g key={y}><line x1="48" x2="488" y1={py(y)} y2={py(y)} stroke="#e0e5da"/><text x="40" y={py(y)+3} textAnchor="end">{y}</text></g>)}
      <path d={'M48 '+zeroY+'H500 M'+zeroX+' 230V20'} fill="none" stroke="#9ba890" strokeWidth="1.5"/>
      <text x="510" y={zeroY-5}>x</text><text x={zeroX+6} y="19">y</text>
      <path d={path} fill="none" stroke="#526b2e" strokeWidth="3" clipPath={'url(#'+clipId+')'}/>
      {featuresVisible&&roots.filter((x)=>x>=min&&x<=max).map((x)=><g key={x}><circle cx={px(x)} cy={zeroY} r="4.5" fill="#526b2e"/><text x={px(x)} y={Math.max(16,zeroY-10)} textAnchor="middle">{graphNumber(x)}</text></g>)}
      {featuresVisible&&h>=min&&h<=max&&<g><line x1={px(h)} x2={px(h)} y1="30" y2="230" stroke="#a2ad99" strokeDasharray="5 5"/><circle cx={px(h)} cy={py(k)} r="5" fill="#718d3e"/><text x={px(h)+8} y={Math.min(267,py(k)+18)}>{'V('+graphNumber(h)+'; '+graphNumber(k)+')'}</text></g>}
    </svg>
    {caption&&<p>{caption}</p>}
    {featuresVisible&&<p>Вершина: ({graphNumber(h)}; {graphNumber(k)}). Ось: x = {graphNumber(h)}. Нули: {roots.length?roots.map(graphNumber).join('; '):'нет'}. Метка ≈ означает приближение.</p>}
  </figure>
}

export function SignChart({a,b,c,title}) {
  const {h,roots}=quadraticFeatures(a,b,c)
  const limits=[-Infinity,...roots,Infinity]
  const rows=limits.slice(0,-1).map((left,index)=>{
    const right=limits[index+1]
    const test=Number.isFinite(left)&&Number.isFinite(right)?(left+right)/2:Number.isFinite(left)?left+1:Number.isFinite(right)?right-1:h
    const value=quadraticValue(a,b,c,test)
    const interval='('+(Number.isFinite(left)?graphNumber(left):'−∞')+'; '+(Number.isFinite(right)?graphNumber(right):'+∞')+')'
    return {interval,test,value}
  })
  return <div className="sets-table-wrap"><table className="sets-table"><caption>{title||'Проверяем знак по промежуткам'}</caption><thead><tr><th>Промежуток</th><th>Пробное x</th><th>f(x) и знак</th></tr></thead><tbody>
    {rows.map((row)=><tr key={row.interval}><td>{row.interval}</td><td>{graphNumber(row.test)}</td><td>{graphNumber(row.value)} · {row.value>0?'+':'−'}</td></tr>)}
    {roots.length>0&&<tr><td>Сами корни</td><td>{roots.map(graphNumber).join('; ')}</td><td>0 — проверяем строгость отдельно</td></tr>}
  </tbody></table></div>
}

export function NumberLine({ min = -5, max = 9, segments = [], title, caption }) {
  const x = (value) => 40 + (value - min) / (max - min) * 440
  const tickStep = Math.max(1, Math.ceil((max - min) / 12))
  const ticks = []
  for (let value = min; value <= max; value += tickStep) ticks.push(value)
  const descriptions = segments.map((segment) => `${Number.isFinite(segment.start) ? 'от ' + segment.start + (segment.leftClosed ? ', закрашенная точка' : ', пустой кружок') : 'луч влево'}; ${Number.isFinite(segment.end) ? 'до ' + segment.end + (segment.rightClosed ? ', закрашенная точка' : ', пустой кружок') : 'луч вправо'}`).join('. ')
  return <figure className="sets-number-line">
    {title && <figcaption>{title}</figcaption>}
    <svg viewBox="0 0 520 112" role="img" aria-label={'Числовая прямая. ' + (descriptions || 'Отрицательные числа слева от нуля, положительные справа.')}>
      <path d="M22 52H498 M29 47L22 52L29 57 M491 47L498 52L491 57" fill="none" stroke="#a2ad99" strokeWidth="1.6" />
      {ticks.map((value) => <g key={value}><line x1={x(value)} x2={x(value)} y1="46" y2="58" stroke="#a2ad99" /><text x={x(value)} y="84" textAnchor="middle">{value === 0 ? '0' : String(value).replace('-', '−')}</text></g>)}
      {segments.map((segment, index) => {
        const left = Number.isFinite(segment.start) ? x(segment.start) : 23
        const right = Number.isFinite(segment.end) ? x(segment.end) : 497
        return <g key={index}>
          <line x1={left} x2={right} y1="52" y2="52" stroke="#718d3e" strokeWidth="5" />
          {Number.isFinite(segment.start) ? <circle cx={left} cy="52" r="6" fill={segment.leftClosed ? '#526b2e' : '#fafbf6'} stroke="#526b2e" strokeWidth="2.5" /> : <path d="M33 44L23 52L33 60" fill="none" stroke="#526b2e" strokeWidth="3" />}
          {Number.isFinite(segment.end) ? <circle cx={right} cy="52" r="6" fill={segment.rightClosed ? '#526b2e' : '#fafbf6'} stroke="#526b2e" strokeWidth="2.5" /> : <path d="M487 44L497 52L487 60" fill="none" stroke="#526b2e" strokeWidth="3" />}
          {[segment.start, segment.end].filter(Number.isFinite).filter((value) => !ticks.includes(value)).map((value) => <text key={value} x={x(value)} y="28" textAnchor="middle">{String(value).replace('-', '−')}</text>)}
        </g>
      })}
    </svg>
    {caption && <p>{caption}</p>}
  </figure>
}

function VennDiagram({ title, left, right }) {
  const id = useId().replace(/:/g, '')
  const [operation, setOperation] = useState('union')
  const common = left.filter((item) => right.includes(item))
  const leftOnly = left.filter((item) => !right.includes(item))
  const rightOnly = right.filter((item) => !left.includes(item))
  const options = [['union','∪','Всё вместе'],['intersection','∩','Только общее'],['difference','\\','A без B']]
  const result = operation === 'union' ? [...new Set([...left,...right])] : operation === 'intersection' ? common : leftOnly
  const symbol = operation === 'union' ? '\\cup' : operation === 'intersection' ? '\\cap' : '\\setminus'
  return <figure className="sets-venn">
    <figcaption>{title}</figcaption>
    <div className="sets-visual-switch">{options.map(([key, glyph, label]) => <button key={key} className={operation === key ? 'is-active' : ''} onClick={() => setOperation(key)} aria-pressed={operation === key}>{glyph} · {label}</button>)}</div>
    <svg viewBox="0 0 360 205" role="img" aria-label={options.find(([key]) => key === operation)[2] + ': выделенная область диаграммы Венна'}>
      <defs><clipPath id={id + '-right'}><circle cx="225" cy="105" r="75" /></clipPath><mask id={id + '-difference'}><circle cx="135" cy="105" r="75" fill="white" /><circle cx="225" cy="105" r="75" fill="black" /></mask></defs>
      <circle cx="135" cy="105" r="75" fill="#f3f6eb" /><circle cx="225" cy="105" r="75" fill="#f3f6eb" />
      {operation === 'union' && <g fill="#c9dba0"><circle cx="135" cy="105" r="75" /><circle cx="225" cy="105" r="75" /></g>}
      {operation === 'intersection' && <circle cx="135" cy="105" r="75" fill="#c9dba0" clipPath={'url(#' + id + '-right)'} />}
      {operation === 'difference' && <rect width="360" height="205" fill="#c9dba0" mask={'url(#' + id + '-difference)'} />}
      <circle cx="135" cy="105" r="75" stroke="#768766" strokeWidth="1.8" fill="none" /><circle cx="225" cy="105" r="75" stroke="#768766" strokeWidth="1.8" fill="none" />
      <text x="92" y="22">A</text><text x="263" y="22">B</text>
      {[leftOnly,common,rightOnly].map((items,index) => <text key={index} x={[107,180,253][index]} y="111" textAnchor="middle">{items.join(', ')}</text>)}
    </svg>
    <MathFormula>{'A' + symbol + 'B=' + (result.length ? '\\{' + result.sort((a,b) => a-b).join(',') + '\\}' : '\\varnothing')}</MathFormula>
  </figure>
}

function IntervalTable() {
  return <div className="sets-table-wrap"><table className="sets-table"><caption>Скобки, знаки и границы</caption><thead><tr><th>Запись</th><th>Что означает</th><th>Левая граница</th><th>Правая граница</th></tr></thead><tbody>
    {[['(a;b)','a<x<b','Не входит ○','Не входит ○'],['[a;b]','a≤x≤b','Входит ●','Входит ●'],['[a;b)','a≤x<b','Входит ●','Не входит ○'],['(a;b]','a<x≤b','Не входит ○','Входит ●']].map((row) => <tr key={row[0]}>{row.map((cell,i) => <td key={i}>{cell}</td>)}</tr>)}
  </tbody></table></div>
}

export function NotationTable({ rows }) {
  return <div className="sets-table-wrap"><table className="sets-table"><caption>ВАЖНЫЕ ОБОЗНАЧЕНИЯ</caption><thead><tr><th>Символ</th><th>Читаем</th><th>Пример</th></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell,index) => <td key={index}>{cell}</td>)}</tr>)}</tbody></table></div>
}

export default function MathVisual({ visual }) {
  if (!visual) return null
  if (visual.kind === 'limitExplorer') return <LimitExplorer />
  if (visual.kind === 'quadratic') return <QuadraticGraph {...visual}/>
  if (visual.kind === 'signChart') return <SignChart {...visual}/>
  if (visual.kind === 'numberLine') return <NumberLine {...visual} />
  if (visual.kind === 'venn') return <VennDiagram {...visual} />
  if (visual.kind === 'intervalTable') return <IntervalTable />
  return null
}
