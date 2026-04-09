const state = {
  viewYear: 0,
  viewMonth: 0,
  selectedStart: null,
  selectedEnd: null,
  activeDate: null,
  noteMode: "day",
  themeIndex: 0,
};

const THEMES = [
  {
    name: "Ocean",
    vars: {
      "--bg-1": "#f5f7fb",
      "--bg-2": "#dce8f5",
      "--accent": "#1b84cb",
      "--accent-2": "#0f4e7f",
    },
  },
  {
    name: "Sunset",
    vars: {
      "--bg-1": "#fff1e6",
      "--bg-2": "#ffe4d6",
      "--accent": "#d15a1d",
      "--accent-2": "#8b2f0f",
    },
  },
  {
    name: "Forest",
    vars: {
      "--bg-1": "#eef6ef",
      "--bg-2": "#dcecdc",
      "--accent": "#2b8a61",
      "--accent-2": "#1c5d42",
    },
  },
];

const refs = {
  grid: document.getElementById("calendar-grid"),
  monthLabel: document.getElementById("month-label"),
  heroMonth: document.getElementById("hero-month"),
  heroYear: document.getElementById("hero-year"),
  heroRibbonMonth: document.getElementById("hero-ribbon-month"),
  sheet: document.querySelector(".calendar-sheet"),
  selectionLabel: document.getElementById("selection-label"),
  notesArea: document.getElementById("notes-area"),
  savedNotesList: document.getElementById("saved-notes-list"),
  modeDayBtn: document.getElementById("mode-day"),
  modeMonthBtn: document.getElementById("mode-month"),
};

const notesStore = loadStore();

init();

function init() {
  const now = new Date();
  state.viewYear = now.getFullYear();
  state.viewMonth = now.getMonth();
  state.selectedStart = dateAtMidnight(now);
  state.activeDate = dateAtMidnight(now);

  wireEvents();
  renderAll();
}

function wireEvents() {
  document.getElementById("prev-month").addEventListener("click", () => shiftMonth(-1));
  document.getElementById("next-month").addEventListener("click", () => shiftMonth(1));
  document.getElementById("today-btn").addEventListener("click", goToToday);
  document.getElementById("clear-range-btn").addEventListener("click", clearRange);
  document.getElementById("save-note-btn").addEventListener("click", saveNote);
  document.getElementById("delete-note-btn").addEventListener("click", deleteNote);
  document.getElementById("theme-btn").addEventListener("click", cycleTheme);

  refs.modeDayBtn.addEventListener("click", () => setNoteMode("day"));
  refs.modeMonthBtn.addEventListener("click", () => setNoteMode("month"));

  window.addEventListener("keydown", onGlobalKeydown);
}

function renderAll() {
  renderHeader();
  renderCalendar();
  renderSelectionLabel();
  renderNoteEditor();
  renderSavedNotes();
}

function renderHeader() {
  const d = new Date(state.viewYear, state.viewMonth, 1);
  const monthLong = d.toLocaleString("en-US", { month: "long" });
  const monthShort = d.toLocaleString("en-US", { month: "short" }).toUpperCase();
  refs.monthLabel.textContent = `${monthLong} ${state.viewYear}`;
  refs.heroMonth.textContent = monthLong;
  refs.heroYear.textContent = String(state.viewYear);
  refs.heroRibbonMonth.textContent = monthShort;
}

function renderCalendar() {
  refs.grid.innerHTML = "";

  const first = new Date(state.viewYear, state.viewMonth, 1);
  const firstWeekdayMon = toMonFirstIndex(first.getDay());
  const daysInCurrent = daysInMonth(state.viewYear, state.viewMonth);
  const daysInPrev = daysInMonth(state.viewYear, state.viewMonth - 1);
  const totalCells = 42;

  for (let i = 0; i < totalCells; i += 1) {
    const tpl = document.getElementById("day-cell-template");
    const cell = tpl.content.firstElementChild.cloneNode(true);

    let dayNum;
    let monthOffset = 0;

    if (i < firstWeekdayMon) {
      dayNum = daysInPrev - firstWeekdayMon + i + 1;
      monthOffset = -1;
      cell.classList.add("outside");
    } else if (i >= firstWeekdayMon + daysInCurrent) {
      dayNum = i - (firstWeekdayMon + daysInCurrent) + 1;
      monthOffset = 1;
      cell.classList.add("outside");
    } else {
      dayNum = i - firstWeekdayMon + 1;
    }

    const cellDate = new Date(state.viewYear, state.viewMonth + monthOffset, dayNum);
    const key = dayKey(cellDate);
    const monthKeyStr = monthKey(cellDate);

    cell.dataset.date = isoDate(cellDate);
    cell.querySelector(".date-num").textContent = String(dayNum);

    if (isWeekend(cellDate)) {
      cell.classList.add("weekend");
    }

    if (isToday(cellDate)) {
      cell.classList.add("today");
    }

    if (notesStore.day[key]) {
      cell.classList.add("has-note");
    }

    const markerTitle = [];
    if (notesStore.day[key]) markerTitle.push("Day note saved");
    if (notesStore.month[monthKeyStr]) markerTitle.push("Month note available");
    if (markerTitle.length > 0) cell.title = markerTitle.join(" | ");

    if (isInRange(cellDate)) {
      cell.classList.add("in-range");
    }
    if (isRangeEdge(cellDate)) {
      cell.classList.add("range-edge");
    }

    cell.addEventListener("click", () => onDateClick(cellDate));
    refs.grid.appendChild(cell);
  }
}

function shiftMonth(delta) {
  const d = new Date(state.viewYear, state.viewMonth + delta, 1);
  state.viewYear = d.getFullYear();
  state.viewMonth = d.getMonth();
  refs.sheet.classList.remove("flip-anim");
  void refs.sheet.offsetWidth;
  refs.sheet.classList.add("flip-anim");
  renderAll();
}

function goToToday() {
  const now = new Date();
  state.viewYear = now.getFullYear();
  state.viewMonth = now.getMonth();
  state.selectedStart = dateAtMidnight(now);
  state.selectedEnd = null;
  state.activeDate = dateAtMidnight(now);
  renderAll();
}

function clearRange() {
  state.selectedStart = null;
  state.selectedEnd = null;
  renderAll();
}

function onDateClick(clickedDate) {
  const clicked = dateAtMidnight(clickedDate);

  if (!state.selectedStart || (state.selectedStart && state.selectedEnd)) {
    state.selectedStart = clicked;
    state.selectedEnd = null;
  } else if (state.selectedStart && !state.selectedEnd) {
    if (clicked.getTime() < state.selectedStart.getTime()) {
      state.selectedEnd = state.selectedStart;
      state.selectedStart = clicked;
    } else {
      state.selectedEnd = clicked;
    }
  }

  state.activeDate = clicked;

  const sameMonth =
    clicked.getMonth() === state.viewMonth && clicked.getFullYear() === state.viewYear;
  if (!sameMonth) {
    state.viewYear = clicked.getFullYear();
    state.viewMonth = clicked.getMonth();
  }

  renderAll();
}

function renderSelectionLabel() {
  if (!state.selectedStart) {
    refs.selectionLabel.textContent = "Select a date or range to add notes.";
    return;
  }

  if (state.selectedStart && state.selectedEnd) {
    refs.selectionLabel.textContent = `${fmtShort(state.selectedStart)} -> ${fmtShort(state.selectedEnd)}`;
    return;
  }

  refs.selectionLabel.textContent = `Selected: ${fmtShort(state.selectedStart)}`;
}

function setNoteMode(mode) {
  state.noteMode = mode;
  refs.modeDayBtn.classList.toggle("active", mode === "day");
  refs.modeMonthBtn.classList.toggle("active", mode === "month");
  renderNoteEditor();
}

function renderNoteEditor() {
  const key = getCurrentNoteKey();
  const current = getNoteByMode(key) || "";
  refs.notesArea.value = current;
}

function saveNote() {
  const key = getCurrentNoteKey();
  if (!key) {
    alert("Select a date first for day notes, or navigate to any month for month notes.");
    return;
  }

  const text = refs.notesArea.value.trim();
  const target = state.noteMode === "day" ? notesStore.day : notesStore.month;

  if (!text) {
    delete target[key];
  } else {
    target[key] = {
      text,
      updatedAt: new Date().toISOString(),
    };
  }

  persistStore();
  renderAll();
}

function deleteNote() {
  const key = getCurrentNoteKey();
  if (!key) return;
  const target = state.noteMode === "day" ? notesStore.day : notesStore.month;
  delete target[key];
  persistStore();
  renderAll();
}

function renderSavedNotes() {
  refs.savedNotesList.innerHTML = "";

  const dayEntries = Object.entries(notesStore.day).map(([key, value]) => ({
    key,
    mode: "day",
    text: value.text,
    updatedAt: value.updatedAt,
  }));
  const monthEntries = Object.entries(notesStore.month).map(([key, value]) => ({
    key,
    mode: "month",
    text: value.text,
    updatedAt: value.updatedAt,
  }));

  const entries = [...dayEntries, ...monthEntries]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 12);

  if (entries.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No notes yet. Save your first reminder.";
    refs.savedNotesList.appendChild(li);
    return;
  }

  entries.forEach((entry) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    const title = entry.mode === "day" ? fmtFromDayKey(entry.key) : fmtFromMonthKey(entry.key);
    const snippet = entry.text.length > 58 ? `${entry.text.slice(0, 58)}...` : entry.text;

    btn.innerHTML = `<strong>${entry.mode === "day" ? "Day" : "Month"} - ${title}</strong><br /><small>${escapeHtml(snippet)}</small>`;

    btn.addEventListener("click", () => {
      if (entry.mode === "day") {
        const d = fromDayKey(entry.key);
        state.viewYear = d.getFullYear();
        state.viewMonth = d.getMonth();
        state.activeDate = d;
        state.selectedStart = d;
        state.selectedEnd = null;
        setNoteMode("day");
      } else {
        const d = fromMonthKey(entry.key);
        state.viewYear = d.getFullYear();
        state.viewMonth = d.getMonth();
        setNoteMode("month");
      }
      renderAll();
    });

    li.appendChild(btn);
    refs.savedNotesList.appendChild(li);
  });
}

function onGlobalKeydown(e) {
  const ignore = ["TEXTAREA", "INPUT"].includes(document.activeElement?.tagName);
  if (ignore) return;

  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
  e.preventDefault();

  const base = state.activeDate || new Date(state.viewYear, state.viewMonth, 1);
  const next = new Date(base);

  if (e.key === "ArrowLeft") next.setDate(next.getDate() - 1);
  if (e.key === "ArrowRight") next.setDate(next.getDate() + 1);
  if (e.key === "ArrowUp") next.setDate(next.getDate() - 7);
  if (e.key === "ArrowDown") next.setDate(next.getDate() + 7);

  onDateClick(next);
}

function cycleTheme() {
  state.themeIndex = (state.themeIndex + 1) % THEMES.length;
  const theme = THEMES[state.themeIndex];

  Object.entries(theme.vars).forEach(([name, value]) => {
    document.documentElement.style.setProperty(name, value);
  });

  const button = document.getElementById("theme-btn");
  button.textContent = `Theme: ${theme.name}`;
}

function getCurrentNoteKey() {
  if (state.noteMode === "day") {
    if (state.activeDate) return dayKey(state.activeDate);
    if (state.selectedStart) return dayKey(state.selectedStart);
    return null;
  }

  return monthKey(new Date(state.viewYear, state.viewMonth, 1));
}

function getNoteByMode(key) {
  if (!key) return "";
  const record = state.noteMode === "day" ? notesStore.day[key] : notesStore.month[key];
  return record ? record.text : "";
}

function loadStore() {
  const raw = localStorage.getItem("wall-calendar-notes-v1");
  if (!raw) return { day: {}, month: {} };

  try {
    const parsed = JSON.parse(raw);
    return {
      day: parsed.day || {},
      month: parsed.month || {},
    };
  } catch (err) {
    return { day: {}, month: {} };
  }
}

function persistStore() {
  localStorage.setItem("wall-calendar-notes-v1", JSON.stringify(notesStore));
}

function isInRange(dateObj) {
  if (!state.selectedStart) return false;
  const t = dateAtMidnight(dateObj).getTime();
  const s = state.selectedStart.getTime();

  if (!state.selectedEnd) return t === s;

  const e = state.selectedEnd.getTime();
  return t >= s && t <= e;
}

function isRangeEdge(dateObj) {
  if (!state.selectedStart) return false;
  const t = dateAtMidnight(dateObj).getTime();
  const s = state.selectedStart.getTime();
  const e = state.selectedEnd ? state.selectedEnd.getTime() : NaN;
  return t === s || t === e;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function toMonFirstIndex(sunFirstDay) {
  return sunFirstDay === 0 ? 6 : sunFirstDay - 1;
}

function dateAtMidnight(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function dayKey(d) {
  return isoDate(d);
}

function monthKey(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function isoDate(d) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
}

function isToday(d) {
  const now = new Date();
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  );
}

function isWeekend(d) {
  const day = d.getDay();
  return day === 0 || day === 6;
}

function fmtShort(d) {
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function fmtFromDayKey(key) {
  return fromDayKey(key).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function fmtFromMonthKey(key) {
  const d = fromMonthKey(key);
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function fromDayKey(key) {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function fromMonthKey(key) {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1);
}

function escapeHtml(str) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
