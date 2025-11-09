// --- DOM Elements ---
const taskForm = document.getElementById('add-task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const tasksLeftSpan = document.getElementById('tasks-left');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

// --- State ---
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// --- Functions ---

/**
 * Saves the current tasks array to localStorage.
 */
function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

/**
 * Renders the tasks to the DOM based on the current filter.
 */
function renderTasks() {
    // Clear the current list
    taskList.innerHTML = '';

    // Filter tasks based on the current filter
    const filteredTasks = tasks.filter(task => {
        if (currentFilter === 'active') return !task.completed;
        if (currentFilter === 'completed') return task.completed;
        return true; // 'all'
    });

    // Create and append task items
    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        li.dataset.id = task.id;

        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${task.text}</span>
            <button class="delete-btn">×</button>
        `;
        taskList.appendChild(li);
    });

    updateTasksLeftCount();
}

/**
 * Updates the count of active (not completed) tasks.
 */
function updateTasksLeftCount() {
    const activeTasks = tasks.filter(task => !task.completed).length;
    tasksLeftSpan.textContent = activeTasks;
}

/**
 * Adds a new task to the tasks array.
 * @param {string} text - The text content of the task.
 */
function addTask(text) {
    const newTask = {
        id: Date.now(),
        text: text,
        completed: false,
    };
    tasks.push(newTask);
    saveTasks();
    renderTasks();
}

/**
 * Toggles the completed state of a task.
 * @param {number} id - The ID of the task to toggle.
 */
function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasks();
        renderTasks();
    }
}

/**
 * Deletes a task from the tasks array.
 * @param {number} id - The ID of the task to delete.
 */
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

/**
 * Deletes all completed tasks.
 */
function clearCompletedTasks() {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
}

// --- Event Listeners ---

// Form submission for adding a new task
taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (text !== '') {
        addTask(text);
        taskInput.value = '';
    }
});

// Click listener on the task list for toggling and deleting (event delegation)
taskList.addEventListener('click', (e) => {
    const target = e.target;
    const parentLi = target.closest('.task-item');
    if (!parentLi) return;

    const taskId = Number(parentLi.dataset.id);

    if (target.type === 'checkbox') {
        toggleTask(taskId);
    }

    if (target.classList.contains('delete-btn')) {
        deleteTask(taskId);
    }
});

// Clear completed button
clearCompletedBtn.addEventListener('click', clearCompletedTasks);

// Filter buttons
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active class
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update filter state and re-render
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

// --- Initial Render ---
// Render tasks on initial page load
renderTasks();