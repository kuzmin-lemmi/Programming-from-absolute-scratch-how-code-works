"use strict";

const byId = id => document.getElementById(id);
const source = byId("source");
const numbers = byId("numbers");
let program;

function render() {
  const { history, next, error } = program;
  byId("step").disabled = byId("run").disabled = !next || !!error;
  byId("status").classList.toggle("error", !!error);
  byId("status").textContent = error || (next ? `Следующая строка: ${next}` :
    history.length ? "Готово. Команд больше нет." : 'Напиши команду: вывести "Привет"');
  byId("screen").textContent = history.map(item => item.value + "\n").join("");
  byId("screen").scrollTop = byId("screen").scrollHeight;
  byId("count").textContent = `· ${history.length}`;
  byId("history").replaceChildren(...history.map(({line, value}) => {
    const entry = document.createElement("li");
    entry.textContent = `Строка ${line} → ${value || "(пустая строка)"}`;
    return entry;
  }));
  numbers.querySelector(".current")?.classList.remove("current");
  if (next) numbers.children[next - 1]?.classList.add("current");
}

function restart() {
  program = createProgram(source.value);
  const lines = source.value.split("\n");
  byId("swap").disabled = lines.filter(line => line.trim()).length !== 2;
  numbers.replaceChildren(...lines.slice(0, 4097).map((_, i) => {
    const number = document.createElement("div");
    number.textContent = i + 1;
    return number;
  }));
  alignNumbers();
  render();
}

function alignNumbers() {
  numbers.style.transform = `translateY(${-source.scrollTop}px)`;
}

function advance(all) {
  if (all) program.run();
  else program.step();
  render();
  const active = numbers.querySelector(".current");
  if (active) source.scrollTop = Math.max(0, active.offsetTop - 14);
}

byId("step").onclick = () => advance(false);
byId("run").onclick = () => advance(true);
byId("reset").onclick = () => {
  source.scrollTop = 0;
  restart();
};
byId("swap").onclick = () => {
  const lines = source.value.split("\n");
  const reversed = lines.filter(line => line.trim()).reverse();
  source.value = lines.map(line => line.trim() ? reversed.shift() : line).join("\n");
  restart();
};
source.addEventListener("input", restart);
source.addEventListener("scroll", alignNumbers);
restart();
