import assert from 'node:assert/strict'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { week5,allWeek5Subtopics,week5ProgressKeys } from '../src/data/week5/index.js'
import { isCorrectAnswer } from '../src/utils/answers.js'

// Render actual routes in memory: no HTTP listener, student session or DB write.
const storage=new Map()
globalThis.localStorage={getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)}
globalThis.window={location:{pathname:'/week-5'}}
const escaped=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')
const katexInterop={name:'test-katex-cjs',enforce:'pre',transform(code,id){
  if(id.replaceAll('\\','/').endsWith('/src/components/MathFormula.jsx'))return code.replace("import { BlockMath, InlineMath } from 'react-katex'","import katexComponents from 'react-katex'; const { BlockMath, InlineMath } = katexComponents")
}}
const server=await createServer({configFile:false,plugins:[katexInterop,react()],server:{middlewareMode:true,watch:null,hmr:false},appType:'custom',logLevel:'error'})
let count=0
try{
  const {default:App}=await server.ssrLoadModule('/src/App.jsx')
  const {default:QuestionCard,prepareQuestions}=await server.ssrLoadModule('/src/components/QuestionCard.jsx')
  const {default:LimitExplorer}=await server.ssrLoadModule('/src/components/LimitExplorer.jsx')
  const render=path=>{
    window.location.pathname=path
    const html=renderToStaticMarkup(React.createElement(App))
    assert.ok(!html.includes('katex-error'),path)
    count++
    return html.split('class="learning-main"')[1]||html
  }
  assert.ok(render('/course').includes('Week 5'))
  const overview=render('/week-5')
  for(const topic of week5.lessons){
    assert.ok(overview.includes(escaped(topic.titleRu)))
    const page=render('/week-5/'+topic.id)
    for(const mini of topic.subtopics)assert.ok(page.includes(escaped(mini.titleRu)))
    assert.ok(page.includes('Домашний тест')&&!page.includes('Домашних заданий здесь нет'))
  }
  for(const mini of allWeek5Subtopics){
    for(const stage of ['lecture','examples','practice','homework','result']){
      const html=render('/week-5/'+mini.id+'/'+stage)
      assert.ok(html.includes(escaped(mini.titleRu)),mini.id+': selected subtopic')
      if(stage==='lecture')assert.ok(html.includes(escaped(mini.lectureExamples[0].prompt)))
      if(stage==='examples')assert.ok(html.indexOf('Решения')<html.indexOf('class="worked-example"'),'Task list before worked solutions')
      if(stage==='practice'){
        assert.ok(html.includes('Показать решение')&&html.includes('Проверить ответ'),'Practice: solution available before answer')
        assert.ok(!html.includes('Правильный ответ:'),'No unsolicited answer feedback')
      }
      if(stage==='homework'){
        assert.ok(html.includes('0 / 7'))
        assert.ok(!html.includes('Показать решение'),'Homework: attempt required before solution')
      }
      if(stage==='result')assert.ok(html.includes('Сначала завершите домашнюю работу'))
    }
    const attempts=mini.homeworkQuestions.map(q=>({questionId:q.id,answer:q.answer,correct:isCorrectAnswer(q.answer,q.answer,q.answerKind),skill:q.skill}))
    assert.ok(attempts.every(a=>a.correct))
    storage.set('csca-week5-progress-v1',JSON.stringify({completed:{[mini.id+':homework']:true},scores:{[mini.id]:{score:7,total:7,attempts,wrongSkills:[],wrongQuestionIds:[]}}}))
    const result=render('/week-5/'+mini.id+'/result')
    assert.ok(result.includes('100%')&&result.includes('Все ответы и решения')&&result.includes('Попробовать снова'))
    storage.clear()
    const before=JSON.stringify(mini.homeworkQuestions)
    const retried=prepareQuestions(mini.homeworkQuestions,true)
    assert.deepEqual(retried.map(q=>q.id).sort(),mini.homeworkQuestions.map(q=>q.id).sort())
    assert.equal(JSON.stringify(mini.homeworkQuestions),before,'Retry leaves source data intact')
    for(const q of retried)if(q.options)assert.equal(q.options.filter(o=>isCorrectAnswer(o,q.answer,q.answerKind)).length,1)
  }
  storage.set('csca-week5-progress-v1',JSON.stringify({completed:Object.fromEntries(week5ProgressKeys.map(key=>[key,true])),scores:{}}))
  assert.ok(render('/week-5').includes('100%'),'Restored Week 5 progress')
  assert.ok(render('/week-4').includes('0%'),'Separate Week 4 progress')
  storage.clear()
  for(const path of ['/week-1','/week-2','/week-3','/week-4'])assert.ok(render(path).length>1000)
  const question=allWeek5Subtopics[0].practiceQuestions[0]
  const props={question,onChange:()=>{},onCheck:()=>{},onToggleSolution:()=>{}}
  const defaultClosed=renderToStaticMarkup(React.createElement(QuestionCard,props))
  assert.ok(!defaultClosed.includes('Показать решение'),'Existing weeks: no change to solution timing')
  const earlyOpen=renderToStaticMarkup(React.createElement(QuestionCard,{...props,allowSolutionBeforeAnswer:true,solutionOpen:true}))
  assert.ok(earlyOpen.includes('Скрыть решение')&&earlyOpen.includes('aria-hidden="false"')&&earlyOpen.includes('Проверить ответ'))
  for(const correct of [true,false]){
    const checked=renderToStaticMarkup(React.createElement(QuestionCard,{...props,checked:true,correct,solutionOpen:true}))
    assert.ok(checked.includes(correct?'Верно!':'Пока неверно'))
    assert.ok(checked.includes('Скрыть решение'),'Solutions after either outcome')
  }
  const visual=renderToStaticMarkup(React.createElement(LimitExplorer))
  assert.ok(visual.includes('viewBox="0 0 500 265"')&&visual.includes('Назначить f(2) = 7')&&visual.includes('3,9')&&visual.includes('4,1'))
  console.log(`Week 5: ${count} route/state renders passed; homework results, retry, progress isolation, early practice solutions, feedback, existing weeks and responsive explorer markup checked.`)
}finally{await server.close();delete globalThis.localStorage;delete globalThis.window}
