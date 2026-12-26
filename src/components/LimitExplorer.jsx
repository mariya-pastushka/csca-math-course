import { useId, useState } from 'react'

// A small native SVG experiment. No graphing dependency or student data storage.
export default function LimitExplorer() {
  const id = useId()
  const [distance, setDistance] = useState(0.1)
  const [pointDefined, setPointDefined] = useState(false)
  const px = (x) => 48 + x * 98
  const py = (y) => 232 - y * 27
  const format = (value) => Number(value.toFixed(3)).toLocaleString('ru-RU')
  return <figure className="sets-number-line limit-explorer">
    <figcaption>Приближаемся к точке с двух сторон</figcaption>
    <p>Рядом с x = 2 функция задана формулой f(x) = x + 2. Изменяйте расстояние до 2 и сравнивайте значения.</p>
    <p id={id}>Расстояние до 2: <strong>{format(distance)}</strong></p>
    <div className="limit-explorer-controls" role="group" aria-labelledby={id}>
      {[0.5,0.1,0.01,0.001].map((value)=><button type="button" className="secondary-button" aria-pressed={value===distance} key={value} onClick={()=>setDistance(value)}>{format(value)}</button>)}
    </div>
    <svg viewBox="0 0 500 265" role="img" aria-label={'График x + 2 с пустой точкой (2; 4). Значения слева и справа приближаются к 4. '+(pointDefined?'Отдельная закрашенная точка (2; 7) не меняет предел.':'В точке 2 функция не определена.')}>
      <path d="M35 232H470 M48 240V18" stroke="#a2ad99" fill="none"/>
      {[0,1,2,3,4].map((x)=><g key={x}><line x1={px(x)} x2={px(x)} y1="228" y2="236" stroke="#a2ad99"/><text x={px(x)} y="253" textAnchor="middle">{x}</text></g>)}
      {[2,4,6,7].map((y)=><text key={y} x="30" y={py(y)+4}>{y}</text>)}
      <text x="474" y="234">x</text><text x="53" y="18">y</text>
      <path d={`M${px(0)},${py(2)}L${px(4)},${py(6)}`} stroke="#718d3e" strokeWidth="3" fill="none"/>
      <line x1={px(2)} x2={px(2)} y1={py(7)} y2="232" stroke="#a2ad99" strokeDasharray="4 4"/>
      <circle cx={px(2)} cy={py(4)} r="7" fill="#fafbf6" stroke="#526b2e" strokeWidth="2.5"/>
      {[-1,1].map((side)=><circle key={side} cx={px(2+side*distance)} cy={py(4+side*distance)} r="4" fill={side<0?'#677ba0':'#a36f57'}/>)}
      {pointDefined && <><circle cx={px(2)} cy={py(7)} r="5" fill="#526b2e"/><text x={px(2)+12} y={py(7)+4}>f(2) = 7</text></>}
    </svg>
    <div className="sets-table-wrap"><table className="sets-table"><thead><tr><th>Подход</th><th>x</th><th>f(x)</th></tr></thead><tbody>
      <tr><td>Слева</td><td>{format(2-distance)}</td><td>{format(4-distance)}</td></tr>
      <tr><td>Справа</td><td>{format(2+distance)}</td><td>{format(4+distance)}</td></tr>
    </tbody></table></div>
    <button type="button" className="secondary-button" aria-pressed={pointDefined} onClick={()=>setPointDefined(!pointDefined)}>{pointDefined?'Убрать значение в точке':'Назначить f(2) = 7'}</button>
    <p aria-live="polite">{pointDefined?'Теперь f(2) = 7, но предел по-прежнему 4: соседние значения не изменились.':'В точке 2 значения нет, но слева и справа значения стремятся к 4. Предел существует.'}</p>
  </figure>
}
