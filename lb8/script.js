const form = document.querySelector('#taskForm');
const input = document.querySelector('#taskInput');
const list = document.querySelector('#taskList');

form.addEventListener('submit', function (event) {
    event.preventDefault();
    const task = input.value.trim();
    if (!task) return;

    const item = document.createElement('li');
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    const text = document.createElement('span');
    const removeButton = document.createElement('button');

    checkbox.type = 'checkbox';
    text.textContent = task;
    removeButton.type = 'button';
    removeButton.textContent = 'Удалить';

    checkbox.addEventListener('change', function () {
        item.classList.toggle('completed', checkbox.checked);
    });
    removeButton.addEventListener('click', function () {
        item.remove();
    });

    label.append(checkbox, text);
    item.append(label, removeButton);
    list.append(item);
    input.value = '';
    input.focus();
});
