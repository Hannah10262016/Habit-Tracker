/* ========================================
   PRINCESS HABIT KINGDOM - script.js
======================================== */

/* =========================
   LOAD DATA FROM LOCAL STORAGE
========================= */

let habits = JSON.parse(localStorage.getItem("habits")) || [];

let gems = Number(localStorage.getItem("gems")) || 0;

let level = Number(localStorage.getItem("level")) || 1;

let streak = Number(localStorage.getItem("streak")) || 0;

/*
    habitHistory stores which habits were completed on each date.

    Example:

    {
        "2026-06-23": ["Drink water", "Read book"],
        "2026-06-24": ["Exercise"]
    }
*/
let habitHistory = JSON.parse(localStorage.getItem("habitHistory")) || {};

/*
    lastOpenedDate helps us know if a new day has started.

    If today is different from lastOpenedDate,
    all habits will become unchecked again.
*/
let lastOpenedDate = localStorage.getItem("lastOpenedDate") || "";

let currentDate = new Date();

/* =========================
   GET HTML ELEMENTS
========================= */

const habitList = document.getElementById("habitList");

const habitInput = document.getElementById("habitInput");

const addHabitBtn = document.getElementById("addHabitBtn");

const removeHabitBtn = document.getElementById("removeHabitBtn");

const gemsEl = document.getElementById("gems");

const levelEl = document.getElementById("level");

const streakEl = document.getElementById("streak");

const progressEl = document.getElementById("progress");

const petEl = document.getElementById("pet");

const petMessage = document.getElementById("petMessage");

const badgesEl = document.getElementById("badges");

const avatarSelect = document.getElementById("avatarSelect");

const avatarDisplay = document.getElementById("avatarDisplay");

const calendarGrid = document.getElementById("calendarGrid");

const monthYear = document.getElementById("monthYear");

const selectedDateTitle = document.getElementById("selectedDateTitle");

const selectedDateHabits = document.getElementById("selectedDateHabits");

/* =========================
   DATE FUNCTIONS
========================= */

function getDateKey(date) {
    let year = date.getFullYear();

    let month = String(date.getMonth() + 1).padStart(2, "0");

    let day = String(date.getDate()).padStart(2, "0");
    
    return `${year}-${month}-${day}`;
}

function makeDateKey(year, month, day) {
    let realMonth = String(month + 1).padStart(2, "0");

    let realDay = String(day).padStart(2, "0");

    return `${year}-${realMonth}-${realDay}`;
}

function makePrettyDate(dateKey) {
    let parts = dateKey.split("-");

    let year = Number(parts[0]);

    let month = Number(parts[1]) - 1;

    let day = Number(parts[2]);

    let date = new Date(year, month, day);

    return date.toLocaleDateString("default", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

/* =========================
   RESET HABITS EVERY NEW DAY
========================= */

function resetHabitsIfNewDay() {
    let today = getDateKey(new Date());

    /*
        If this is the first time opening the app,
        just save today's date.
    */
    if (lastOpenedDate === "") {
        lastOpenedDate = today;
        save();
        return;
    }

    /*
        If lastOpenedDate is not today,
        that means a new day has started.
    */
    if (lastOpenedDate !== today) {
        habits.forEach(habit => {
            habit.done = false;
        });

        lastOpenedDate = today;

        save();
    }
}

/* =========================
   SAVE DATA
========================= */

function save() {
    localStorage.setItem("habits", JSON.stringify(habits));

    localStorage.setItem("gems", gems);

    localStorage.setItem("level", level);

    localStorage.setItem("streak", streak);

    localStorage.setItem("habitHistory", JSON.stringify(habitHistory));

    localStorage.setItem("lastOpenedDate", lastOpenedDate);
}

/* =========================
   ADD HABIT
========================= */

addHabitBtn.addEventListener("click", addHabit);

habitInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        addHabit();
    }
});

function addHabit() {
    let habitText = habitInput.value.trim();

    if (habitText === "") {
        return;
    }

    habits.push({
        text: habitText,
        done: false
    });

    habitInput.value = "";

    renderHabits();

    save();
}
/* =========================
   REMOVE HABIT
========================= */

removeHabitBtn.addEventListener("click", removeHabit);

function removeHabit() {

    let habitText = habitInput.value.trim();

    if (habitText === "") {
        alert("✨ Type the habit you want to remove!");
        return;
    }

    const habitIndex = habits.findIndex(
        habit => habit.text.toLowerCase() === habitText.toLowerCase()
    );

    if (habitIndex === -1) {
        alert("🌸 I couldn't find that habit!");
        return;
    }

    habits.splice(habitIndex, 1);

    habitInput.value = "";

    renderHabits();
    save();
}
/* =========================
   RENDER HABITS
========================= */

function renderHabits() {
    habitList.innerHTML = "";

    habits.forEach((habit, index) => {
        const li = document.createElement("li");

        if (habit.done) {
            li.className = "completed";
        }

        li.innerHTML = `
            <span>${habit.text}</span>

            <button onclick="completeHabit(${index})">
                ${habit.done ? "Done 💖" : "Complete ✨"}
            </button>
        `;

        habitList.appendChild(li);
    });
}

/* =========================
   COMPLETE HABIT
========================= */

function completeHabit(index) {
    if (habits[index].done) {
        return;
    }

    habits[index].done = true;

    gems += 10;

    streak += 1;

    level = Math.floor(gems / 100) + 1;

    saveHabitForToday(habits[index].text);

    updateAll();

    save();

    celebrate();

    updatePet();
}

/* =========================
   SAVE COMPLETED HABIT FOR TODAY
========================= */

function saveHabitForToday(habitName) {
    let today = getDateKey(new Date());

    if (!habitHistory[today]) {
        habitHistory[today] = [];
    }

    if (!habitHistory[today].includes(habitName)) {
        habitHistory[today].push(habitName);
    }
}

/* =========================
   UPDATE ALL UI
========================= */

function updateAll() {
    gemsEl.textContent = gems;

    levelEl.textContent = level;

    streakEl.textContent = streak;

    let progress = gems % 100;

    progressEl.style.width = progress + "%";

    renderHabits();

    updateBadges();

    updatePet();

    renderCalendar();
}

/* =========================
   BADGES
========================= */

function updateBadges() {
    badgesEl.innerHTML = "";

    let badges = [];

    if (gems >= 50) {
        badges.push("🍓 Strawberry Star");
    }

    if (gems >= 100) {
        badges.push("🍑 Peach Princess");
    }

    if (gems >= 200) {
        badges.push("🍇 Grape Queen");
    }

    if (streak >= 5) {
        badges.push("🔥 Streak Fairy");
    }

    if (streak >= 10) {
        badges.push("👑 Habit Royalty");
    }

    badges.forEach(badgeName => {
        const div = document.createElement("div");

        div.className = "badge";

        div.textContent = badgeName;

        badgesEl.appendChild(div);
    });
}

/* =========================
   PET SYSTEM
========================= */

function updatePet() {
    let pet = "🥚";

    let msg = "Your dragon egg is waiting to hatch!";

    if (gems >= 50) {
        pet = "🐣";
        msg = "Your dragon is hatching!";
    }

    if (gems >= 150) {
        pet = "🐉";
        msg = "Your dragon is growing!";
    }

    if (gems >= 300) {
        pet = "🐲";
        msg = "Your dragon is fully powerful!";
    }

    petEl.textContent = pet;

    petMessage.textContent = msg;
}

/* =========================
   AVATAR
========================= */

avatarSelect.addEventListener("change", function() {
    avatarDisplay.textContent = avatarSelect.value;
});

/* =========================
   CELEBRATION
========================= */

function celebrate() {
    const emojis = ["🎉", "✨", "💖", "🌸", "🦄"];

    for (let i = 0; i < 25; i++) {
        const confetti = document.createElement("div");

        confetti.textContent =
            emojis[Math.floor(Math.random() * emojis.length)];

        confetti.style.position = "fixed";

        confetti.style.left = Math.random() * window.innerWidth + "px";

        confetti.style.top = "-20px";

        confetti.style.fontSize = "24px";

        confetti.style.zIndex = "999";

        document.body.appendChild(confetti);

        confetti.animate([
            {
                transform: "translateY(0)"
            },
            {
                transform: `translateY(${window.innerHeight}px)`
            }
        ], {
            duration: 2500
        });

        setTimeout(function() {
            confetti.remove();
        }, 2500);
    }

    const sound = document.getElementById("reward");

    if (sound) {
        sound.play().catch(function() {
            console.log("Sound could not play.");
        });
    }
}

/* =========================
   CALENDAR
========================= */

function renderCalendar() {
    calendarGrid.innerHTML = "";

    const year = currentDate.getFullYear();

    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    monthYear.textContent =
        currentDate.toLocaleString("default", {
            month: "long",
            year: "numeric"
        });

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");

        calendarGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateKey = makeDateKey(year, month, day);

        const cell = document.createElement("div");

        cell.className = "day";

        let todayKey = getDateKey(new Date());

        if (dateKey === todayKey) {
            cell.classList.add("today-day");
        }

        if (habitHistory[dateKey] && habitHistory[dateKey].length > 0) {
            cell.classList.add("completed-day");

            cell.textContent = "🌸";
        } else {
            cell.textContent = day;
        }

        cell.addEventListener("click", function() {
            showDateDetails(dateKey);
        });

        calendarGrid.appendChild(cell);
    }
}

/* =========================
   SHOW HABITS OF CLICKED DATE
========================= */

function showDateDetails(dateKey) {
    selectedDateTitle.textContent = makePrettyDate(dateKey);

    selectedDateHabits.innerHTML = "";

    if (!habitHistory[dateKey] || habitHistory[dateKey].length === 0) {
        const li = document.createElement("li");

        li.textContent = "No habits completed on this day yet 🌙";

        selectedDateHabits.appendChild(li);

        return;
    }

    habitHistory[dateKey].forEach(habitName => {
        const li = document.createElement("li");

        li.textContent = "✨ " + habitName;

        selectedDateHabits.appendChild(li);
    });
}

/* =========================
   MONTH NAVIGATION
========================= */

document.getElementById("prevMonth").onclick = function() {
    currentDate.setMonth(currentDate.getMonth() - 1);

    renderCalendar();
};

document.getElementById("nextMonth").onclick = function() {
    currentDate.setMonth(currentDate.getMonth() + 1);

    renderCalendar();
};

/* =========================
   INITIAL LOAD
========================= */

resetHabitsIfNewDay();

updateAll();

renderCalendar();

showDateDetails(getDateKey(new Date()));