import assert from 'node:assert/strict'
import katex from 'katex'
import { week4,allWeek4Subtopics,findWeek4Subtopic,week4ProgressKeys,getWeek4StagePaths } from '../src/data/week4/index.js'
import { isCorrectAnswer,parseMathNumber } from '../src/utils/answers.js'
import { parseFiniteSet,parseIntervals,containsPoint } from '../src/utils/setsAndIntervals.js'
import { quadraticFeatures,quadraticValue } from '../src/utils/quadratic.js'

const near=(a,b)=>Math.abs(a-b)<1e-7
const f=(a,b,c,x)=>a*x*x+b*x+c
// Independent root calculation by completing the square, not the UI's D formula.
const solve=(a,b,c)=>{
  if(a===0)return b===0?(c===0?null:[]):[-c/b]
  const h=-b/(2*a),k=c-b*b/(4*a),square=-k/a
  if(square < -1e-14)return []
  if(Math.abs(square)<1e-14)return [h]
  return [h-Math.sqrt(square),h+Math.sqrt(square)].sort((x,y)=>x-y)
}
const plain=(value)=>String(value).replace(/\\sqrt\{(\d+)\}/g,'√$1').replace(/\\sqrt(\d+)/g,'√$1')
  .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'($1)/$2').replace(/\\frac(\d)(\d)/g,'$1/$2')
  .replace(/\\(left|right)/g,'').replace(/\\([{}])/g,'$1').replace(/\\infty/g,'∞').replace(/\\cup/g,'∪').replace(/\\varnothing/g,'∅')
  .replace(/^[a-z](?:_\d)?\\in/,'').replace(/^x=/,'').replace(/\\text\{([^}]+)\}/g,'$1').replace(/\\pm/g,'±').replace(/\s/g,'')
const setAnswer=(answer)=>{
  let text=plain(answer).replace(/\((-?\d+)\)\/\((-?\d+)\)/g,'$1/$2')
  if(!text.startsWith('{')&&text!=='∅')text='{'+text+'}'
  return parseFiniteSet(text)
}
const radicalPair=(answer)=>{
  const text=plain(answer).replace(/[−]/g,'-')
  const match=text.match(/^\(?([+-]?\d+)±√(\d+)\)?(?:\/(\d+))?$/)
  if(!match)return null
  const center=Number(match[1]),radical=Math.sqrt(Number(match[2])),den=Number(match[3]||1)
  return [(center-radical)/den,(center+radical)/den].sort((a,b)=>a-b)
}
const sameRoots=(actual,expected)=>actual&&expected&&actual.length===expected.length&&actual.every((x,i)=>near(x,expected[i]))
const compare=(value,op)=>{
  const v=Math.abs(value)<1e-12?0:value
  return op==='<'?v<0:op==='>'?v>0:op==='<='?v<=0:op==='>='?v>=0:v===0
}
const satisfies=(conditions,x,combine='all')=>conditions[combine==='any'?'some':'every']((c)=>compare(f(c.a,c.b,c.c,x),c.op))
const inIntervals=(segments,x)=>segments.some((segment)=>containsPoint(segment,x))
const rootsOfConditions=(conditions)=>conditions.flatMap((c)=>solve(c.a,c.b,c.c)||[])
const verifyIntervals=(text,predicate,critical,label)=>{
  const intervals=parseIntervals(text)
  assert.ok(intervals,label+': parse intervals '+text)
  const boundaries=intervals.flatMap((part)=>[part.start,part.end]).filter(Number.isFinite)
  const points=[-1e6,1e6,...critical,...boundaries,...[...critical,...boundaries].flatMap((x)=>[x-0.00001,x+0.00001])]
  for(let x=-40;x<=40;x+=0.125)points.push(x)
  for(const x of points)assert.equal(inIntervals(intervals,x),predicate(x),label+': exact boundary/sign at '+x)
}
const coeff=(list,t)=>list.reduce((sum,c,i)=>sum+c*t**i,0)
const parameterCondition=(c,t)=>{
  const a=coeff(c.A,t),b=coeff(c.B,t),constant=coeff(c.C,t)
  const roots=solve(a,b,constant)
  if(c.target==='allPositive'||c.target==='allNonnegative'){
    if(a<0||a===0&&b!==0)return false
    const minimum=a===0?constant:constant-b*b/(4*a)
    return compare(minimum,c.target==='allPositive'?'>':'>=')
  }
  if(c.target==='one')return roots?.length===1
  if(c.target==='two')return roots?.length===2
  if(c.target==='twoPositive')return roots?.length===2&&roots.every((x)=>x>0)
  if(c.target==='opposite')return roots?.length===2&&roots[0]*roots[1]<0
  if(c.target==='rootWithin')return roots?.some((x)=>x>=c.domain[0]&&x<=c.domain[1])
  throw Error('Unknown parameter target '+c.target)
}
const polyMultiply=(a,b)=>{
  const result=Array(a.length+b.length-1).fill(0)
  a.forEach((x,i)=>b.forEach((y,j)=>result[i+j]+=x*y))
  return result
}
const parameterCritical=(c)=>{
  const b2=polyMultiply(c.B,c.B),ac4=polyMultiply(c.A,c.C).map((x)=>4*x)
  const d=Array.from({length:Math.max(b2.length,ac4.length)},(_,i)=>(b2[i]||0)-(ac4[i]||0))
  const roots=(p)=>solve(p[2]||0,p[1]||0,p[0]||0)||[]
  return [...roots(c.A),...roots(d),...(c.domain||[])]
}

let checked=0,formulaCount=0,visualCount=0
const ids=new Set()
for(const mini of allWeek4Subtopics){
  assert.equal(mini.lectureExamples.length,3)
  assert.equal(mini.examples.length,4)
  assert.equal(mini.practiceQuestions.length,6)
  assert.equal(mini.homeworkQuestions.length,7)
  assert.ok(mini.theory.length>=6&&mini.rules.length>=3&&mini.info.length>=3)
  assert.equal(findWeek4Subtopic(mini.id).id,mini.id)
  for(const [stage,path]of Object.entries(getWeek4StagePaths(mini)))assert.equal(path,'/week-4/'+mini.id+'/'+stage)
  const items=[...mini.lectureExamples,...mini.examples,...mini.practiceQuestions,...mini.homeworkQuestions]
  for(const item of items){
    assert.ok(item.id&&!ids.has(item.id),item.id+': unique id');ids.add(item.id)
    assert.ok(item.translationKk?.length>10,item.id+': Kazakh task translation')
    const a=item.audit
    assert.ok(a,item.id+': independent audit required')
    let expected,kind=item.answerKind
    switch(a.kind){
      case 'roots': {
        const actual=setAnswer(item.answer),expected=solve(a.a,a.b,a.c)
        assert.ok(sameRoots(actual,expected),item.id+': roots '+item.answer+' expected '+expected)
        if(item.options)assert.equal(item.options.filter((option)=>sameRoots(setAnswer(option),expected)).length,1,item.id+': one complete correct root set')
        break
      }
      case 'radicalRoots':case 'radicalChoice': {
        const expected=solve(a.a,a.b,a.c)
        assert.ok(sameRoots([...a.values].sort((x,y)=>x-y),expected),item.id+': radical numeric values')
        assert.ok(sameRoots(radicalPair(item.answer),expected),item.id+': actual rendered radical answer')
        if(item.options)assert.equal(item.options.filter((option)=>sameRoots(radicalPair(option),expected)).length,1,item.id+': one exact radical choice')
        break
      }
      case 'rootCount':expected=solve(a.a,a.b,a.c)?.length;break
      case 'discriminant':expected=a.b*a.b-4*a.a*a.c;break
      case 'denominator':expected=2*a.a;break
      case 'largerRoot':expected=Math.max(...solve(a.a,a.b,a.c));break
      case 'lostZero':assert.equal(a.c,0);assert.ok(solve(a.a,a.b,a.c).includes(0));expected=0;break
      case 'coefficient':expected=a[a.which];break
      case 'rootExpression':{
        const roots=solve(a.a,a.b,a.c);assert.equal(roots.length,2)
        const [x,y]=roots
        expected=a.expression==='sum'?x+y:a.expression==='product'?x*y:a.expression==='squares'?x*x+y*y:a.expression==='reciprocals'?1/x+1/y:(x-y)**2
        break
      }
      case 'rootEquation':{
        const matches=a.options.map((p,i)=>sameRoots(solve(...p),[...a.roots].sort((x,y)=>x-y))?i:-1).filter((i)=>i>=0)
        assert.deepEqual(matches,[a.correctIndex]);expected=item.options[matches[0]];break
      }
      case 'constantFromRoot':expected=-a.a*a.root*a.root-a.b*a.root;break
      case 'leadingZero':expected=solve(a.A[2]||0,a.A[1]||0,a.A[0]||0)[0];break
      case 'positiveIntegerRoot':{
        const roots=solve(a.a,a.b,a.c).filter((r)=>r>0&&near(r,Math.round(r)))
        assert.equal(roots.length,1);expected=roots[0];break
      }
      case 'rectangle':{
        const roots=solve(1,-a.halfPerimeter,a.area)
        assert.ok(roots.length===2&&roots.every((x)=>x>0))
        expected=a.which==='shorter'?Math.min(...roots):Math.max(...roots);break
      }
      case 'parameter':case 'parameterValue':{
        const critical=parameterCritical(a)
        if(a.kind==='parameterValue'){
          expected=a.value;assert.ok(parameterCondition(a,expected));assert.ok(!parameterCondition(a,expected-0.001)&&!parameterCondition(a,expected+0.001));break
        }
        if(a.answerText.startsWith('{')){
          const values=parseFiniteSet(a.answerText);assert.ok(values)
          for(const t of [...critical,...values,...critical.flatMap((v)=>[v-0.00001,v+0.00001])])assert.equal(values.some((x)=>near(x,t)),parameterCondition(a,t),item.id+': parameter point '+t)
          for(let t=-30;t<=30;t+=0.125)assert.equal(values.some((x)=>near(x,t)),parameterCondition(a,t),item.id+': parameter '+t)
          assert.ok(sameRoots(setAnswer(item.answer),values),item.id+': displayed parameter set')
        }else{
          verifyIntervals(a.answerText,(t)=>Boolean(parameterCondition(a,t)),critical,item.id)
          if(item.answerKind==='interval'||item.steps)assert.ok(isCorrectAnswer(plain(item.answer),a.answerText,'interval'),item.id+': displayed parameter interval')
          else assert.equal(item.answer,'При любом действительном t')
        }
        break
      }
      case 'vertex':case 'range':case 'reflection':{
        const h=-a.b/(2*a.a),k=f(a.a,a.b,a.c,h)
        if(a.kind==='vertex')expected=a.which==='x'?h:k
        else if(a.kind==='reflection'){expected=2*h-a.x;assert.ok(near(f(a.a,a.b,a.c,expected),f(a.a,a.b,a.c,a.x)))}
        else{expected=a.a>0?`[${k};+∞)`:`(-∞;${k}]`;kind='interval'}
        break
      }
      case 'value':expected=f(a.a,a.b,a.c,a.x);break
      case 'reflectionAxis':expected=2*a.axis-a.x;break
      case 'bFromAxis':expected=-2*a.a*a.h;break
      case 'functionChoice':{
        const matches=a.checks.map(([qa,qb,qc],i)=>{
          const h=-qb/(2*qa),k=f(qa,qb,qc,h)
          return near(h,a.vertex[0])&&near(k,a.vertex[1])&&(a.opens==='up'?qa>0:qa<0)?i:-1
        }).filter((i)=>i>=0)
        assert.deepEqual(matches,[a.correctIndex]);expected=item.options[matches[0]];break
      }
      case 'constantSign':{
        assert.equal(solve(a.a,a.b,a.c).length,0)
        assert.equal(a.a>0,a.sign==='positive')
        if(item.steps)assert.ok(item.answer.includes(a.sign==='positive'?'>0':'<0'))
        else expected=a.sign==='positive'?'Строго положителен':'Строго отрицателен'
        break
      }
      case 'signRule':expected='Всегда > 0';break
      case 'fromRoots':{
        const factor=(a.x-a.r)*(a.x-a.s);assert.notEqual(factor,0)
        const qa=a.y/factor
        expected=a.which==='a'?qa:qa*(a.target-a.r)*(a.target-a.s);break
      }
      case 'fromVertex':{
        assert.notEqual(a.x,a.h)
        const qa=(a.y-a.k)/(a.x-a.h)**2
        expected=a.which==='a'?qa:qa*(a.target-a.h)**2+a.k;break
      }
      case 'extreme':{
        const h=-a.b/(2*a.a)
        const xs=[a.left,a.right,...(h>=a.left&&h<=a.right?[h]:[])]
        const candidates=xs.map((x)=>({x,y:f(a.a,a.b,a.c,x)})).sort((p,q)=>p.y-q.y)
        expected=a.mode==='min'?candidates[0].y:a.mode==='max'?candidates.at(-1).y:candidates.at(-1).x;break
      }
      case 'areaMaximum':expected=a.sumSides*a.sumSides/4;break
      case 'inequality':{
        const actual=item.steps?plain(item.answer):item.answer
        verifyIntervals(actual,(x)=>satisfies(a.conditions,x,a.combine),rootsOfConditions(a.conditions),item.id)
        if(item.options)assert.equal(item.options.filter((option)=>isCorrectAnswer(option,item.answer,'interval')).length,1)
        break
      }
      case 'integer':{
        assert.ok(!satisfies(a.conditions,-10000)&&!satisfies(a.conditions,10000),item.id+': bounded integer problem')
        const values=[];for(let x=-1000;x<=1000;x++)if(satisfies(a.conditions,x))values.push(x)
        expected=a.mode==='count'?values.length:a.mode==='max'?Math.max(...values):Math.min(...values);break
      }
      case 'reverseSign':expected='x² − 4 ≤ 0';break
      default:throw Error(item.id+': missing audit '+a.kind)
    }
    if(expected!==undefined)assert.ok(isCorrectAnswer(item.steps?plain(item.answer):item.answer,expected,kind),item.id+': expected '+expected+'; actual '+item.answer)
    if(item.options){assert.equal(new Set(item.options).size,item.options.length);assert.equal(item.options.filter((v)=>isCorrectAnswer(v,item.answer,item.answerKind)).length,1,item.id+': one correct option')}
    const steps=item.steps||item.solution
    assert.ok(steps.length>=3&&steps.every((step)=>step.title&&step.text),item.id+': detailed explanations')
    for(const formula of [item.problem,item.formula,...steps.map((step)=>step.formula),...Object.values(item.optionFormulas||{}),...(item.steps?[item.answer]:[])].filter(Boolean)){
      katex.renderToString(formula,{throwOnError:true,strict:false});formulaCount++
    }
    if(item.type==='input'&&!['set','interval'].includes(item.answerKind)){
      const numeric=parseMathNumber(item.answer);assert.notEqual(numeric,null,item.id+': numerical input supported')
      assert.ok(!isCorrectAnswer(String(numeric+1),item.answer))
    }
    checked++
  }
  for(const card of [...mini.theory,...mini.rules,...mini.info])if(card.formula){katex.renderToString(card.formula,{throwOnError:true,strict:false});formulaCount++}
  for(const visual of [...(mini.visuals||[]),...items.flatMap((item)=>[item.visual,item.solutionVisual]).filter(Boolean)]){
    if(['quadratic','signChart'].includes(visual.kind)){
      const features=quadraticFeatures(visual.a,visual.b,visual.c),roots=solve(visual.a,visual.b,visual.c)
      assert.ok(sameRoots(features.roots,roots))
      assert.ok(near(features.k,f(visual.a,visual.b,visual.c,features.h)))
      assert.ok(roots.every((x)=>near(quadraticValue(visual.a,visual.b,visual.c,x),0)))
    }
    visualCount++
  }
}
assert.equal(checked,180)
assert.equal(week4.lessons.length,3)
assert.equal(allWeek4Subtopics.length,9)
assert.equal(week4ProgressKeys.length,36)
assert.equal(new Set(week4ProgressKeys).size,36)
assert.ok(isCorrectAnswer('3; -1/2','{-1/2;3}','set'))
assert.ok(isCorrectAnswer('{0.5; -2}','{-2;1/2}','set'))
assert.ok(!isCorrectAnswer('{1/0;3}','{3}','set'))
assert.ok(!isCorrectAnswer('{-1/2}','{-1/2;3}','set'))
assert.ok(isCorrectAnswer('{1/2}','[0.5;0.5]','interval'))
assert.ok(!isCorrectAnswer('{1/0}','∅','interval'))
console.log(`Week 4: ${checked} problems audited; ${formulaCount} LaTeX expressions and ${visualCount} visuals checked. Roots, radicals, parameter exceptions, exact interval boundaries, integer constraints and fractional-answer grading passed.`)
