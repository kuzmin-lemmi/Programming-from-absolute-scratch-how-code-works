const test = require("node:test");
const assert = require("node:assert/strict");
const createProgram = require("../executor/program.js");
const sample = 'вывести "Двери открываются"\nвывести "Проходи"';

test("шаг, продолжение и повторный запуск после конца", () => {
  const p = createProgram(sample);
  assert.equal(p.next, 1);
  p.step();
  assert.equal(p.next, 2);
  assert.equal(p.history.length, 1);
  p.run();
  p.run();
  p.step();
  assert.deepEqual(p.history, [
    {line: 1, value: "Двери открываются"},
    {line: 2, value: "Проходи"}
  ]);
  assert.equal(p.next, null);
});

test("все способы запуска дают один результат", () => {
  const a = createProgram(sample);
  const b = createProgram(sample);
  a.step();
  a.step();
  b.run();
  assert.deepEqual(a.history, b.history);
});

test("строки, пробелы, пустой текст и буквальный вывод", () => {
  const p = createProgram('\r\nвывести ""\r\n\r\n  вывести " <b> "  ');
  p.run();
  assert.deepEqual(p.history, [{line: 2, value: ""}, {line: 4, value: " <b> "}]);
  assert.equal(createProgram(" \n").next, null);
});

test("ошибка сохраняет прежний вывод и останавливает выполнение", () => {
  const p = createProgram('вывести "А"\n\nвывести "Б\nвывести "В"');
  p.run();
  assert.match(p.error, /Строка 3.*Закрой/);
  assert.equal(p.history.length, 1);
  assert.equal(p.next, 3);
});

test("неподдерживаемые команды и лишний текст отклоняются", () => {
  for (const source of ["1 + 1", "вывести 7", 'вывести "А" вывести "Б"']) {
    const p = createProgram(source);
    p.run();
    assert.match(p.error, /Строка 1/);
    assert.equal(p.history.length, 0);
  }
});

test("ограничения длины и числа шагов", () => {
  const p = createProgram('вывести "x"\n'.repeat(51));
  p.run();
  assert.equal(p.history.length, 50);
  assert.match(p.error, /50/);
  assert.match(createProgram("x".repeat(4097)).error, /4096/);
});
