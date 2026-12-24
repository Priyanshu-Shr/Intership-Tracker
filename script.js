const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];
const KEY = "applications";
const $ = (id) => document.getElementById(id);

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

let applications = load();

function save() {
  localStorage.setItem(KEY, JSON.stringify(applications));
  render();
}

// textContent (not innerHTML) keeps user input from running as HTML
function create(tag, text = "") {
  const el = document.createElement(tag);
  el.textContent = text;
  return el;
}

function statusSelect(app) {
  const select = create("select");
  STATUSES.forEach((s) => select.add(new Option(s, s)));
  select.value = app.status;
  select.addEventListener("change", () => {
    app.status = select.value;
    save();
  });
  return select;
}

function render() {
  const query = $("search").value.trim().toLowerCase();
  const status = $("filter").value;
  const visible = applications.filter(
    (a) =>
      `${a.company} ${a.role}`.toLowerCase().includes(query) &&
      (!status || a.status === status)
  );

  $("list").replaceChildren(
    ...visible.map((app) => {
      const li = create("li");
      const info = create("div");
      info.append(create("strong", app.company), create("small", `${app.role} · ${app.date}`));
      const remove = create("button", "Delete");
      remove.className = "delete";
      remove.addEventListener("click", () => {
        applications = applications.filter((a) => a.id !== app.id);
        save();
      });
      li.append(info, statusSelect(app), remove);
      return li;
    })
  );

  const counts = STATUSES.map((s) => `${s}: ${applications.filter((a) => a.status === s).length}`);
  $("stats").textContent = `Total: ${applications.length} | ${counts.join(" | ")}`;
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const company = $("company").value.trim();
  const role = $("role").value.trim();
  if (!company || !role) return;
  applications.push({ id: Date.now(), company, role, date: $("date").value, status: "Applied" });
  event.target.reset();
  save();
});

STATUSES.forEach((s) => $("filter").add(new Option(s, s)));
$("search").addEventListener("input", render);
$("filter").addEventListener("change", render);
render();
