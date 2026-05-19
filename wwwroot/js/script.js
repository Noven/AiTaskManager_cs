const API = "http://localhost:5056/tasks";

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2000);
}

let deletedTasks = [];
let currentFilter = "all";

function setFilter(filter) {
    currentFilter = filter;
    
    document.getElementById("filterAll").classList.remove("active");
    document.getElementById("filterActive").classList.remove("active");
    document.getElementById("filterCompleted").classList.remove("active");
    
    if (filter === "all") 
        document.getElementById("filterAll").classList.add("active");
    if (filter === "active") 
        document.getElementById("filterActive").classList.add("active");
    if (filter === "completed")
        document.getElementById("filterCompleted").classList.add("active");
    
    loadTasks();
}

async function loadTasks() {
    const res = await fetch(API);
    const data = await res.json();

    const list = document.getElementById("tasks");
    list.innerHTML = "";

    data.forEach(task => {
        if (currentFilter === "active" && task.isCompleted) return;
        if (currentFilter === "completed" && !task.isCompleted) return;

        const li = document.createElement("li");

        if (task.isCompleted) {
            li.classList.add("completed");
        }

        const textBlock = document.createElement("div");
        textBlock.className = "text-block";

        const titleEl = document.createElement("div");
        titleEl.textContent = task.title;
        titleEl.style.fontWeight = "bold";

        const descEl = document.createElement("div");
        const maxLength = 60;

        let shortText = task.description;
        
        if (shortText.length > maxLength) {
            shortText = shortText.substring(0, maxLength) + "...";
        }

        descEl.textContent = shortText;
        descEl.style.fontSize = "12px";
        descEl.style.opacity = "0.7";

        textBlock.appendChild(titleEl);
        textBlock.appendChild(descEl);

        const actions = document.createElement("div");
        actions.className = "actions";

        // toggle
        const toggleBtn = document.createElement("button");
        toggleBtn.textContent = "✅";
        toggleBtn.onclick = (e) => {
            e.stopPropagation();
            toggleTask(task);
        };

        // delete
        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🗑️";
        deleteBtn.onclick = (e) => {
            e.stopPropagation();
            deleteTask(task);
        };

        actions.appendChild(toggleBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(textBlock);
        li.appendChild(actions);

        // 🔥 відкриття детального перегляду
        li.onclick = () => openTask(task);

        list.appendChild(li);
    });
}

async function addTask() {
    const title = document.getElementById("title").value;
    const description = document.getElementById("description").value;
    if (!title || title.trim() === "") return;

    await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: title,
            description: description || "",
            isCompleted: false
        })
    });
    document.getElementById("title").value = "";
    document.getElementById("description").value = "";

    showToast("✅ Завдання додана");
    loadTasks();
}

async function toggleTask(task) {
    await fetch(API + "/" + task.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: task.title,
            description: task.description,
            isCompleted: !task.isCompleted
        })
    });

    loadTasks();
}

async function deleteTask(task) {
    await fetch(API + "/" + task.id, {
        method: "DELETE"
    });

    showToast("🗑 Переміщено в корзину");
    loadTasks();
    loadDeleted();
}

async function loadDeleted() {
    const res = await fetch(API + "/deleted");
    const data = await res.json();

    const list = document.getElementById("deleted");
    list.innerHTML = "";

    data.forEach(task => {
        const li = document.createElement("li");
        const text = document.createElement("span");
        text.textContent = task.title;

        const btnGroup = document.createElement("div");
        btnGroup.className = "btn-group";

        const restoreBtn = document.createElement("button");
        restoreBtn.textContent = "♻️";
        restoreBtn.onclick = () => restoreTask(task.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "🧹";
        deleteBtn.onclick = () => removeTask(task.id);

        btnGroup.appendChild(restoreBtn);
        btnGroup.appendChild(deleteBtn);

        li.appendChild(text);
        li.appendChild(btnGroup);

        list.appendChild(li);
    });
}

async function restoreTask(id) {
    await fetch(API + "/" + id + "/restore", {
        method: "POST"
    });

    showToast("♻️ Відновлено");
    loadTasks();
    loadDeleted();
}

async function removeTask(id){
    await fetch(API + "/" + id + "/deleted", {
        method: "DELETE"
    });

    showToast("🗑️🧹 Видалено назавжди");
    loadTasks();
    loadDeleted();
}

function showTasks() {
    document.getElementById("tasksView").style.display = "block";
    document.getElementById("trashView").style.display = "none";

    document.getElementById("btnTasks").classList.add("active");
    document.getElementById("btnTrash").classList.remove("active");

    document.getElementById("controls").style.display = "block";
}

function showTrash() {
    document.getElementById("tasksView").style.display = "none";
    document.getElementById("trashView").style.display = "block";

    document.getElementById("btnTrash").classList.add("active");
    document.getElementById("btnTasks").classList.remove("active");

    document.getElementById("controls").style.display = "none";

    loadDeleted();
}

let currentTask = null;

function openTask(task) {
    currentTask = task;

    document.getElementById("modalTitleInput").value = task.title;
    document.getElementById("modalDescription").value = task.description || "";
    
    document.getElementById("taskModal").style.display = "flex";
}

function closeModal() {
    document.getElementById("taskModal").style.display = "none";
}

async function saveTask() {
    const updatedTitle = document.getElementById("modalTitleInput").value;
    const updatedDescription = document.getElementById("modalDescription").value;
    
    await fetch(API + "/" + currentTask.id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            title: updatedTitle,
            description: updatedDescription,
            isCompleted: currentTask.isCompleted
        })
    });

    closeModal();
    loadTasks();
    showToast("💾 Оновлено");
}

document.getElementById("title").addEventListener("keydown", function(e) {
    if (e.key === "Enter") {
        addTask();
    }
});

async function generateAI() {
    const title = document.getElementById("modalTitleInput").value;
    const customPrompt = document.getElementById("customPrompt")?.value;
    
    if (!title){
        alert("Спочатку введи назву завдання!")
        return;
    }

    document.getElementById("modalDescription").value = "⏳ Генерація...";

    const res = await fetch("http://localhost:5056/ai/generate", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: title,
            customPrompt: customPrompt
        })
    });

    const data = await res.json();

    document.getElementById("modalDescription").value = data.description;
}

loadTasks();
loadDeleted();