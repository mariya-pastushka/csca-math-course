import assert from 'node:assert/strict'
import { createServer } from 'vite'
import react from '@vitejs/plugin-react'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { week4,allWeek4Subtopics,week4ProgressKeys } from '../src/data/week4/index.js'
import { allWeek3Subtopics } from '../src/data/week3/index.js'
import { isCorrectAnswer } from '../src/utils/answers.js'

// In-memory component rendering only: no listening HTTP server, no auth
// requests, no Neon writes and no changes to the application's access checks.
const storage=new Map()
globalThis.localStorage={getItem:(key)=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)}
globalThis.window={location:{pathname:'/week-4'}}
const escaped=(text)=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')
// react-katex exposes CJS named exports to the browser bundler. The SSR test
// runner needs a default-import adapter; production source stays unchanged.
const katexInterop={name:'test-katex-cjs',enforce:'pre',transform(code,id){
  if(id.replaceAll('\\','/').endsWith('/src/components/MathFormula.jsx'))return code.replace("import { BlockMath, InlineMath } from 'react-katex'","import katexComponents from 'react-katex'; const { BlockMath, InlineMath } = katexComponents")
}}
const server=await createServer({configFile:false,plugins:[katexInterop,react()],server:{middlewareMode:true,watch:null},appType:'custom',logLevel:'error'})
let pages=0
try{
  const {default:App}=await server.ssrLoadModule('/src/App.jsx')
  const {default:QuestionCard,prepareQuestions}=await server.ssrLoadModule('/src/components/QuestionCard.jsx')
  const {QuadraticGraph,SignChart}=await server.ssrLoadModule('/src/components/MathVisual.jsx')
  const render=(path)=>{
    window.location.pathname=path
    const html=renderToStaticMarkup(React.createElement(App))
    assert.ok(!html.includes('katex-error'),path+': no math errors')
    pages++
    return html.split('class="learning-main"')[1]||html
  }
  const dashboard=render('/week-4')
  for(const topic of week4.lessons){
    assert.ok(dashboard.includes(escaped(topic.titleRu)))
    const topicPage=render('/week-4/'+topic.id)
    assert.ok(topicPage.includes('Домашняя работа')&&!topicPage.includes('Домашних заданий здесь нет'))
    for(const mini of topic.subtopics)assert.ok(topicPage.includes(escaped(mini.titleRu)))
  }
  for(const mini of allWeek4Subtopics){
    const original=JSON.stringify(mini.homeworkQuestions)
    const retry=prepareQuestions(mini.homeworkQuestions,true)
    assert.deepEqual(retry.map((question)=>question.id).sort(),mini.homeworkQuestions.map((question)=>question.id).sort())
    assert.equal(JSON.stringify(mini.homeworkQuestions),original,'Retry does not mutate course data')
    for(const question of retry)if(question.options)assert.ok(question.options.some((option)=>isCorrectAnswer(option,question.answer,question.answerKind)),question.id+': shuffle preserves correct choice, including equivalent minus/fraction notation')
    for(const stage of ['lecture','examples','practice','homework','result']){
      const html=render('/week-4/'+mini.id+'/'+stage)
      assert.ok(html.includes(escaped(mini.titleRu)),mini.id+': correct selected subtopic')
      if(stage==='lecture')assert.ok(html.includes(escaped(mini.lectureExamples[0].prompt)))
      if(stage==='examples'){
        assert.ok(html.includes(escaped(mini.examples[0].prompt)))
        assert.ok(html.indexOf('Решения')<html.indexOf('class="worked-example"'),mini.id+': solutions follow task list')
      }
      if(stage==='practice'){
        assert.ok(html.includes(escaped(mini.practiceQuestions[0].question)))
        assert.ok(html.includes('Проверить ответ'))
        assert.ok(!html.includes('Правильный ответ:')&&!html.includes('Показать решение'),mini.id+': attempt before solution')
      }
      if(stage==='homework'){
        assert.ok(html.includes('Прогресс домашней работы'))
        assert.ok(mini.homeworkQuestions.some((question)=>html.includes(escaped(question.question))))
        assert.ok(html.includes('Проверить ответ')&&!html.includes('Правильный ответ:'))
      }
      if(stage==='result')assert.ok(html.includes('Сначала завершите домашнюю работу'))
    }
    const attempts=mini.homeworkQuestions.map((item)=>({questionId:item.id,answer:item.answer,correct:isCorrectAnswer(item.answer,item.answer,item.answerKind),skill:item.skill}))
    assert.equal(attempts.filter((attempt)=>attempt.correct).length,7)
    storage.set('csca-week4-progress-v1',JSON.stringify({completed:{[mini.id+':homework']:true},scores:{[mini.id]:{score:7,total:7,attempts,wrongSkills:[],wrongQuestionIds:[]}}}))
    const result=render('/week-4/'+mini.id+'/result')
    assert.ok(result.includes('Домашняя работа завершена')&&result.includes('100%'))
    assert.ok(result.includes('Все ответы и решения')&&result.includes('Попробовать снова'))
    assert.ok(!result.includes('class="mistake-list"'),mini.id+': review hidden until requested')
    storage.delete('csca-week4-progress-v1')
  }
  const completed=Object.fromEntries(week4ProgressKeys.map((key)=>[key,true]))
  storage.set('csca-week4-progress-v1',JSON.stringify({completed,scores:{}}))
  assert.ok(render('/week-4').includes('100%'),'36 saved stages produce full week progress')
  storage.clear()
  for(const path of ['/week-1','/week-2','/week-3',...allWeek3Subtopics.map((mini)=>'/week-3/'+mini.id+'/lecture')])assert.ok(render(path).length>1000,path+': regression render')
  const question=allWeek4Subtopics[1].practiceQuestions[1]
  const closed=renderToStaticMarkup(React.createElement(QuestionCard,{question,value:'3;1/2',checked:false,onChange:()=>{},onCheck:()=>{}}))
  assert.ok(closed.includes('type="text"')&&closed.includes('inputMode="text"'))
  const open=renderToStaticMarkup(React.createElement(QuestionCard,{question,value:'3;1/2',checked:true,correct:true,solutionOpen:true,onToggleSolution:()=>{}}))
  assert.ok(open.includes('Верно!')&&open.includes('aria-hidden="false"')&&open.includes('Скрыть решение'))
  const graphHtml=renderToStaticMarkup(React.createElement(QuadraticGraph,{a:1,b:-4,c:1,domain:[-2,6],showFeatures:true}))
  assert.ok(graphHtml.includes('viewBox="0 0 530 280"')&&graphHtml.includes('clipPath')&&graphHtml.includes('Вершина:'))
  const graphHidden=renderToStaticMarkup(React.createElement(QuadraticGraph,{a:1,b:-4,c:1,domain:[-2,6],showFeatures:false}))
  assert.ok(graphHidden.includes('Показать вершину и нули')&&!graphHidden.includes('Вершина:'))
  assert.ok(renderToStaticMarkup(React.createElement(SignChart,{a:1,b:-4,c:4})).includes('0 — проверяем строгость отдельно'))
  console.log(`Week 4 rendering: ${pages} pages passed, including all lesson stages, saved 7/7 homework results, progress restoration, existing weeks, hidden/open solution states and responsive SVG markup. No HTTP server or database was used.`)
}finally{
  await server.close()
  delete globalThis.localStorage
  delete globalThis.window
}
