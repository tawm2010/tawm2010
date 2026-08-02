const state = {
  tasks: [
    { id: 1, title: 'Planificar la semana', area: 'Productividad', due: 'Hoy, 9:00', priority: 'Alta', completed: false },
    { id: 2, title: 'Leer 20 páginas', area: 'Crecimiento', due: 'Hoy, 20:00', priority: 'Media', completed: true },
    { id: 3, title: 'Enviar reporte del proyecto', area: 'Trabajo', due: 'Mañana, 11:30', priority: 'Alta', completed: false },
  ],
  habits: [
    { id: 1, name: 'Beber agua', streak: 12, target: '8 vasos', done: true },
    { id: 2, name: 'Ejercicio', streak: 6, target: '30 min', done: false },
    { id: 3, name: 'Meditar', streak: 21, target: '10 min', done: true },
    { id: 4, name: 'Ordenar escritorio', streak: 4, target: '5 min', done: false },
  ],
  week: [
    { day: 'L', value: 80 }, { day: 'M', value: 60 }, { day: 'X', value: 95 },
    { day: 'J', value: 70 }, { day: 'V', value: 50 }, { day: 'S', value: 88 }, { day: 'D', value: 40 },
  ],
  filter: '',
};

const $ = (selector) => document.querySelector(selector);

function getStats() {
  const completedTasks = state.tasks.filter((task) => task.completed).length;
  const completedHabits = state.habits.filter((habit) => habit.done).length;
  const totalItems = state.tasks.length + state.habits.length;
  const completion = totalItems ? Math.round(((completedTasks + completedHabits) / totalItems) * 100) : 0;
  const bestStreak = Math.max(0, ...state.habits.map((habit) => habit.streak));
  return { completedTasks, completedHabits, completion, bestStreak };
}

function renderStats() {
  const stats = getStats();
  $('#dailySummary').textContent = `Hoy vas al ${stats.completion}% de tu plan.`;
  $('#bestStreak').textContent = stats.bestStreak;
  $('#taskStat').textContent = `${stats.completedTasks}/${state.tasks.length}`;
  $('#habitStat').textContent = `${stats.completedHabits}/${state.habits.length}`;
  $('#progressStat').textContent = `${stats.completion}%`;
  $('#goalProgress').style.width = `${stats.completion}%`;
}

function renderTasks() {
  const term = state.filter.toLowerCase();
  const tasks = state.tasks.filter((task) => task.title.toLowerCase().includes(term) || task.area.toLowerCase().includes(term));
  $('#taskList').innerHTML = tasks.map((task) => `
    <article class="task ${task.completed ? 'done' : ''}">
      <button class="check" data-task-toggle="${task.id}" aria-label="Cambiar estado de ${task.title}">✓</button>
      <div><h3>${task.title}</h3><p>${task.area} · ${task.due}</p></div>
      <span class="priority ${task.priority.toLowerCase()}">${task.priority}</span>
      <button class="ghost" data-task-delete="${task.id}" aria-label="Eliminar tarea">🗑</button>
    </article>
  `).join('');
}

function renderHabits() {
  const term = state.filter.toLowerCase();
  const habits = state.habits.filter((habit) => habit.name.toLowerCase().includes(term));
  $('#habitGrid').innerHTML = habits.map((habit) => `
    <button class="habit-card ${habit.done ? 'complete' : ''}" data-habit-toggle="${habit.id}">
      <span>${habit.done ? 'Hecho' : 'Pendiente'}</span>
      <h3>${habit.name}</h3>
      <p>${habit.target}</p>
      <strong>🔥 ${habit.streak} días</strong>
    </button>
  `).join('');
}

function renderWeek() {
  $('#weeklyBars').innerHTML = state.week.map((item) => `
    <div class="bar-item"><div class="bar"><span style="height: ${item.value}%"></span></div><small>${item.day}</small></div>
  `).join('');
}

function render() {
  renderStats();
  renderTasks();
  renderHabits();
  renderWeek();
}

$('#taskForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('#newTask');
  if (!input.value.trim()) return;
  state.tasks.unshift({ id: Date.now(), title: input.value.trim(), area: 'Personal', due: 'Sin fecha', priority: 'Media', completed: false });
  input.value = '';
  render();
});

$('#habitForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = $('#newHabit');
  if (!input.value.trim()) return;
  state.habits.push({ id: Date.now(), name: input.value.trim(), streak: 0, target: 'Diario', done: false });
  input.value = '';
  render();
});

$('#search').addEventListener('input', (event) => {
  state.filter = event.target.value;
  renderTasks();
  renderHabits();
});

document.addEventListener('click', (event) => {
  const taskToggle = event.target.closest('[data-task-toggle]');
  const taskDelete = event.target.closest('[data-task-delete]');
  const habitToggle = event.target.closest('[data-habit-toggle]');

  if (taskToggle) {
    const id = Number(taskToggle.dataset.taskToggle);
    state.tasks = state.tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
    render();
  }

  if (taskDelete) {
    const id = Number(taskDelete.dataset.taskDelete);
    state.tasks = state.tasks.filter((task) => task.id !== id);
    render();
  }

  if (habitToggle) {
    const id = Number(habitToggle.dataset.habitToggle);
    state.habits = state.habits.map((habit) => habit.id === id ? { ...habit, done: !habit.done } : habit);
    render();
  }
});

render();
