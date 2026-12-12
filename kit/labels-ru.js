/* Russian labels for the service layer. Include this file before your scenario file
   (prototype.json: "js": ["../../kit/labels-ru.js", "scenarios.js"]) and set SC.labels = LABELS_RU. */
const LABELS_RU = {
  lang: 'ru',
  chooserLead: 'Выберите сценарий. Каждый проходит функцию по шагам: оранжевая рамка показывает, куда нажать, панель внизу говорит, что происходит и что сделать дальше.',
  start: 'Начать', scenario: 'Сценарий', change: 'Сменить сценарий',
  step: (n, m) => 'Шаг ' + n + ' из ' + m, done: 'Готово', todo: 'Что сделать: ',
  hide: 'скрыть подсказки', show: 'показать подсказки', questions: 'Открытые вопросы', history: 'История', reset: 'Сбросить',
  play: 'Проиграть', pause: 'Пауза', clickHere: 'Нажмите здесь', fillHere: 'Заполните поле', pickHere: 'Выберите здесь',
  tickHere: 'Отметьте', attention: 'Обратите внимание: доработано', notShown: 'В этом прототипе не показано',
  restarted: 'Сценарий начат заново', empty: 'Пока пусто', viewAs: 'Смотрю как:', switchTo: 'переключитесь на роль',
  nowIn: 'Теперь в системе:', known: 'Уже известно: ',
  qStatus: { open: 'открыт', part: 'частично', done: 'закрыт' },
  selftest: 'Самопроверка'
};
