import { meaning } from './meaning.js'
import { substitution } from './substitution.js'
import { factoring } from './factoring.js'
import { radicals } from './radicals.js'
import { infinity } from './infinity.js'
import { trigonometry } from './trigonometry.js'
import { exponential } from './exponential.js'
import { continuity } from './continuity.js'

const topic = (id, number, title, titleRu, description, subtopics) => ({
  id, number, title, titleRu, description, available:true,
  goal:'Понимать смысл предела, выбирать метод и обосновывать каждый шаг. В каждой подтеме есть самостоятельная практика и отдельный домашний тест.',
  subtopics:subtopics.map((mini)=>({...mini,lessonId:id,available:true})),
})

export const week5={
  id:'week-5',number:5,title:'Limits: From Foundations to Exam Problems',titleRu:'Пределы: от первых шагов до экзаменационных задач',
  description:'Учимся понимать приближение и вычислять пределы: подстановка, неопределённости, корни, бесконечность, замечательные пределы и непрерывность. Начинаем без предположения, что вы уже знаете анализ.',
  overviewMeta:'4 темы · 8 подтем · 48 заданий практики · 56 заданий домашнего теста',
  progressLabel:'Прогресс Week 5',subtopicStages:true,
  flowLabel:'Лекция → Примеры → Практика → Домашний тест',
  workflowIntro:'В каждой подтеме сначала изучите смысл и правила, затем сравните пошаговые примеры. Лекция и все решения на русском; условия можно переключить на казахский.',
  workflowPractice:'В практике решение можно открыть в любой момент, даже до проверки ответа. Домашний тест даёт обратную связь после каждого ответа, затем позволяет открыть разбор. Итоги сохраняются в этом браузере.',
  stages:[['lecture','Лекция'],['examples','Примеры'],['practice','Практика'],['homework','Домашний тест']],
  lessons:[
    topic('limit-foundations',13,'Understanding Limits','Знакомство с пределами','Смысл приближения, левый и правый пределы, свойства и подстановка.',[meaning,substitution]),
    topic('limit-indeterminate',14,'Resolving Indeterminate Forms','Неопределённости и преобразования','Разложение на множители, сложные дроби и сопряжённые выражения.',[factoring,radicals]),
    topic('limit-growth',15,'Infinity and Trigonometric Limits','Бесконечность и тригонометрия','Сравнение роста, односторонние бесконечные пределы и первый замечательный предел.',[infinity,trigonometry]),
    topic('limit-connections',16,'Standard Limits and Continuity','Замечательные пределы и непрерывность','Число e и логарифм как углубление, разрывы, параметры и смешанные задачи.',[exponential,continuity]),
  ],
}
export const allWeek5Subtopics=week5.lessons.flatMap((lesson)=>lesson.subtopics.map((mini)=>({...mini,lesson})))
export const findWeek5Subtopic=(id)=>allWeek5Subtopics.find((mini)=>mini.id===id)
export const week5ProgressKeys=allWeek5Subtopics.flatMap((mini)=>week5.stages.map(([stage])=>mini.id+':'+stage))
export const getWeek5StagePaths=(mini)=>Object.fromEntries([...week5.stages,['result','Результат']].map(([stage])=>[stage,'/week-5/'+mini.id+'/'+stage]))
