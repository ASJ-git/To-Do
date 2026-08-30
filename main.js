let tasks = loadTasks();
let filter = 'all';

const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const countLabel = document.getElementById('countLabel');
const clearDoneBtn = document.getElementById('clearDone');
const filterBtns = document.querySelectorAll('.filters button');

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem('tasks'));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function nextId() {
  return tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ id: nextId(), text, done: false });
  taskInput.value = '';
  saveTasks();
  render();
  taskInput.focus();
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks();
  render();
}

function clearDone() {
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  render();
}

function render() {
  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  taskList.innerHTML = '';

  if (filtered.length === 0) {
    taskList.innerHTML = `
      <p class="empty">
        <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"></path><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"></path></svg>
        <span>${filter === 'done' ? 'No completed tasks yet' : 'No tasks here'}</span>
      </p>`;
  } else {
    filtered.forEach((task) => {
      const li = document.createElement('li');
      if (task.done) li.classList.add('done');

      const checkIcon = task.done
        ? '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>'
        : '';

      li.innerHTML = `
            <button class="check-btn" title="${task.done ? 'Undo' : 'Complete'}" aria-label="${task.done ? 'Undo' : 'Complete'} task: ${escapeHtml(task.text)}">${checkIcon}</button>
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button class="del-btn" title="Delete" aria-label="Delete task: ${escapeHtml(task.text)}">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>
            </button>
          `;

      li.querySelector('.check-btn').addEventListener('click', () =>
        toggleTask(task.id),
      );
      li.querySelector('.del-btn').addEventListener('click', () =>
        deleteTask(task.id),
      );

      taskList.appendChild(li);
    });
  }

  const remaining = tasks.filter((t) => !t.done).length;
  countLabel.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} left`;
  clearDoneBtn.style.display = tasks.some((t) => t.done) ? 'inline' : 'none';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});
clearDoneBtn.addEventListener('click', clearDone);

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    render();
  });
});

render();
