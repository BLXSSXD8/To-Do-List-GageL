const addbtn = document.getElementById('addtask-btn');
const addtaskScreen = document.getElementById('addtaskScreen');
const savebtn = document.getElementById('saveTask-btn');
const closebtn = document.getElementById('closeTask-btn');
const taskInput = document.getElementById('taskInput');
const taskList = document.getElementById('taskList');
const overlay = document.getElementById('overlay');
const dayScroll = document.getElementById('dayScroll');
const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const leftArrow = document.getElementById('prevWeek');
const rightArrow = document.getElementById('nextWeek');
const taskRepeat = document.getElementById('taskRepeat');
const dayPicker = document.getElementById('dayPicker');
const dayBtns = document.querySelectorAll('.day-btn');
const taskTime = document.getElementById('taskTime');
const customTime = document.getElementById('customTime');
const taskHour = document.getElementById('taskHour');
const taskMinute = document.getElementById('taskMinute');
const taskAmPm = document.getElementById('taskAmPm');
const sortToggle = document.getElementById('sortToggle');
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('.toggleMenu nav');
const todayBtn = document.getElementById('todayBtn');

let editingTask = null;
let selectedDate = new Date().toDateString();
let weekOffset = 0;
let allTasks = [];
let taskIdCounter = 0;
let selectedDays = [];
let sortByTime = false;

// ============ DAY SCROLL FUNCTIONALITY ============

function generateWeek() {
    const today = new Date();
    const currentDay = today.getDay();
    
    const sunday = new Date(today);
    sunday.setDate(today.getDate() - currentDay + (weekOffset * 7));
    
    dayScroll.innerHTML = '';
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(sunday);
        date.setDate(sunday.getDate() + i);
        
        const dayCard = document.createElement('div');
        dayCard.className = 'dayCard';
        dayCard.dataset.date = date.toDateString();
        
        if (date.toDateString() === today.toDateString()) {
            dayCard.classList.add('today');
        }
        
        dayCard.innerHTML = `
            <div class="dayName">${dayNames[i]}</div>
            <div class="dayNum">${date.getDate()}</div>
        `;
        
        dayCard.addEventListener('click', () => selectDay(dayCard));
        dayScroll.appendChild(dayCard);
    }
    
    if (weekOffset === 0) {
        const todayCard = dayScroll.querySelector('.today');
        if (todayCard) {
            selectDay(todayCard);
        }
    } else {
        const firstDay = dayScroll.querySelector('.dayCard');
        if (firstDay) {
            selectDay(firstDay);
        }
    }
    if (weekOffset === 0) {
    todayBtn.style.display = 'none';
    } else {
    todayBtn.style.display = 'block';
    }
}

function selectDay(selectedCard) {
    document.querySelectorAll('.dayCard').forEach(card => {
        card.classList.remove('active');
    });
    selectedCard.classList.add('active');
    selectedDate = selectedCard.dataset.date;
    renderTasks();
}

generateWeek();

leftArrow.addEventListener('click', () => {
    weekOffset -= 1;
    generateWeek();
});

rightArrow.addEventListener('click', () => {
    weekOffset += 1;
    generateWeek();
});

// ============ REPEAT PICKER FUNCTIONALITY ============

taskRepeat.addEventListener('change', () => {
    if (taskRepeat.value === 'weekly') {
        dayPicker.style.display = 'block';
    } else {
        dayPicker.style.display = 'none';
        selectedDays = [];
        dayBtns.forEach(btn => btn.classList.remove('selected'));
    }
});

dayBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const day = parseInt(btn.dataset.day);
        
        if (btn.classList.contains('selected')) {
            btn.classList.remove('selected');
            selectedDays = selectedDays.filter(d => d !== day);
        } else {
            btn.classList.add('selected');
            selectedDays.push(day);
        }
    });
});

// ============ TIME PICKER FUNCTIONALITY ============

taskTime.addEventListener('change', () => {
    if (taskTime.value === 'custom') {
        customTime.style.display = 'flex';
    } else {
        customTime.style.display = 'none';
    }
});

// ============ SORT TOGGLE FUNCTIONALITY ============

sortToggle.addEventListener('click', () => {
    sortByTime = !sortByTime;
    sortToggle.textContent = `Sort by Time: ${sortByTime ? 'On' : 'Off'}`;
    sortToggle.classList.toggle('active', sortByTime);
    localStorage.setItem('sortByTime', sortByTime);
    renderTasks();
});

// ============ TOGGLE MENU FUNCTIONALITY ============

menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    navMenu.classList.toggle('active');
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.toggleMenu')) {
        navMenu.classList.remove('active');
    }
});

// ============ TASK DATA FUNCTIONS ============

function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(allTasks));
    localStorage.setItem('taskIdCounter', taskIdCounter.toString());
}

function loadTasks() {
    const saved = localStorage.getItem('tasks');
    const savedCounter = localStorage.getItem('taskIdCounter');
    const savedSort = localStorage.getItem('sortByTime');
    
    if (saved) {
        allTasks = JSON.parse(saved);
    }
    if (savedCounter) {
        taskIdCounter = parseInt(savedCounter);
    }
    if (savedSort) {
        sortByTime = savedSort === 'true';
        sortToggle.textContent = `Sort by Time: ${sortByTime ? 'On' : 'Off'}`;
        sortToggle.classList.toggle('active', sortByTime);
    }
    
    renderTasks();
}

function getTimeValue(time) {
    if (!time || time === 'anytime') return 0;
    if (time === 'morning') return 1;
    if (time === 'afternoon') return 2;
    if (time === 'evening') return 3;
    
    const parts = time.split(':');
    let hour = parseInt(parts[0]);
    const minuteAndPeriod = parts[1].split(' ');
    const minute = parseInt(minuteAndPeriod[0]);
    const period = minuteAndPeriod[1];
    
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
    
    return 4 + (hour * 60 + minute);
}

function renderTasks() {
    taskList.innerHTML = '';
    
    const selectedDayOfWeek = new Date(selectedDate).getDay();
    
    const tasksToShow = allTasks.filter(task => {
        return task.repeat === 'daily' ||
            (task.repeat === 'weekly' && task.repeatDays.includes(selectedDayOfWeek)) ||
            (task.repeat === 'none' && task.date === selectedDate);
    });
    
    if (sortByTime) {
        tasksToShow.sort((a, b) => getTimeValue(a.time) - getTimeValue(b.time));
    }
    
    tasksToShow.forEach(task => {
        createTaskElement(task);
    });
}

function addTask(text, repeat, repeatDays, time) {
    const task = {
        id: taskIdCounter++,
        text: text,
        repeat: repeat,
        repeatDays: repeatDays,
        date: selectedDate,
        time: time,
        completedDates: []
    };
    allTasks.push(task);
    saveTasks();
    renderTasks();
}

function updateTask(id, newText, newRepeat, newRepeatDays, newTime) {
    const task = allTasks.find(t => t.id === id);
    if (task) {
        task.text = newText;
        task.repeat = newRepeat;
        task.repeatDays = newRepeatDays;
        task.time = newTime;
        saveTasks();
        renderTasks();
    }
}

function deleteTask(id) {
    allTasks = allTasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

function toggleTaskComplete(id) {
    const task = allTasks.find(t => t.id === id);
    if (task) {
        if (!task.completedDates) {
            task.completedDates = [];
        }
        
        const index = task.completedDates.indexOf(selectedDate);
        if (index > -1) {
            task.completedDates.splice(index, 1);
        } else {
            task.completedDates.push(selectedDate);
        }
        saveTasks();
        renderTasks();
    }
}

function moveTask(id, direction) {
    const index = allTasks.findIndex(t => t.id === id);
    if (index === -1) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= allTasks.length) return;
    
    const temp = allTasks[index];
    allTasks[index] = allTasks[newIndex];
    allTasks[newIndex] = temp;
    
    saveTasks();
    renderTasks();
}

// ============ TASK ELEMENT CREATION ============

function createTaskElement(task) {
    const isCompleted = task.completedDates && task.completedDates.includes(selectedDate);
    
    const listItem = document.createElement('li');
    listItem.dataset.id = task.id;
    
    const taskSpan = document.createElement('span');
    const timeLabel = task.time && task.time !== 'anytime' ? `[${task.time}] ` : '';
    taskSpan.innerHTML = `<span class="task-text">${timeLabel}${task.text}</span>`;
    if (isCompleted) {
        taskSpan.classList.add('completed');
    }
    
    const completedCheckbox = document.createElement('input');
    completedCheckbox.type = 'checkbox';
    completedCheckbox.checked = isCompleted;
    completedCheckbox.addEventListener('change', () => {
        toggleTaskComplete(task.id);
    });
    
    const controlsDiv = document.createElement('div');

    const editBtn = document.createElement('button');
    editBtn.textContent = "✎";
    editBtn.addEventListener('click', () => {
        editingTask = task.id;
        taskInput.value = task.text;
        taskRepeat.value = task.repeat;
        
        if (task.repeat === 'weekly') {
            dayPicker.style.display = 'block';
            selectedDays = [...task.repeatDays];
            dayBtns.forEach(btn => {
                const day = parseInt(btn.dataset.day);
                if (selectedDays.includes(day)) {
                    btn.classList.add('selected');
                } else {
                    btn.classList.remove('selected');
                }
            });
        } else {
            dayPicker.style.display = 'none';
            selectedDays = [];
            dayBtns.forEach(btn => btn.classList.remove('selected'));
        }
        
        if (task.time && task.time.includes(':')) {
            taskTime.value = 'custom';
            customTime.style.display = 'flex';
            const timeParts = task.time.split(':');
            taskHour.value = timeParts[0];
            const minuteAndPeriod = timeParts[1].split(' ');
            taskMinute.value = minuteAndPeriod[0];
            taskAmPm.value = minuteAndPeriod[1];
        } else {
            taskTime.value = task.time || 'anytime';
            customTime.style.display = 'none';
        }
        
        addtaskScreen.style.display = 'block';
        overlay.style.display = 'block';
        addbtn.textContent = "-";
    });

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = "✕";
    deleteBtn.addEventListener('click', () => {
        if (confirm('Delete this task?')) {
            deleteTask(task.id);
        }
    });

    const moveUpBtn = document.createElement('button');
    moveUpBtn.textContent = "↑";
    moveUpBtn.addEventListener('click', () => {
        moveTask(task.id, 'up');
    });

    const moveDownBtn = document.createElement('button');
    moveDownBtn.textContent = "↓";
    moveDownBtn.addEventListener('click', () => {
        moveTask(task.id, 'down');
    });

    controlsDiv.appendChild(editBtn);
    controlsDiv.appendChild(deleteBtn);
    
    if (!sortByTime) {
        controlsDiv.appendChild(moveUpBtn);
        controlsDiv.appendChild(moveDownBtn);
    }
    
    listItem.appendChild(completedCheckbox);
    listItem.appendChild(taskSpan);
    listItem.appendChild(controlsDiv);
    taskList.appendChild(listItem);
}

// ============ MODAL CONTROLS ============

function resetForm() {
    taskInput.value = '';
    taskRepeat.value = 'none';
    taskTime.value = 'anytime';
    customTime.style.display = 'none';
    taskHour.value = '12';
    taskMinute.value = '00';
    taskAmPm.value = 'AM';
    dayPicker.style.display = 'none';
    selectedDays = [];
    dayBtns.forEach(btn => btn.classList.remove('selected'));
    editingTask = null;
}

function closeModal() {
    addtaskScreen.style.display = 'none';
    overlay.style.display = 'none';
    addbtn.textContent = "+";
    resetForm();
}

addbtn.addEventListener('click', () => {
    if (addtaskScreen.style.display === 'none' || addtaskScreen.style.display === '') {
        addtaskScreen.style.display = 'block';
        overlay.style.display = 'block';
        addbtn.textContent = "-";
        resetForm();
    } else {
        closeModal();
    }
});

closebtn.addEventListener('click', () => {
    closeModal();
});

savebtn.addEventListener('click', () => {
    const taskText = taskInput.value.trim();
    const repeat = taskRepeat.value;
    
    let time;
    if (taskTime.value === 'custom') {
        time = `${taskHour.value}:${taskMinute.value} ${taskAmPm.value}`;
    } else {
        time = taskTime.value;
    }
    
    if (taskText === '') {
        return;
    }
    
    if (repeat === 'weekly' && selectedDays.length === 0) {
        alert('Please select at least one day');
        return;
    }
    
    const repeatDays = repeat === 'weekly' ? [...selectedDays] : [];
    
    if (editingTask !== null) {
        updateTask(editingTask, taskText, repeat, repeatDays, time);
    } else {
        addTask(taskText, repeat, repeatDays, time);
    }
    
    closeModal();
});

overlay.addEventListener('click', () => {
    closeModal();
});

document.addEventListener('keydown', (e) => {
    if (addtaskScreen.style.display === 'block') {
        if (e.key === 'Enter') {
            savebtn.click();
        } else if (e.key === 'Escape') {
            closeModal();
        }
    }
});

todayBtn.addEventListener('click', () => {
    weekOffset = 0;
    generateWeek();
});

// ============ INITIALIZE ============

loadTasks();