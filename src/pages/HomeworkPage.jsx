import { useMemo, useState } from 'react'
import QuestionCard, { isCorrectAnswer, prepareQuestions } from '../components/QuestionCard'
import ProgressBar from '../components/ProgressBar'
import { ArrowLeft, ArrowRight } from '../components/Icons'
import { PageHeading } from '../components/PageElements'
import SubtopicHeader from '../components/SubtopicHeader'
import { getNextSubtopic } from '../data/week1'

export default function HomeworkPage({ topic, navigate, progress, onFinish, onSkip, weekId = 'week-1', stageConfig, stagePaths }) {
  const basePath = '/' + weekId + '/' + topic.id
  const questions = useMemo(() => prepareQuestions(topic.homeworkQuestions, true), [topic.id])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [checked, setChecked] = useState({})
  const [solutions, setSolutions] = useState({})
  const current = questions[index]
  const value = answers[current.id]
  const isChecked = Boolean(checked[current.id])
  const isCorrect = isCorrectAnswer(value, current.answer, current.answerKind)
  const answeredCount = Object.keys(checked).length
  const nextTopic = getNextSubtopic(topic.id)

  const skip = () => {
    onSkip(topic.id, 'homework')
    navigate(nextTopic ? '/week-1/' + nextTopic.id + '/theory' : '/week-1/final-test')
  }

  const viewResult = () => {
    if (answeredCount !== questions.length) return
    const attempts = questions.map((item) => ({
      questionId: item.id,
      answer: answers[item.id],
      correct: isCorrectAnswer(answers[item.id], item.answer, item.answerKind),
      skill: item.skill,
    }))
    const score = attempts.filter((item) => item.correct).length
    onFinish(topic.id, {
      score,
      total: questions.length,
      attempts,
      wrongSkills: [...new Set(attempts.filter((item) => !item.correct).map((item) => item.skill))],
      wrongQuestionIds: attempts.filter((item) => !item.correct).map((item) => item.questionId),
      completedAt: new Date().toISOString(),
    })
    navigate(basePath + '/result')
  }

  return (
    <div className="content-page lesson-content-page homework-page">
      <SubtopicHeader topic={topic} stage="homework" navigate={navigate} progress={progress} onSkip={onSkip ? skip : undefined} weekId={weekId} stageConfig={stageConfig} stagePaths={stagePaths} />
      <div className="lesson-container narrow-container">
        <PageHeading
          eyebrow={(weekId==='week-1'?'Урок '+topic.lesson.number:weekId.replace('week-','Week ')) + ' · Подтема ' + topic.number}
          title="Домашняя работа"
          subtitle="Здесь задания ближе к экзаменационному формату. Ответьте самостоятельно, затем при необходимости разберите решение."
          meta={topic.titleRu}
        />

        <button className="stage-back-link" onClick={() => navigate(basePath + '/practice')}>
          <ArrowLeft size={16} /> Назад к практике
        </button>

        <div className="homework-progress">
          <div>
            <span>{weekId==='week-1'?'Homework Progress':'Прогресс домашней работы'}</span>
            <strong>{answeredCount} / {questions.length}</strong>
          </div>
          <ProgressBar value={(answeredCount / questions.length) * 100} />
        </div>

        <div className="question-count">{weekId==='week-1'?'Question '+(index+1)+' of '+questions.length:'Вопрос '+(index+1)+' / '+questions.length}</div>
        <QuestionCard
          serious
          question={current}
          value={value}
          onChange={(nextValue) => setAnswers({ ...answers, [current.id]: nextValue })}
          checked={isChecked}
          correct={isCorrect}
          onCheck={() => setChecked({ ...checked, [current.id]: true })}
          solutionOpen={Boolean(solutions[current.id])}
          onToggleSolution={() => setSolutions({ ...solutions, [current.id]: !solutions[current.id] })}
        />

        {isChecked && (
          <div className="question-next">
            {index < questions.length - 1 ? (
              <button className="primary-button" onClick={() => {
                setIndex(index + 1)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}>
                Следующий вопрос <ArrowRight size={18} />
              </button>
            ) : (
              <button className="primary-button" onClick={viewResult}>
                Посмотреть результат <ArrowRight size={18} />
              </button>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
