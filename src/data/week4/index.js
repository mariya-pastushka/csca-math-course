import { equationBasics } from './equationBasics.js'
import { discriminant } from './discriminant.js'
import { vieta } from './vieta.js'
import { parabola } from './parabola.js'
import { parabolaSigns } from './parabolaSigns.js'
import { parabolaApplications } from './parabolaApplications.js'
import { inequalityBasics } from './inequalityBasics.js'
import { inequalitySystems } from './inequalitySystems.js'
import { inequalityApplications } from './inequalityApplications.js'

const topic = (id,number,title,titleRu,description,subtopics) => ({
  id,number,title,titleRu,description,available:true,
  goal:'Понимать метод, объяснять преобразования и применять их в смешанных задачах. В каждой подтеме: лекция → примеры → практика → домашний тест → разбор результата.',
  subtopics:subtopics.map((mini)=>({...mini,lessonId:id,available:true})),
})
export const week4 = {
  id:'week-4',number:4,title:'Quadratics: Equations, Parabolas and Inequalities',titleRu:'Квадратные уравнения, парабола и неравенства',
  description:'От выбора метода решения до анализа графиков, параметров и смешанных задач. Три взаимосвязанные темы: сначала находим корни, затем понимаем знак функции и решаем неравенства.',
  overviewMeta:'3 темы · 9 подтем · 63 задания домашней работы',progressLabel:'Прогресс Week 4',subtopicStages:true,
  flowLabel:'Lecture → Worked Examples → Practice → Homework',
  workflowIntro:'Каждая подтема — отдельный цикл: понятная лекция, разобранные примеры, практика и домашний тест. После результата можно разобрать ответы, повторить тест или перейти дальше.',
  workflowPractice:'В примерах сначала идут задания, затем пошаговые решения. В практике ответ проверяется отдельно от показа решения. Домашняя работа сохраняет результат и темы для повторения. Условия можно перевести на казахский.',
  stages:[['lecture','Лекция'],['examples','Примеры'],['practice','Практика'],['homework','Домашняя работа']],
  lessons:[
    topic('quadratic-equations',10,'Quadratic Equations','Квадратные уравнения','Неполные уравнения, разложение, дискриминант, Виет, параметры и отбор корней в текстовых задачах.',[equationBasics,discriminant,vieta]),
    topic('parabolas',11,'Parabola and the Sign of a Quadratic','Парабола и знак квадратного трёхчлена','Вершина и преобразования, нули и таблица знаков, восстановление функции и задачи на экстремум.',[parabola,parabolaSigns,parabolaApplications]),
    topic('quadratic-inequalities',12,'Quadratic Inequalities','Квадратные неравенства','Метод интервалов, двойной корень и отсутствие нулей, системы, параметры и ограничения реальных задач.',[inequalityBasics,inequalitySystems,inequalityApplications]),
  ],
}
export const allWeek4Subtopics = week4.lessons.flatMap((lesson)=>lesson.subtopics.map((mini)=>({...mini,lesson})))
export const findWeek4Subtopic = (id) => allWeek4Subtopics.find((mini)=>mini.id===id)
export const week4ProgressKeys = allWeek4Subtopics.flatMap((mini)=>week4.stages.map(([stage])=>mini.id+':'+stage))
export const getWeek4StagePaths = (mini) => Object.fromEntries([...week4.stages,['result','Результат']].map(([stage])=>[stage,'/week-4/'+mini.id+'/'+stage]))
