document.addEventListener('DOMContentLoaded', () => {
  const todoInput = document.getElementById("todo-input");
  const todoDesc = document.getElementById("todo-desc");
  const todoDeadline = document.getElementById("todo-deadline");
  const prioritySelect = document.getElementById("priority-select");
  const addTaskbtn = document.getElementById("add-task-btn");
  const todoList = document.getElementById("todo-list");

  let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

  tasks.forEach(task => renderTask(task));

  addTaskbtn.addEventListener('click', () => {
    const taskText = todoInput.value.trim();
    const descText = todoDesc.value.trim();
    const deadline = todoDeadline.value;
    const priority = prioritySelect.value || "medium";

    if (taskText === "") return;
    if (descText.length > 70) {
      alert("Description cannot exceed 70 characters.");
      return;
    }

    const newTask = {
      id: Date.now(),
      text: taskText,
      description: descText,
      deadline: deadline,
      completed: false,
      priority
    };

    tasks.push(newTask);
    saveTask();
    renderTask(newTask);

    todoInput.value = "";
    todoDesc.value = "";
    todoDeadline.value = "";
    prioritySelect.value = "medium";
  });

  function renderTask(task) {
    const li = document.createElement("li");
    li.classList.add("task-item");
    if (task.completed) li.classList.add("completed");
    li.setAttribute("data-id", task.id);

    let prColor = "#6c7afd";
    if (task.priority === "high") prColor = "#f44336";
    else if (task.priority === "low") prColor = "#43d15d";
    li.style.borderLeftColor = prColor;

    let deadlineText = task.deadline ? new Date(task.deadline).toLocaleString() : "<i>No deadline</i>";

    li.innerHTML = `
      <div class="main-info">
        <span class="task-text">${task.text}</span>
        <span class="priority-badge">${getPriorityIcon(task.priority)} ${capitalize(task.priority)}</span>
        <button class="complete-btn" title="Complete">${task.completed ? "✅" : "☐"}</button>
        <button class="delete-btn" title="Delete">🗑️</button>
      </div>
      <div class="task-details">
        <div>${task.description ? task.description : "<i>No description</i>"}</div>
        <div>Deadline: ${deadlineText}</div>
      </div>
    `;

    li.querySelector(".complete-btn").addEventListener('click', e => {
      e.stopPropagation();
      task.completed = !task.completed;
      li.classList.toggle("completed");
      li.querySelector(".complete-btn").textContent = task.completed ? "✅" : "☐";
      saveTask();
    });

    li.querySelector(".delete-btn").addEventListener('click', e => {
      e.stopPropagation();
      tasks = tasks.filter(t => t.id !== task.id);
      saveTask();
      li.remove();
    });

    // Show details only for selected, hide all others
    li.addEventListener('click', function (e) {
      // Prevent details toggle by clicking action buttons
      if (
        e.target.classList.contains('delete-btn') ||
        e.target.classList.contains('complete-btn')
      ) return;
      document.querySelectorAll('.task-item').forEach(item => item.classList.remove('selected'));
      li.classList.add('selected');
    });

    todoList.appendChild(li);
  }

  function getPriorityIcon(priority) {
    if (priority === "high") return "🔴";
    if (priority === "medium") return "🟡";
    return "🟢";
  }

  function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function saveTask() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }

  // Hide details when clicking outside the task list
  document.addEventListener('click', (e) => {
    const todoListEl = document.getElementById('todo-list');
    if (!todoListEl.contains(e.target)) {
      document.querySelectorAll('.task-item.selected').forEach(item => item.classList.remove('selected'));
    }
  });
});
