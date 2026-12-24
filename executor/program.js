"use strict";

// Only quoted output commands are supported in the first lesson.
function createProgram(source) {
  const lines = source.split(/\r\n?|\n/);
  const history = [];
  let cursor = 0;
  let error = source.length > 4096 ? "Сократи программу до 4096 знаков." : "";

  function skipBlank() {
    while (cursor < lines.length && !lines[cursor].trim()) cursor++;
  }

  skipBlank();
  function step() {
    if (error || cursor === lines.length) return;
    const text = lines[cursor].trim();
    const match = /^вывести\s+"([^"]*)"$/u.exec(text);
    if (history.length >= 50) {
      error = "Выполнено 50 команд. Раздели программу на части.";
    } else if (!match) {
      let hint = 'Запиши команду так: вывести "Привет"';
      if (/^вывести\s+"[^"]*$/u.test(text)) hint = 'Закрой кавычки после текста: "';
      else if (/^вывести\s+"[^"]*".+/u.test(text)) hint = "После кавычек начни новую строку.";
      error = `Строка ${cursor + 1}. ${hint}`;
    } else {
      history.push({ line: cursor + 1, value: match[1] });
      cursor++;
      skipBlank();
    }
  }

  return {
    history,
    step,
    get error() { return error; },
    get next() { return cursor < lines.length ? cursor + 1 : null; },
    run() {
      while (!error && cursor < lines.length) step();
    }
  };
}

if (typeof module !== "undefined") module.exports = createProgram;
