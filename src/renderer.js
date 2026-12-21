const themes = ["lilac", "ocean", "sunset", "moss"];
const $ = (selector) => document.querySelector(selector);
const audio = new Audio();
let playlist = [];
let trackIndex = -1;
let toastTimer;

function updateClock() {
  const now = new Date();
  $("#clock").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
  $("#date").textContent = now.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
}

function formatTime(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function renderTrack() {
  const file = playlist[trackIndex]?.file;
  $("#track-title").textContent = file ? file.name.replace(/\.[^.]+$/, "") : "Add a track";
  $("#track-artist").textContent = file ? "Local audio · on this device" : "Play music from your device";
  $("#duration").textContent = file && Number.isFinite(audio.duration) ? formatTime(Math.floor(audio.duration)) : "0:00";
  $("#play-button").textContent = audio.paused ? "▶" : "Ⅱ";
  $("#play-button").setAttribute("aria-label", audio.paused ? "Play" : "Pause");
  updateProgress();
}

function updateProgress() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  $("#progress").value = duration ? Math.round((audio.currentTime / duration) * 100) : 0;
  $("#elapsed").textContent = formatTime(Math.floor(audio.currentTime || 0));
}

function selectTrack(direction) {
  if (playlist.length === 0) {
    showToast("Add an audio file from your device first");
    return;
  }
  trackIndex = (trackIndex + direction + playlist.length) % playlist.length;
  audio.src = playlist[trackIndex].url;
  renderTrack();
  audio.play().catch(() => showToast("This audio file could not be played"));
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 1900);
}

function setTheme(theme) {
  if (!themes.includes(theme)) return;
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("resin-theme", theme);
  document.querySelectorAll(".theme-dot").forEach((button) => {
    button.classList.toggle("selected", button.dataset.theme === theme);
  });
}

updateClock();
setInterval(updateClock, 1000);

const savedTheme = localStorage.getItem("resin-theme");
setTheme(themes.includes(savedTheme) ? savedTheme : "lilac");
const savedNote = localStorage.getItem("resin-note");
if (savedNote) $("#focus-note").textContent = savedNote;

$("#audio-files").addEventListener("change", (event) => {
  playlist.forEach((track) => URL.revokeObjectURL(track.url));
  audio.pause();
  playlist = Array.from(event.currentTarget.files || []).map((file) => ({
    file,
    url: URL.createObjectURL(file)
  }));
  trackIndex = playlist.length ? 0 : -1;
  if (trackIndex >= 0) {
    audio.src = playlist[trackIndex].url;
  } else {
    audio.removeAttribute("src");
  }
  renderTrack();
});
audio.addEventListener("loadedmetadata", renderTrack);
audio.addEventListener("timeupdate", updateProgress);
audio.addEventListener("play", renderTrack);
audio.addEventListener("pause", renderTrack);
audio.addEventListener("ended", () => {
  if (playlist.length > 1) selectTrack(1);
  else {
    audio.currentTime = 0;
    renderTrack();
  }
});
renderTrack();

document.querySelectorAll(".theme-dot").forEach((button) => {
  button.addEventListener("click", () => setTheme(button.dataset.theme));
});

$("#play-button").addEventListener("click", (event) => {
  if (trackIndex < 0) {
    showToast("Add an audio file from your device first");
    return;
  }
  if (audio.paused) audio.play().catch(() => showToast("This audio file could not be played"));
  else audio.pause();
});
$("#previous-button").addEventListener("click", () => selectTrack(-1));
$("#next-button").addEventListener("click", () => selectTrack(1));
$("#progress").addEventListener("input", (event) => {
  if (!Number.isFinite(audio.duration)) return;
  audio.currentTime = (Number(event.currentTarget.value) / 100) * audio.duration;
  updateProgress();
});

$("#like-button").addEventListener("click", (event) => {
  const liked = event.currentTarget.classList.toggle("liked");
  event.currentTarget.textContent = liked ? "♥" : "♡";
});
["shuffle-button", "repeat-button"].forEach((id) => {
  $(`#${id}`).addEventListener("click", (event) => {
    const enabled = event.currentTarget.classList.toggle("enabled");
    if (id === "repeat-button") audio.loop = enabled;
    showToast(`${id === "shuffle-button" ? "Shuffle" : "Repeat"} ${event.currentTarget.classList.contains("enabled") ? "on" : "off"}`);
  });
});
$("#shuffle-button").addEventListener("click", (event) => {
  if (!event.currentTarget.classList.contains("enabled") || playlist.length < 2) return;
  const currentTrack = playlist[trackIndex];
  const remaining = playlist.filter((track) => track !== currentTrack);
  for (let index = remaining.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [remaining[index], remaining[swapIndex]] = [remaining[swapIndex], remaining[index]];
  }
  playlist = [currentTrack, ...remaining];
  trackIndex = 0;
});

$("#edit-note").addEventListener("click", () => {
  const note = $("#focus-note");
  const editing = note.getAttribute("contenteditable") === "true";
  note.setAttribute("contenteditable", String(!editing));
  $("#edit-note").textContent = editing ? "EDIT" : "SAVE";
  if (editing) {
    localStorage.setItem("resin-note", note.textContent.trim());
    showToast("Your note is saved");
  } else {
    note.focus();
  }
});

$("#pin-button").addEventListener("click", (event) => {
  const pinned = !event.currentTarget.classList.contains("active");
  event.currentTarget.classList.toggle("active", pinned);
  window.resin?.setAlwaysOnTop(pinned);
  showToast(pinned ? "RESIN stays on top" : "Always on top is off");
});
$("#pin-button").classList.add("active");
$("#minimize-button").addEventListener("click", () => window.resin?.minimize());
$("#close-button").addEventListener("click", () => window.resin?.close());
$("#settings-button").addEventListener("click", () => showToast("Pick a color dot to change your theme"));
