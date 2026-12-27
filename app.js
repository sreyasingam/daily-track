const STORAGE_KEY = "sreya2027Planner";
const store = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(store));

// Default data
if (!store.myDay) {
  store.myDay = [
    { text: "Drink 3L water", done: false },
    { text: "Eat a fresh fruit", done: false },
    { text: "Take daily supplement", done: false },
    { text: "30 min walk / workout", done: false },
    { text: "Read a book (10–15 min)", done: false },
    { text: "Study session", done: false }
  ];
}
if (!store.everyday) {
  store.everyday = [
    { text: "Eat a fruit", done: false },
    { text: "Take supplement", done: false },
    { text: "Drink water (3L)", done: false },
    { text: "Do exercise", done: false },
    { text: "Walking", done: false },
    { text: "Seeds and nuts", done: false },
    { text: "7–8 hrs sleep", done: false },
    { text: "10–15 min book reading", done: false },
    { text: "Less scrolling", done: false },
    { text: "Study", done: false }
  ];
}
if (!store.doneDays) store.doneDays = [];
if (!store.projects) store.projects = [];
if (!store.trackers) store.trackers = {};

// Live greeting + date/time
function updateClock() {
  const now = new Date();
  const h = now.getHours();
  let greet = "Good evening";
  if (h < 12) greet = "Good morning";
  else if (h < 17) greet = "Good afternoon";
  document.getElementById("greeting-text").textContent = `${greet}, Sreya! ☀️`;
  const opts = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  document.getElementById("live-datetime").textContent =
    `${now.toLocaleDateString("en-IN", opts)} • ${now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
}
updateClock();
setInterval(updateClock, 30000);

// 7-day Week Strip
function renderWeekStrip() {
  const strip = document.getElementById("week-strip");
  const now = new Date();
  const dayIdx = (now.getDay() + 6) % 7; // Mon = 0
  const monday = new Date(now);
  monday.setDate(now.getDate() - dayIdx);
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  strip.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const key = d.toISOString().split("T")[0];
    const isToday = d.toDateString() === now.toDateString();
    const isDone = store.doneDays.includes(key);
    const pill = document.createElement("div");
    pill.className = `day-pill ${isToday ? "today" : isDone ? "done" : ""}`;
    pill.innerHTML = `<div class="d-name">${names[i]}</div><div class="d-num">${d.getDate()}</div>`;
    pill.onclick = () => {
      if (isToday) return;
      store.doneDays = isDone ? store.doneDays.filter((x) => x !== key) : [...store.doneDays, key];
      save();
      renderWeekStrip();
    };
    strip.appendChild(pill);
  }
}
renderWeekStrip();

// Generic round checklist renderer
function renderChecklist(containerId, items) {
  const el = document.getElementById(containerId);
  el.innerHTML = "";
  items.forEach((item) => {
    const label = document.createElement("label");
    label.className = `round-item ${item.done ? "checked" : ""}`;
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = item.done;
    cb.onchange = () => {
      item.done = cb.checked;
      save();
      renderChecklist(containerId, items);
    };
    const span = document.createElement("span");
    span.textContent = item.text;
    label.appendChild(cb);
    label.appendChild(span);
    el.appendChild(label);
  });
}

renderChecklist("myday-list", store.myDay);
document.getElementById("myday-add").onclick = () => {
  const inp = document.getElementById("myday-input");
  if (!inp.value.trim()) return;
  store.myDay.push({ text: inp.value.trim(), done: false });
  inp.value = "";
  save();
  renderChecklist("myday-list", store.myDay);
};

renderChecklist("everyday-list", store.everyday);
document.getElementById("everyday-add").onclick = () => {
  const inp = document.getElementById("everyday-input");
  if (!inp.value.trim()) return;
  store.everyday.push({ text: inp.value.trim(), done: false });
  inp.value = "";
  save();
  renderChecklist("everyday-list", store.everyday);
};

// Calendar (Month & Week)
function renderCalendar(mode = "month") {
  const now = new Date();
  const grid = document.getElementById("cal-grid");
  const title = document.getElementById("cal-title");
  grid.innerHTML = "";
  const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  names.forEach((n) => {
    const hd = document.createElement("div");
    hd.className = "cal-day-name";
    hd.textContent = n;
    grid.appendChild(hd);
  });

  if (mode === "week") {
    title.textContent = "This Week";
    const dayIdx = (now.getDay() + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - dayIdx);
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const cell = document.createElement("div");
      cell.className = `cal-cell ${d.toDateString() === now.toDateString() ? "today" : ""}`;
      cell.textContent = d.getDate();
      grid.appendChild(cell);
    }
  } else {
    title.textContent = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    const first = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOffset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    for (let i = 0; i < startOffset; i++) grid.appendChild(document.createElement("div"));
    for (let d = 1; d <= daysInMonth; d++) {
      const cell = document.createElement("div");
      cell.className = `cal-cell ${d === now.getDate() ? "today" : ""}`;
      cell.textContent = d;
      grid.appendChild(cell);
    }
  }
}
document.getElementById("cal-month-btn").onclick = () => renderCalendar("month");
document.getElementById("cal-week-btn").onclick = () => renderCalendar("week");
renderCalendar("month");

// Projects
function renderProjects() {
  document.getElementById("proj-list").innerHTML = store.projects.map((p) => `<li>${p}</li>`).join("");
}
document.getElementById("proj-add").onclick = () => {
  const name = document.getElementById("proj-input").value.trim();
  const date = document.getElementById("proj-date").value;
  if (!name) return;
  store.projects.push(date ? `📌 ${name} — due ${date}` : `📌 ${name}`);
  document.getElementById("proj-input").value = "";
  save();
  renderProjects();
};
renderProjects();

// Notes (Journal & Gratitude)
const jArea = document.getElementById("journal-area");
const gArea = document.getElementById("gratitude-area");
jArea.value = store.journal || "";
gArea.value = store.gratitude || "";
jArea.oninput = () => { store.journal = jArea.value; save(); };
gArea.oninput = () => { store.gratitude = gArea.value; save(); };

// Meta for all custom tracker tabs
const trackerMeta = {
  supplements: ["Supplements 💊", "Daily vitamins and consistency."],
  fruits: ["Fruits 🍓", "Track your fresh fruit intake."],
  water: ["Water 💧", "Stay hydrated — aim for 3L a day."],
  gym: ["Gym 💪", "Log your workouts and strength days."],
  walking: ["Walking 🚶‍♀️", "Daily steps and outdoor walks."],
  yoga: ["Yoga 🧘‍♀️", "Stretching, calm, and mindfulness."],
  sleep: ["Sleep 🌙", "Target 7–8 restful hours."],
  skincare: ["Skincare 🧴", "AM & PM skincare routine."],
  bodycare: ["Bodycare 🫧", "Moisturize, SPF, and self-care."],
  footcare: ["Footcare 🦶", "Simple weekly & daily care."],
  haircare: ["Haircare 🪮", "Oiling, wash days, and masks."],
  revision: ["Revision 🔁", "Keep your concepts fresh."],
  course: ["Course 💻", "Track lectures and modules."],
  readbook: ["Read a Book 📚", "10–15 minutes every day."],
  skills: ["Skills 🎨", "New things you are learning."],
  saving: ["Saving 🐷", "Track your savings goals."],
  shopping: ["Shopping 🛍️", "Wishlist and planned buys."],
  quotes: ["Quotes 💌", "Words that motivate you."]
};

let currentTracker = null;
function openTracker(key) {
  currentTracker = key;
  const [title, sub] = trackerMeta[key];
  document.getElementById("tracker-title").textContent = title;
  document.getElementById("tracker-sub").textContent = sub;
  if (!store.trackers[key]) store.trackers[key] = [];
  renderChecklist("tracker-list", store.trackers[key]);
}
document.getElementById("tracker-add").onclick = () => {
  const inp = document.getElementById("tracker-input");
  if (!currentTracker || !inp.value.trim()) return;
  store.trackers[currentTracker].push({ text: inp.value.trim(), done: false });
  inp.value = "";
  save();
  renderChecklist("tracker-list", store.trackers[currentTracker]);
};

// Navigation & mobile drawer
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
document.getElementById("menu-toggle").onclick = () => {
  sidebar.classList.add("open");
  overlay.classList.add("show");
};
overlay.onclick = () => {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
};

function switchView(view) {
  document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  if (trackerMeta[view]) {
    document.getElementById("view-tracker").classList.add("active");
    openTracker(view);
  } else {
    document.getElementById(`view-${view}`).classList.add("active");
  }
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
}

document.querySelectorAll("[data-view]").forEach((el) => {
  el.addEventListener("click", () => switchView(el.dataset.view));
});
    



  
