import { step } from '../week1/helpers.js'

export const m = String.raw
export const s = step
export const limit = (expression, at = '0', variable = 'x') => `\\lim_{${variable}\\to ${at}}${expression}`
export const term = (term, chinese, translation, explanation) => ({ term, chinese, translation, explanation })

// A single content shape feeds the existing example cards and answer checker.
// Every problem has its own explanation; the final step is shared formatting.
export function problem(id, formula, answer, steps, extra = {}) {
  const answerText = String(answer)
  const answerFormula = extra.answerFormula || (/^[\d\s+\-./]+$/.test(answerText) ? answerText : `\\text{${answerText}}`)
  const optionFormulas = Object.fromEntries((extra.options || []).filter((option)=>/^[+−-]?∞$|^e[²³⁴⁵⁶⁻]+$/.test(option)).map((option)=>[option,option.replace('∞','\\infty').replace('−','-').replace(/([²³⁴⁵⁶⁻]+)/g,(power)=>'^{'+[...power].map((char)=>({'²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁻':'-'}[char])).join('')+'}')]))
  const explanation = extra.explanation || steps[steps.length - 1].text
  return {
    id, formula, problem: formula, answer: answerText, answerFormula, optionFormulas,
    prompt: 'Найдите предел.', question: 'Найдите предел.', translationKk: 'Шекті табыңыз.',
    level: 'Средний', difficulty: 'Средний', skill: 'Вычисление предела',
    ...extra,
    steps: [...steps, s('Записываем ответ', explanation, answerFormula)],
    solution: [...steps, s('Записываем ответ', explanation, answerFormula)],
    explanation, feedbackExplanation: explanation,
    type: extra.options ? 'choice' : 'input',
  }
}

export const focus = [
  ['Выбор метода', 'Сначала подстановка: обычное значение, 0/0 или поведение на бесконечности? Только затем выбираем преобразование.'],
  ['Проверка ответа', 'Учитываем направление приближения, область определения, знаки и условия применённой формулы.'],
  ['Смешанная задача', 'Узнаём знакомую идею без подсказки в названии задачи. Предел — основа понимания производной.'],
]
export const examNote = 'К таким типам задач стоит быть готовым при изучении начал анализа. Программа CSCA включает основы производной и анализа; эта неделя даёт необходимую базу и дополнительные тренировки, а не обещает конкретные задания экзамена.'
