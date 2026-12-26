import assert from 'node:assert/strict'
import katex from 'katex'
import { allWeek5Subtopics, week5ProgressKeys } from '../src/data/week5/index.js'
import { isCorrectAnswer, parseMathNumber } from '../src/utils/answers.js'

// Independent numerical oracles use the ORIGINAL expression, not its supplied
// solution. Symbolic parameter/definition questions have separate exact checks.
const numeric = (fn, at=0, side=0) => ({fn,at,side})
const exact = (value) => ({value})
const parameter = (residual) => ({residual})
const dne = (fn,at=0) => ({fn,at,dne:true})
const audits = {}
const group = (prefix,items) => items.forEach((audit,index)=>{audits[prefix+(index+1)]=audit})
group('lm-l',[numeric(x=>3*x-1,2),numeric(x=>(x*x-4)/(x-2),2),dne(x=>x<0?1:3)])
group('lm-e',[numeric(x=>4-x,1),numeric(x=>x+4,2),numeric(x=>x<1?2*x:x+1,1),dne(x=>Math.abs(x)/x)])
group('lm-p',[numeric(x=>x+8,-2),numeric(x=>x*x,3),numeric(x=>x<2?5:-1,2,-1),dne(x=>x<2?5:-1,2),numeric(x=>Math.abs(x)/x,0,-1),parameter(k=>(k-1)-(1+2))])
group('lm-h',[numeric(x=>7-2*x),numeric(x=>3*x+1,-1),numeric(x=>x<4?x-2:3*x,4,-1),numeric(x=>x<4?x-2:3*x,4,1),numeric(x=>x<0?x+3:3-x),dne(x=>x/Math.abs(x)),parameter(k=>(k+2)-(2*2+1))])
group('ls-l',[numeric(x=>2*x*x-3*x+4,2),numeric(x=>(x*x+1)/(x+3),1),exact(4*2-(-3))])
group('ls-e',[numeric(x=>x**3+2*x,-1),numeric(x=>(3*x-2)/(x*x+1),2),numeric(x=>Math.sqrt(2*x+7),1),exact(((-2)**2+4)/(4-(-2)))])
group('ls-p',[numeric(x=>5*x-4,3),numeric(x=>x*x-2*x,-3),numeric(x=>(x-4)/(x+2),4),numeric(x=>Math.sqrt(x+1)/(x+3),3),exact(3*(-2)+(-2)**2),exact('Проверить односторонние пределы')])
group('ls-h',[numeric(x=>4*x+3,-2),numeric(x=>x*x+3*x-1,2),numeric(x=>(2*x+5)/(x+4),-1),numeric(x=>Math.sqrt(3*x+1),5),exact(3*(-1)+2*2),exact((2**2-(-1))/(2+(-1))),numeric(x=>(x*x+2)/Math.sqrt(x+6),3)])
group('lf-l',[numeric(x=>(x*x-9)/(x-3),3),numeric(x=>(x*x-5*x+6)/(x-2),2),numeric(x=>(1/x-1/2)/(x-2),2)])
group('lf-e',[numeric(x=>(x*x-16)/(x-4),4),numeric(x=>(x*x+x-6)/(x-2),2),numeric(x=>(x**3-8)/(x-2),2),numeric(x=>(x*x-1)/(x*x-3*x+2),1)])
group('lf-p',[numeric(x=>(x*x-25)/(x-5),5),numeric(x=>(x*x-7*x+12)/(x-3),3),numeric(x=>(x*x-4)/(2-x),2),numeric(x=>(x**3-1)/(x-1),1),numeric(x=>(1/(x+1)-1)/x),numeric(x=>(x*x-6*x+9)/(x*x-9),3)])
group('lf-h',[numeric(x=>(x*x-36)/(x-6),6),numeric(x=>(x*x-4*x+3)/(x-1),1),numeric(x=>(4*x*x-1)/(2*x-1),1/2),numeric(x=>(x**3+8)/(x+2),-2),numeric(x=>(x*x+x-2)/(x*x-1),1),numeric(x=>(1/x-1/3)/(x-3),3),numeric(x=>(x*x-4)/(x*x+x-6),2)])
group('lr-l',[numeric(x=>(Math.sqrt(1+x)-1)/x),numeric(x=>(Math.sqrt(x+5)-3)/(x-4),4),numeric(x=>(x-1)/(Math.sqrt(x+3)-2),1)])
group('lr-e',[numeric(x=>(Math.sqrt(x)-2)/(x-4),4),numeric(x=>(Math.sqrt(4+3*x)-2)/x),numeric(x=>(Math.sqrt(x+4)-Math.sqrt(5))/(x-1),1),numeric(x=>(Math.sqrt(1+2*x)-1)/(Math.sqrt(1+3*x)-1))])
group('lr-p',[numeric(x=>(Math.sqrt(x+9)-3)/x),numeric(x=>(Math.sqrt(2*x+7)-3)/(x-1),1),numeric(x=>(x-5)/(Math.sqrt(x+4)-3),5),numeric(x=>(Math.sqrt(9+x)-3)/(2*x)),numeric(x=>(Math.sqrt(x+2)-2)/(x-2),2),numeric(x=>(Math.sqrt(4+x)-2)/(Math.sqrt(1+x)-1))])
group('lr-h',[numeric(x=>(Math.sqrt(16+x)-4)/x),numeric(x=>(Math.sqrt(x)-3)/(x-9),9),numeric(x=>(Math.sqrt(1+5*x)-1)/x),numeric(x=>(x-7)/(Math.sqrt(x+2)-3),7),numeric(x=>(Math.sqrt(2*x+5)-3)/(x-2),2),numeric(x=>(Math.sqrt(1+4*x)-1)/(Math.sqrt(1+x)-1)),numeric(x=>(Math.sqrt(x+8)-3)/(x*x-1),1)])
group('li-l',[numeric(x=>(5*x*x-2*x+1)/(2*x*x+3),Infinity),numeric(x=>1/x,0,-1),numeric(x=>Math.sqrt(x*x+4)/x,-Infinity)])
group('li-e',[numeric(x=>(2*x+1)/(x*x+3),Infinity),numeric(x=>(-4*x**3+x)/(2*x**3-7),-Infinity),numeric(x=>(x*x+1)/(x-2),-Infinity),numeric(x=>Math.sqrt(x*x+6*x)-x,Infinity)])
group('li-p',[numeric(x=>(7*x*x-1)/(x*x+5),Infinity),numeric(n=>(40*n+600)/n,Infinity),numeric(x=>1/(x-2),2,1),numeric(x=>1/(x+1)**2,-1),numeric(x=>Math.sqrt(9*x*x+1)/x,-Infinity),numeric(x=>Math.sqrt(x*x+4*x)-x,Infinity)])
group('li-h',[numeric(x=>(6*x*x+x)/(3*x*x-2),Infinity),numeric(x=>(x*x+4)/(x**3-1),Infinity),numeric(x=>(5*x**3-1)/(-(x**3)+2),-Infinity),numeric(x=>1/(x-4),4,-1),numeric(x=>2/(x-3)**2,3),numeric(x=>Math.sqrt(4*x*x+9)/x,-Infinity),numeric(x=>Math.sqrt(x*x+10*x)-x,Infinity)])
group('lt-l',[numeric(x=>Math.sin(3*x)/x),numeric(x=>Math.sin(2*x)/Math.sin(5*x)),numeric(x=>(1-Math.cos(x))/(x*x))])
group('lt-e',[numeric(x=>Math.sin(4*x)/(2*x)),numeric(x=>Math.tan(3*x)/x),numeric(x=>(1-Math.cos(2*x))/(x*x)),numeric(x=>Math.sin(2*x)*Math.sin(3*x)/(x*x))])
group('lt-p',[numeric(x=>Math.sin(7*x)/x),numeric(x=>Math.sin(3*x)/Math.sin(4*x)),numeric(x=>Math.tan(2*x)/(5*x)),numeric(x=>(1-Math.cos(3*x))/(x*x)),numeric(x=>Math.sin(2*x)**2/(x*x)),numeric(x=>Math.sin(3*x)/Math.tan(2*x))])
group('lt-h',[numeric(x=>Math.sin(6*x)/x),numeric(x=>Math.sin(5*x)/Math.sin(2*x)),numeric(x=>Math.tan(4*x)/(2*x)),numeric(x=>(1-Math.cos(4*x))/(x*x)),numeric(x=>Math.sin(2*x)*Math.sin(5*x)/(x*x)),numeric(x=>Math.sin(x)/(3*x*Math.cos(x))),numeric(x=>(1-Math.cos(2*x))/Math.sin(3*x)**2)])
group('le-l',[numeric(x=>(1+2/x)**x,Infinity),numeric(x=>Math.log1p(3*x)/x),numeric(x=>Math.expm1(2*x)/(5*x))])
group('le-e',[numeric(x=>(1+4*x)**(1/x)),numeric(n=>(1-1/n)**(2*n),Infinity),numeric(x=>Math.log1p(2*x)/Math.log1p(5*x)),numeric(x=>Math.expm1(3*x)/Math.log1p(2*x))])
group('le-p',[numeric(x=>(1+2*x)**(1/x)),numeric(x=>Math.log1p(5*x)/(2*x)),numeric(x=>Math.expm1(-2*x)/x),numeric(n=>(1+3/n)**(2*n),Infinity),numeric(x=>Math.log1p(4*x)/Math.expm1(2*x)),numeric(x=>(1-3*x)**(2/x))])
group('le-h',[numeric(x=>(1+3*x)**(1/x)),numeric(x=>Math.log1p(6*x)/(3*x)),numeric(x=>Math.expm1(4*x)/(2*x)),numeric(n=>(1+5/n)**n,Infinity),numeric(x=>Math.log1p(3*x)/Math.log1p(2*x)),numeric(x=>(1-2*x)**(3/x)),numeric(x=>Math.expm1(2*x)/Math.log1p(5*x))])
group('lc-l',[parameter(k=>k-(2+2)),parameter(k=>(k+2)-(2*1+1)),exact('Нет такого k')])
group('lc-e',[parameter(k=>k-(3+3)),parameter(k=>(2*k-1)-(2+3)),numeric(h=>(((3+h)**2+2*(3+h))-(3**2+2*3))/h),parameter(b=>b-2)])
group('lc-p',[parameter(k=>k-2),parameter(k=>2*k-(2+4)),exact('Не непрерывна'),numeric(x=>(x*x-2*x)/x),numeric(x=>Math.sin(4*x)/(Math.sqrt(1+x)-1)),parameter(k=>k-2)])
group('lc-h',[exact('Непрерывна'),parameter(k=>k-8),parameter(k=>(k+1)-(3*1-1)),exact('Нет такого k'),numeric(x=>Math.sin(3*x)/(Math.sqrt(1+x)-1)),parameter(k=>k-2),numeric(x=>Math.expm1(3*x)/Math.sin(2*x))])

function numberFromAnswer(value) {
  if (value==='−∞') return -Infinity
  if (value==='+∞') return Infinity
  const power=String(value).match(/^e([²³⁴⁵⁶⁻]+)$/)
  if(power)return Math.exp(Number([...power[1]].map(char=>({'²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁻':'-'}[char])).join('')))
  if(value===String.raw`\frac1{2\sqrt5}`)return 1/(2*Math.sqrt(5))
  const result=parseMathNumber(value)
  assert.notEqual(result,null,'Unrecognised mathematical answer: '+value)
  return result
}
const close=(actual,expected,label)=>assert.ok(Math.abs(actual-expected)<1e-3*Math.max(1,Math.abs(expected)),`${label}: ${actual} != ${expected}`)
let formulaCount=0,problemCount=0
const ids=new Set()
for(const mini of allWeek5Subtopics){
  assert.equal(mini.lectureExamples.length,3)
  assert.equal(mini.examples.length,4)
  assert.equal(mini.practiceQuestions.length,6)
  assert.equal(mini.homeworkQuestions.length,7)
  const checkFormula=(formula)=>{if(!formula)return;katex.renderToString(formula,{throwOnError:true,strict:'error'});formulaCount++}
  for(const card of [...mini.theory,...mini.rules,...mini.info])checkFormula(card.formula)
  for(const item of [...mini.lectureExamples,...mini.examples,...mini.practiceQuestions,...mini.homeworkQuestions]){
    assert.ok(!ids.has(item.id),'Unique ID: '+item.id);ids.add(item.id);problemCount++
    checkFormula(item.formula);checkFormula(item.answerFormula)
    for(const step of item.steps){assert.ok(step.title&&step.text);checkFormula(step.formula)}
    for(const formula of Object.values(item.optionFormulas||{}))checkFormula(formula)
    assert.ok(item.translationKk,item.id+': translated task')
    assert.ok(item.solution.length>=3,item.id+': explanatory steps')
    assert.ok(isCorrectAnswer(item.answer,item.answer,item.answerKind))
    if(item.options){
      assert.equal(new Set(item.options).size,item.options.length)
      assert.equal(item.options.filter(option=>isCorrectAnswer(option,item.answer,item.answerKind)).length,1,item.id+': exactly one correct choice')
    }
    const audit=audits[item.id];assert.ok(audit,item.id+': independent oracle exists')
    if(Object.hasOwn(audit,'value')){assert.ok(isCorrectAnswer(item.answer,String(audit.value)),item.id);continue}
    if(audit.residual){
      const k=numberFromAnswer(item.answer)
      close(audit.residual(k),0,item.id+': substituted parameter')
      assert.ok(Math.abs(audit.residual(k+1))>0.5,item.id+': parameter condition is meaningful')
      continue
    }
    const at=audit.at
    const h=1e-4*Math.max(1,Math.abs(Number.isFinite(at)?at:1))
    if(audit.dne){
      assert.equal(item.answer,'Не существует')
      assert.ok(Math.abs(audit.fn(at-h)-audit.fn(at+h))>0.5,item.id+': different one-sided limits')
      continue
    }
    const expected=numberFromAnswer(item.answer)
    for(const side of audit.side?[audit.side]:Number.isFinite(at)?[-1,1]:[Math.sign(at)]){
      const samples=[1,2,4].map(scale=>audit.fn(Number.isFinite(at)?at+side*h/scale:side*1e5*scale))
      if(Number.isFinite(expected)){
        // Richardson cancellation removes leading numerical approach error.
        close(2*samples[2]-samples[1],expected,item.id+' side '+side)
      }else{
        assert.ok(samples.every(value=>Math.sign(value)===Math.sign(expected)),item.id+': infinity sign')
        assert.ok(Math.abs(samples[2])>Math.abs(samples[0])*1.9,item.id+': unbounded growth')
      }
    }
  }
}
assert.equal(ids.size,Object.keys(audits).length)
assert.equal(week5ProgressKeys.length,32)
assert.ok(isCorrectAnswer('0.5','1/2'))
assert.ok(!isCorrectAnswer('-0.5','1/2'))
console.log(`Week 5: ${problemCount} problems audited independently; ${formulaCount} LaTeX expressions parsed; finite limits, one-sided limits, infinities, parameters, choices and 32 progress stages passed.`)
