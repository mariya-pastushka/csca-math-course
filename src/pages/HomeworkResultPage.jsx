import { useState } from 'react'
import { getNextSubtopic } from '../data/week1'
import { Check, Close, Rotate, ArrowRight } from '../components/Icons'
import { SolutionSteps } from '../components/LearningCards'
import MathFormula from '../components/MathFormula'
import SubtopicHeader from '../components/SubtopicHeader'
import TaskPrompt from '../components/TaskPrompt'

const feedbackFor = (percentage) => {
  if (percentage >= 90) return { title: 'Excellent', text: 'Отличная работа! Вы уверенно владеете этой подтемой.' }
  if (percentage >= 70) return { title: 'Good job', text: 'Хороший результат. Разберите ошибки — и навык станет ещё устойчивее.' }
  if (percentage >= 50) return { title: 'Review the topic', text: 'Основа уже есть, но стоит повторить отмеченные правила.' }
  return { title: 'Let’s study this topic again', text: 'Вернитесь к теории и примерам. После повторения тест станет заметно легче.' }
}

export default function HomeworkResultPage({ topic, navigate, progress, weekId = 'week-1', stageConfig, stagePaths, nextDestination, nextLabel, reviewAll = false }) {
  const basePath = '/' + weekId + '/' + topic.id
  const [reviewOpen, setReviewOpen] = useState(false)
  const result = progress.scores[topic.id]

  if (!result) {
    return (
      <div className="content-page result-page">
        <SubtopicHeader topic={topic} stage="result" navigate={navigate} progress={progress} weekId={weekId} stageConfig={stageConfig} stagePaths={stagePaths} />
        <div className="lesson-container narrow-container empty-result">
          <span>Результат ещё не создан</span>
          <h1>Сначала завершите домашнюю работу.</h1>
          <button className="primary-button" onClick={() => navigate(basePath + '/homework')}>
            Перейти к тесту <ArrowRight />
          </button>
        </div>
      </div>
    )
  }

  const percentage = Math.round((result.score / result.total) * 100)
  const feedback = feedbackFor(percentage)
  const nextTopic = getNextSubtopic(topic.id)
  const wrongQuestions = topic.homeworkQuestions.filter((item) => result.wrongQuestionIds.includes(item.id))
  const reviewQuestions = reviewAll ? topic.homeworkQuestions : wrongQuestions
  const feedbackTitle = weekId==='week-1' ? feedback.title : percentage>=90?'Отлично!':percentage>=70?'Хороший результат':percentage>=50?'Повторите отмеченные навыки':'Стоит ещё раз пройти лекцию'

  return (
    <div className="content-page result-page">
      <SubtopicHeader topic={topic} stage="result" navigate={navigate} progress={progress} weekId={weekId} stageConfig={stageConfig} stagePaths={stagePaths} />
      <div className="lesson-container result-container">
        <section className="result-hero">
          <span className="result-kicker">{weekId==='week-1'?'Homework Complete':'Домашняя работа завершена'}</span>
          <div className="score-ring" style={{ '--score': percentage + '%' }}>
            <div>
              <strong>{result.score}<small>/{result.total}</small></strong>
              <span>{percentage}%</span>
            </div>
          </div>
          <h1>{feedbackTitle}</h1>
          <p>{feedback.text}</p>
        </section>

        <div className="result-stats">
          <div><Check /><span>Верно<strong>{result.score}</strong></span></div>
          <div><Close /><span>Неверно<strong>{result.total - result.score}</strong></span></div>
          <div><span className="percent-icon">%</span><span>Результат<strong>{percentage}%</strong></span></div>
        </div>

        <section className="review-topics">
          <span>{weekId==='week-1'?'Topics to review':'Навыки для повторения'}</span>
          <h2>{result.wrongSkills.length ? 'Что стоит повторить' : 'Тем для повторения нет'}</h2>
          {result.wrongSkills.length ? (
            <ul>{result.wrongSkills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
          ) : (
            <p>Все задания решены правильно. Можно переходить к следующей подтеме.</p>
          )}
        </section>

        {reviewQuestions.length > 0 && (
          <section className="mistakes-review">
            <button className="secondary-button" onClick={() => setReviewOpen(!reviewOpen)}>
              {reviewOpen ? reviewAll?'Скрыть разбор':'Скрыть ошибки' : reviewAll ? 'Все ответы и решения' : 'Разобрать ошибки'}
            </button>
            {reviewOpen && (
              <div className="mistake-list">
                {reviewQuestions.map((question, index) => (
                  <article key={question.id}>
                    <span>{reviewAll?'Задание':'Ошибка'} {index + 1} · {question.skill}</span>
                    {reviewAll?<TaskPrompt as="h3" text={question.question} translationKk={question.translationKk}/>:<h3>{question.question}</h3>}
                    {question.formula && <MathFormula>{question.formula}</MathFormula>}
                    {reviewAll && <><p>Ваш ответ: <strong>{result.attempts.find((attempt)=>attempt.questionId===question.id)?.answer}</strong></p><p>Правильный ответ: {question.optionFormulas?.[question.answer] ? <MathFormula inline>{question.optionFormulas[question.answer]}</MathFormula> : <strong>{question.answer}</strong>}</p></>}
                    <SolutionSteps steps={question.solution} explanation={question.explanation} />
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        <div className="result-actions">
          <button className="secondary-button" onClick={() => navigate(basePath + '/homework')}>
            <Rotate /> Попробовать снова
          </button>
          {reviewAll && <button className="secondary-button" onClick={()=>navigate('/'+weekId+'/'+topic.lesson.id)}>Все подтемы</button>}
          <button className="primary-button" onClick={() => navigate(nextDestination || (nextTopic ? '/week-1/' + nextTopic.id + '/theory' : '/week-1/final-test'))}>
            {nextLabel || (nextTopic ? 'Следующая подтема' : 'Перейти к Week 1 Test')} <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  )
}
