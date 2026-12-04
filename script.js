// Load tasks from LocalStorage
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Function to save tasks in LocalStorage
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Function to display tasks
function displayTasks() {

    const ul = document.getElementById("todoList");

    ul.innerHTML = "";

    tasks.forEach((task, index) => {

        const li = document.createElement("li");

        // Create checkbox
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.onchange = () => {
            tasks[index].completed = checkbox.checked;
            saveTasks();
            displayTasks();
        };

        // Create task text
        const span = document.createElement("span");
        span.textContent = task.text;

        if (task.completed) {
            span.classList.add("completed");
        }

        // Create edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.onclick = () => editTask(index);

        // Create delete button
        const removeButton = document.createElement("button");
        removeButton.textContent = "Delete";
        removeButton.onclick = () => removeTask(index);

        // Add elements to list item
        li.appendChild(checkbox);
        li.appendChild(span);
        li.appendChild(editButton);
        li.appendChild(removeButton);

        ul.appendChild(li);

    });

    updateCounter();
}

// Function to add a task
function addTask() {

    const input = document.getElementById("taskInput");
    const taskText = input.value.trim();

    if (taskText !== "") {

        tasks.push({
            text: taskText,
            completed: false
        });

        saveTasks();
        displayTasks();

        input.value = "";

    } else {
        alert("Please enter a valid task.");
    }
}

// Function to edit a task
function editTask(index) {

    const newTask = prompt(
        "Edit your task:",
        tasks[index].text
    );

    if (newTask !== null && newTask.trim() !== "") {

        tasks[index].text = newTask.trim();

        saveTasks();
        displayTasks();
    }
}

// Function to remove a task
function removeTask(index) {

    const confirmation = confirm(
        "Are you sure you want to delete this task?"
    );

    if (confirmation) {

        tasks.splice(index, 1);

        saveTasks();
        displayTasks();
    }
}

// Function to update pending tasks counter
function updateCounter() {

    const pendingTasks = tasks.filter(
        task => !task.completed
    ).length;

    document.getElementById("pendingCounter").textContent =
        "Pending tasks: " + pendingTasks;
}

// Allow Enter key to add tasks
document.getElementById("taskInput").addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        addTask();
    }

});

// Display saved tasks when page loads
displayTasks();