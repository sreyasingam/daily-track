onst today = new Date().toISOString().split("T")[0];
document.getElementById("today-date").textContent = today;

const STORAGE_KEY = "dailyTrackData";
const allData = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");

if (!allData[today]) {
  allData[today] = {
    water: 0,
    supplements: false,
    fruit: false,
    gym: false,
    yoga: false,
    walkMins: 0,
    sessions: []
  };
}

const day = allData[today];
const save = () => localStorage.setItem(STORAGE_KEY, JSON.stringify(allData));

// Water
const waterCount = document.getElementById("water-count");
waterCount.textContent = day.water;

document.getElementById("water-plus").onclick = () => {
  day.water++;
  waterCount.textContent = day.water;
  save();
};

document.getElementById("water-minus").onclick = () => {
  if (day.water > 0) day.water--;
  waterCount.textContent = day.water;
  save();
};

// Checkboxes
["supplements", "fruit", "gym", "yoga"].forEach((key) => {
  const el = document.getElementById(`chk-${key}`);
  el.checked = day[key];
  el.onchange = () => {
    day[key] = el.checked;
    save();
  };
});

// Walking
const walkInput = document.getElementById("walk-mins");
walkInput.value = day.walkMins;
walkInput.oninput = () => {
  day.walkMins = Number(walkInput.value) || 0;
  save();
};

// Focus Timer (25 min)
let timeLeft = 25 * 60;
let timerId = null;
const timerDisplay = document.getElementById("timer-display");
const sessionList = document.getElementById("session-list");
const topicInput = document.getElementById("session-topic");

function renderTimer() {
  const m = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const s = String(timeLeft % 60).padStart(2, "0");
  timerDisplay.textContent = `${m}:${s}`;
}

function renderSessions() {
  sessionList.innerHTML = day.sessions.map((s) => `<li>${s}</li>`).join("");
}

document.getElementById("start-btn").onclick = () => {
  if (timerId) return;
  timerId = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      renderTimer();
    } else {
      clearInterval(timerId);
      timerId = null;
      const topic = topicInput.value.trim() || "Study session";
      day.sessions.push(`${topic} (25 min)`);
      topicInput.value = "";
      save();
      renderSessions();
      timeLeft = 25 * 60;
      renderTimer();
      alert("Focus session complete!");
    }
  }, 1000);
};

document.getElementById("pause-btn").onclick = () => {
  clearInterval(timerId);
  timerId = null;
};

document.getElementById("reset-btn").onclick = () => {
  clearInterval(timerId);
  timerId = null;
  timeLeft = 25 * 60;
  renderTimer();
};

renderTimer();
renderSessions();

     
