const KEY = "mytasks";
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { tasks = []; }
let filter = "all";
let catFilter = "all";

const $ = id => document.getElementById(id);
const input = $("input"), list = $("list");

$("date").textContent = new Date().toLocaleDateString("fr-FR", {weekday:"long", day:"numeric", month:"long", year:"numeric"});

const save = () => localStorage.setItem(KEY, JSON.stringify(tasks));
const today = () => new Date().toISOString().slice(0, 10);

function add() {
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ id: Date.now(), text, cat: $("cat").value, due: $("due").value, done: false });
  input.value = ""; $("due").value = "";
  save(); render();
}

function render() {
  list.innerHTML = "";
  const shown = tasks
    .filter(t => filter === "all" || (filter === "done") === t.done)
    .filter(t => catFilter === "all" || (t.cat || "Personnel") === catFilter)
    .sort((a, b) => (a.due || "9999") < (b.due || "9999") ? -1 : 1);
  shown.forEach(t => {
    const li = document.createElement("li");
    if (t.done) li.className = "done";
    const late = t.due && !t.done && t.due < today();
    if (late) li.classList.add("late");

    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = t.done;
    cb.onchange = () => { t.done = cb.checked; save(); render(); };

    const info = document.createElement("div");
    info.className = "info";
    const sp = document.createElement("span");
    sp.textContent = t.text;
    const meta = document.createElement("div");
    meta.className = "meta";
    const badge = document.createElement("span");
    badge.className = "badge"; badge.textContent = t.cat || "Personnel";
    meta.append(badge);
    if (t.due) {
      const d = new Date(t.due + "T00:00:00").toLocaleDateString("fr-FR", {day:"numeric", month:"short"});
      meta.append((late ? "⚠ En retard : " : "📅 ") + d);
    }
    info.append(sp, meta);

    const ed = document.createElement("button");
    ed.className = "edit"; ed.textContent = "✏️";
    ed.onclick = () => {
      const n = prompt("Modifier la tâche :", t.text);
      if (n && n.trim()) { t.text = n.trim(); save(); render(); }
    };
    const del = document.createElement("button");
    del.className = "del"; del.textContent = "🗑";
    del.onclick = () => { tasks = tasks.filter(x => x.id !== t.id); save(); render(); };

    li.append(cb, info, ed, del);
    list.append(li);
  });
  const done = tasks.filter(t => t.done).length;
  const pct = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  $("bar").style.width = pct + "%";
  $("stats").textContent = tasks.length ? `${done} tâche(s) terminée(s) sur ${tasks.length} (${pct} %)` : "";
  $("empty").style.display = shown.length ? "none" : "block";
}

$("addBtn").onclick = add;
input.addEventListener("keydown", e => { if (e.key === "Enter") add(); });
document.querySelectorAll(".filters button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".filters button").forEach(x => x.classList.remove("active"));
  b.classList.add("active"); filter = b.dataset.f; render();
});
$("catFilter").onchange = e => { catFilter = e.target.value; render(); };
$("clearBtn").onclick = () => { tasks = tasks.filter(t => !t.done); save(); render(); };
let dark = false;
try { dark = localStorage.getItem("theme") === "dark"; } catch (e) {}
function applyTheme() {
  document.body.classList.toggle("dark", dark);
  $("theme").textContent = dark ? "☀️" : "🌙";
}
$("theme").onclick = () => {
  dark = !dark;
  try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
  applyTheme();
};
applyTheme();
render();