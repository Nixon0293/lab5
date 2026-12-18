const form = document.querySelector('#taskForm');
const input = document.querySelector('#taskInput');
const list = document.querySelector('#taskList');
const buttons = document.querySelectorAll('.filters button');

const tasks = JSON.parse(localStorage.getItem('lb8Tasks')) || [];
let filter = 'all';

function saveTasks() {
    localStorage.setItem('lb8Tasks', JSON.stringify(tasks));
}

function showTasks() {
    list.innerHTML = '';

    for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];

        if (filter === 'completed' && !task.completed) continue;
        if (filter === 'active' && task.completed) continue;

        const item = document.createElement('li');
        const label = document.createElement('label');
        const checkbox = document.createElement('input');
        const text = document.createElement('span');
        const removeButton = document.createElement('button');

        checkbox.type = 'checkbox';
        checkbox.checked = task.completed;
        item.classList.toggle('completed', task.completed);
        text.textContent = task.text;
        removeButton.type = 'button';
        removeButton.textContent = 'Удалить';

        checkbox.addEventListener('change', function () {
            task.completed = checkbox.checked;
            saveTasks();
            showTasks();
        });

        removeButton.addEventListener('click', function () {
            tasks.splice(i, 1);
            saveTasks();
            showTasks();
        });

        label.append(checkbox, text);
        item.append(label, removeButton);
        list.append(item);
    }
}

form.addEventListener('submit', function (event) {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;

    tasks.push({ text: text, completed: false });
    saveTasks();
    showTasks();
    input.value = '';
    input.focus();
});

for (const button of buttons) {
    button.addEventListener('click', function () {
        filter = button.dataset.filter;

        for (const other of buttons) {
            other.classList.toggle('active', other === button);
        }

        showTasks();
    });
}

buttons[0].classList.add('active');
showTasks();
