import { useEffect, useMemo, useState } from 'react'
import { allSubtopics, findSubtopic } from './data/week1'
import LearningLayout from './components/LearningLayout'
import WelcomePage from './pages/WelcomePage'
import CoursePage from './pages/CoursePage'
import WeekOverviewPage from './pages/WeekOverviewPage'
import TheoryPage from './pages/TheoryPage'
import WorkedExamplesPage from './pages/WorkedExamplesPage'
import PracticePage from './pages/PracticePage'
import HomeworkPage from './pages/HomeworkPage'
import HomeworkResultPage from './pages/HomeworkResultPage'
import FinalTestPage from './pages/FinalTestPage'
import FinalResultPage from './pages/FinalResultPage'
import WhiteboardPage from './pages/WhiteboardPage'
import { week2, findWeek2Subtopic, getTopicProgressKeys } from './data/week2'
import { Week2OverviewPage, Week2TopicPage, Week2LecturePage, Week2ExamplesPage, Week2VocabularyPage, getTopicStagePaths } from './pages/Week2Pages'
import MiniTestPage from './pages/MiniTestPage'
import { requireSiteSession } from './security/course-session'
import { week3, allWeek3Subtopics, findWeek3Subtopic, week3ProgressKeys, getWeek3StagePaths } from './data/week3'
import SubtopicHeader from './components/SubtopicHeader'
import { week4,allWeek4Subtopics,findWeek4Subtopic,week4ProgressKeys,getWeek4StagePaths } from './data/week4'
import { week5,allWeek5Subtopics,findWeek5Subtopic,week5ProgressKeys,getWeek5StagePaths } from './data/week5'

const STORAGE_KEY = 'csca-week1-progress-v1'
const emptyProgress = { completed: {}, skipped: {}, scores: {}, finalResult: null, finalSkipped: false }

const loadProgress = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return {
      completed: saved?.completed || {},
      skipped: saved?.skipped || {},
      scores: saved?.scores || {},
      finalResult: saved?.finalResult || null,
      finalSkipped: Boolean(saved?.finalSkipped),
    }
  } catch {
    return emptyProgress
  }
}

const loadWeek2Progress = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('csca-week2-progress-v1'))
    return { completed: saved?.completed || {}, scores: {}, skipped: {}, miniTestResult: saved?.miniTestResult || null, testResults: saved?.testResults || {} }
  } catch {
    return { completed: {}, scores: {}, skipped: {}, miniTestResult: null, testResults: {} }
  }
}

const loadWeek3Progress = () => {
  try {
    const saved = JSON.parse(localStorage.getItem('csca-week3-progress-v1'))
    return { completed: saved?.completed || {}, skipped: {}, scores: saved?.scores || {}, testResults: saved?.testResults || {} }
  } catch {
    return { completed: {}, skipped: {}, scores: {}, testResults: {} }
  }
}

const loadHomeworkWeekProgress = (weekId = 'week-4') => {
  try {
    const saved=JSON.parse(localStorage.getItem('csca-'+weekId.replace('week-','week')+'-progress-v1'))
    return {completed:saved?.completed||{},skipped:{},scores:saved?.scores||{}}
  } catch {return {completed:{},skipped:{},scores:{}}}
}

export default function App() {
  const [path, setPath] = useState(window.location.pathname)
  const [progress, setProgress] = useState(loadProgress)
  const [week2Progress, setWeek2Progress] = useState(loadWeek2Progress)
  const [week3Progress, setWeek3Progress] = useState(loadWeek3Progress)
  const [week4Progress,setWeek4Progress] = useState(loadHomeworkWeekProgress)
  const [week5Progress,setWeek5Progress] = useState(()=>loadHomeworkWeekProgress('week-5'))

  useEffect(() => {
    const onPopState = async () => { if (await requireSiteSession()) setPath(window.location.pathname) }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  }, [progress])

  useEffect(() => {
    localStorage.setItem('csca-week2-progress-v1', JSON.stringify(week2Progress))
  }, [week2Progress])

  useEffect(() => {
    localStorage.setItem('csca-week3-progress-v1', JSON.stringify(week3Progress))
  }, [week3Progress])

  useEffect(()=>{localStorage.setItem('csca-week4-progress-v1',JSON.stringify(week4Progress))},[week4Progress])
  useEffect(()=>{localStorage.setItem('csca-week5-progress-v1',JSON.stringify(week5Progress))},[week5Progress])

  const navigate = async (nextPath) => {
    if (!await requireSiteSession()) return
    if (window.location.pathname !== nextPath) window.history.pushState({}, '', nextPath)
    setPath(nextPath)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const markComplete = (topicId, stage) => {
    const key = topicId + ':' + stage
    setProgress((current) => ({
      ...current,
      completed: { ...current.completed, [key]: true },
      skipped: { ...current.skipped, [key]: false },
    }))
  }

  const skipStage = (topicId, stage) => {
    const key = topicId + ':' + stage
    setProgress((current) => ({
      ...current,
      completed: { ...current.completed, [key]: true },
      skipped: { ...current.skipped, [key]: true },
    }))
  }

  const saveHomework = (topicId, result) => {
    const key = topicId + ':homework'
    setProgress((current) => ({
      ...current,
      completed: { ...current.completed, [key]: true },
      skipped: { ...current.skipped, [key]: false },
      scores: { ...current.scores, [topicId]: result },
    }))
  }

  const saveFinal = (result) => {
    setProgress((current) => ({ ...current, finalResult: result, finalSkipped: false }))
  }

  const skipFinal = () => {
    setProgress((current) => ({ ...current, finalSkipped: true }))
  }

  const progressPercent = useMemo(() => {
    const completedStages = Object.values(progress.completed).filter(Boolean).length
    const finalPoint = progress.finalResult || progress.finalSkipped ? 1 : 0
    return Math.round(((completedStages + finalPoint) / (allSubtopics.length * 4 + 1)) * 100)
  }, [progress])

  if (path === '/') return <WelcomePage navigate={navigate} />
  if (path === '/course') return <CoursePage navigate={navigate} />
  if (path === '/week-1/whiteboard') return <WhiteboardPage navigate={navigate} />
  if (path === '/week-1/final-test') return <FinalTestPage navigate={navigate} onFinish={saveFinal} onSkip={skipFinal} />
  if (path === '/week-1/final-result') return <FinalResultPage navigate={navigate} result={progress.finalResult} />

  const homeworkWeek = [week4,week5].find((week)=>path==='/'+week.id||path.startsWith('/'+week.id+'/'))
  if(homeworkWeek){
    const isWeek5=homeworkWeek.number===5
    const activeProgress=isWeek5?week5Progress:week4Progress
    const setActiveProgress=isWeek5?setWeek5Progress:setWeek4Progress
    const subtopics=isWeek5?allWeek5Subtopics:allWeek4Subtopics
    const findMini=isWeek5?findWeek5Subtopic:findWeek4Subtopic
    const progressKeys=isWeek5?week5ProgressKeys:week4ProgressKeys
    const stagePaths=isWeek5?getWeek5StagePaths:getWeek4StagePaths
    const root='/'+homeworkWeek.id
    const complete=(id,stage)=>setActiveProgress((current)=>({...current,completed:{...current.completed,[id+':'+stage]:true}}))
    const match=path.match(/^\/week-[45]\/([^/]+)\/(lecture|examples|practice|homework|result)$/)
    const mini=match?findMini(match[1]):null
    const stage=match?.[2]
    const selectedTopic=homeworkWeek.lessons.find((item)=>path===root+'/'+item.id)
    const percent=Math.round(progressKeys.filter((key)=>activeProgress.completed[key]).length/progressKeys.length*100)
    let content
    if(selectedTopic){
      content=<Week2TopicPage item={selectedTopic} courseWeek={homeworkWeek} navigate={navigate} progress={activeProgress}/>
    }else if(mini){
      const paths=stagePaths(mini)
      const nextMini=subtopics[subtopics.findIndex((item)=>item.id===mini.id)+1]
      if(stage==='lecture')content=<Week2LecturePage key={mini.id} mini={mini} courseWeek={homeworkWeek} navigate={navigate} progress={activeProgress} onComplete={complete}/>
      else if(stage==='examples')content=<Week2ExamplesPage key={mini.id} topic={mini} courseWeek={homeworkWeek} navigate={navigate} progress={activeProgress} onComplete={complete}/>
      else if(stage==='practice')content=<PracticePage key={mini.id+'-practice'} topic={mini} weekId={homeworkWeek.id} stageConfig={homeworkWeek.stages} stagePaths={paths} navigate={navigate} progress={activeProgress} onComplete={complete} nextDestination={paths.homework} nextLabel="Перейти к домашней работе" allowRetry allowSolutionBeforeAnswer={isWeek5}/>
      else if(stage==='homework')content=<HomeworkPage key={mini.id+'-homework'} topic={mini} weekId={homeworkWeek.id} stageConfig={[...homeworkWeek.stages,['result','Результат']]} stagePaths={paths} navigate={navigate} progress={activeProgress} onFinish={(id,result)=>setActiveProgress((current)=>({...current,completed:{...current.completed,[id+':homework']:true},scores:{...current.scores,[id]:result}}))}/>
      else content=<HomeworkResultPage key={mini.id+'-result'} topic={mini} weekId={homeworkWeek.id} stageConfig={[...homeworkWeek.stages,['result','Результат']]} stagePaths={paths} navigate={navigate} progress={activeProgress} nextDestination={nextMini?root+'/'+nextMini.id+'/lecture':root} nextLabel={nextMini?'Следующая подтема · '+nextMini.number:'Завершить Week '+homeworkWeek.number} reviewAll/>
    }else content=<Week2OverviewPage courseWeek={homeworkWeek} navigate={navigate} progress={activeProgress} progressPercent={percent}/>
    return <LearningLayout navigate={navigate} currentPath={path} progress={activeProgress} progressPercent={percent} week={homeworkWeek}>{content}</LearningLayout>
  }

  if (path === '/week-3' || path.startsWith('/week-3/')) {
    const completeWeek3 = (id, stage) => setWeek3Progress((current) => ({ ...current, completed: { ...current.completed, [id + ':' + stage]: true } }))
    const match = path.match(/^\/week-3\/([^/]+)\/(lecture|examples|practice|mini-test)$/)
    const mini = match ? findWeek3Subtopic(match[1]) : null
    const stage = match?.[2]
    const selectedTopic = week3.lessons.find((item) => path === '/week-3/' + item.id)
    const percent = Math.round(week3ProgressKeys.filter((key) => week3Progress.completed[key]).length / week3ProgressKeys.length * 100)
    let content
    if (selectedTopic) {
      content = <Week2TopicPage item={selectedTopic} courseWeek={week3} navigate={navigate} progress={week3Progress} />
    } else if (mini) {
      const stagePaths = getWeek3StagePaths(mini)
      const nextMini = allWeek3Subtopics[allWeek3Subtopics.findIndex((item) => item.id === mini.id) + 1]
      if (stage === 'lecture') {
        content = <Week2LecturePage key={mini.id} mini={mini} courseWeek={week3} navigate={navigate} progress={week3Progress} onComplete={completeWeek3} />
      } else if (stage === 'examples') {
        content = <Week2ExamplesPage topic={mini} courseWeek={week3} navigate={navigate} progress={week3Progress} onComplete={completeWeek3} />
      } else if (stage === 'practice') {
        content = <PracticePage key={mini.id + '-practice'} topic={mini} navigate={navigate} progress={week3Progress} onComplete={completeWeek3} weekId="week-3" stageConfig={week3.stages} stagePaths={stagePaths} nextDestination={stagePaths['mini-test']} nextLabel="Перейти к Mini Test" allowRetry />
      } else {
        content = <MiniTestPage key={mini.id + '-test'} title={'Mini Test · ' + mini.titleRu} questions={mini.miniTestQuestions} weekNumber={3} subtopicNumber={mini.number} navigate={navigate} backPath={'/week-3/' + mini.lessonId} lecturePath={stagePaths.lecture} savedResult={week3Progress.testResults[mini.id]} resultMessages={mini.resultMessages} reviewAll nextPath={nextMini ? '/week-3/' + nextMini.id + '/lecture' : '/week-3'} nextLabel={nextMini ? 'Следующая подтема · ' + nextMini.number : 'Завершить Week 3'} stageHeader={<SubtopicHeader topic={mini} stage="mini-test" navigate={navigate} progress={week3Progress} weekId="week-3" stageConfig={week3.stages} stagePaths={stagePaths} />} onFinish={(result) => setWeek3Progress((current) => ({ ...current, completed: { ...current.completed, [mini.id + ':mini-test']: true }, scores: { ...current.scores, [mini.id]: result }, testResults: { ...current.testResults, [mini.id]: result } }))} />
      }
    } else {
      content = <Week2OverviewPage courseWeek={week3} navigate={navigate} progress={week3Progress} progressPercent={percent} />
    }
    return <LearningLayout navigate={navigate} currentPath={path} progress={week3Progress} progressPercent={percent} week={week3}>{content}</LearningLayout>
  }

  if (path === '/week-2' || path.startsWith('/week-2/')) {
    const completeWeek2 = (id, stage) => setWeek2Progress((current) => ({ ...current, completed: { ...current.completed, [id + ':' + stage]: true } }))
    const topicMatch = path.match(/^\/week-2\/(topic-[123])$/)
    const stageMatch = path.match(/^\/week-2\/(topic-[123])\/(examples|practice|vocabulary|mini-test)$/)
    const miniMatch = path.match(/^\/week-2\/([^/]+)\/lecture$/)
    const mini = miniMatch ? findWeek2Subtopic(miniMatch[1]) : null
    const activeTopic = week2.lessons.find((item) => item.id === (mini?.lessonId || stageMatch?.[1] || topicMatch?.[1]))
    const progressKeys = activeTopic?.available ? getTopicProgressKeys(activeTopic) : week2.lessons.filter((item) => item.available).flatMap(getTopicProgressKeys)
    const week2Percent = Math.round(progressKeys.filter((key) => week2Progress.completed[key]).length / progressKeys.length * 100)
    const stagePaths = activeTopic?.available ? getTopicStagePaths(activeTopic) : null
    const displayWeek = { ...week2, progressLabel: activeTopic?.available ? 'Прогресс Topic ' + activeTopic.number : 'Прогресс Week 2', activeTopicId: activeTopic?.available ? activeTopic.id : 'topic-1' }
    let week2Content
    if (topicMatch) {
      week2Content = <Week2TopicPage item={week2.lessons.find((item) => item.id === topicMatch[1])} navigate={navigate} progress={week2Progress} />
    } else if (mini) {
      week2Content = <Week2LecturePage key={mini.id} mini={mini} navigate={navigate} progress={week2Progress} onComplete={completeWeek2} />
    } else if (activeTopic?.available && stageMatch?.[2] === 'examples') {
      week2Content = <Week2ExamplesPage topic={activeTopic} navigate={navigate} progress={week2Progress} onComplete={completeWeek2} />
    } else if (activeTopic?.available && stageMatch?.[2] === 'practice') {
      week2Content = <PracticePage key={activeTopic.id + '-practice'} topic={{ ...activeTopic, lesson: { number: activeTopic.number } }} navigate={navigate} progress={week2Progress} onComplete={completeWeek2} weekId="week-2" stageConfig={week2.stages} stagePaths={stagePaths} nextDestination={'/week-2/' + activeTopic.id + '/vocabulary'} nextLabel="Повторить термины перед Mini Test" />
    } else if (activeTopic?.available && stageMatch?.[2] === 'vocabulary') {
      week2Content = <Week2VocabularyPage topic={activeTopic} navigate={navigate} onComplete={completeWeek2} />
    } else if (activeTopic?.available && stageMatch?.[2] === 'mini-test') {
      week2Content = <MiniTestPage key={activeTopic.id + '-test'} title={'Topic ' + activeTopic.number + ' · Mini Test'} topicNumber={activeTopic.number} resultMessages={activeTopic.resultMessages} resultBands={activeTopic.resultBands} questions={activeTopic.miniTestQuestions} navigate={navigate} backPath={'/week-2/' + activeTopic.id} lecturePath={stagePaths.lecture} savedResult={week2Progress.testResults[activeTopic.id] || (activeTopic.number === 1 ? week2Progress.miniTestResult : null)} onFinish={(result) => setWeek2Progress((current) => ({ ...current, completed: { ...current.completed, [activeTopic.id + ':mini-test']: true }, testResults: { ...current.testResults, [activeTopic.id]: result }, ...(activeTopic.number === 1 ? { miniTestResult: result } : {}) }))} />
    } else {
      week2Content = <Week2OverviewPage navigate={navigate} progress={week2Progress} progressPercent={week2Percent} />
    }
    return <LearningLayout navigate={navigate} currentPath={path} progress={week2Progress} progressPercent={week2Percent} week={displayWeek}>{week2Content}</LearningLayout>
  }

  let content
  if (path === '/week-1') {
    content = <WeekOverviewPage navigate={navigate} progress={progress} progressPercent={progressPercent} />
  } else {
    const match = path.match(/^\/week-1\/([^/]+)\/(theory|examples|practice|homework|result)$/)
    const topic = match ? findSubtopic(match[1]) : null
    const stage = match?.[2]

    if (!topic) {
      content = <WeekOverviewPage navigate={navigate} progress={progress} progressPercent={progressPercent} />
    } else if (stage === 'theory') {
      content = <TheoryPage key={topic.id} topic={topic} navigate={navigate} progress={progress} onComplete={markComplete} onSkip={skipStage} />
    } else if (stage === 'examples') {
      content = <WorkedExamplesPage key={topic.id} topic={topic} navigate={navigate} progress={progress} onComplete={markComplete} onSkip={skipStage} />
    } else if (stage === 'practice') {
      content = <PracticePage key={topic.id} topic={topic} navigate={navigate} progress={progress} onComplete={markComplete} onSkip={skipStage} />
    } else if (stage === 'homework') {
      content = <HomeworkPage key={topic.id} topic={topic} navigate={navigate} progress={progress} onFinish={saveHomework} onSkip={skipStage} />
    } else {
      content = <HomeworkResultPage key={topic.id} topic={topic} navigate={navigate} progress={progress} />
    }
  }

  return (
    <LearningLayout navigate={navigate} currentPath={path} progress={progress} progressPercent={progressPercent}>
      {content}
    </LearningLayout>
  )
}
