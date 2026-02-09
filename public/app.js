async function fetchChores() {
  const res = await fetch("/api/chores");
  return res.ok ? res.json() : [];
}

function mapToEvent(chore) {
  return {
    id: chore.id,
    title: chore.title + (chore.assignedTo ? " — " + chore.assignedTo : ""),
    start: chore.start,
    end: chore.end,
    extendedProps: {
      assignedTo: chore.assignedTo,
      description: chore.description,
    },
  };
}

document.addEventListener("DOMContentLoaded", async function () {
  const initialChores = await fetchChores();
  const calendarEl = document.getElementById("calendar");

  const calendar = new FullCalendar.Calendar(calendarEl, {
    initialView: "dayGridMonth",
    headerToolbar: {
      left: "prev,next today",
      center: "title",
      right: "dayGridMonth,timeGridWeek,timeGridDay",
    },
    events: initialChores.map(mapToEvent),
    eventClick: async function (info) {
      const choreId = info.event.id;
      const txt = `"${info.event.title}"\nStart: ${info.event.start.toLocaleString()}\nEnd: ${info.event.end ? info.event.end.toLocaleString() : ""}\n\nActions:\nOK = Mark done (delete)\nCancel = Keep`;
      if (confirm(txt)) {
        await fetch("/api/chores/" + choreId, { method: "DELETE" });
        info.event.remove();
      }
    },
  });

  calendar.render();

  const form = document.getElementById("newForm");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const title = document.getElementById("title").value.trim();
    const start = document.getElementById("start").value;
    const end = document.getElementById("end").value;
    const assignedTo = document.getElementById("assignedTo").value.trim();
    if (!title || !start) return alert("Title and start required");

    const chore = { title, start, end, assignedTo };
    const res = await fetch("/api/chores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(chore),
    });
    if (res.ok) {
      const created = await res.json();
      calendar.addEvent(mapToEvent(created));
      form.reset();
    } else {
      alert("Failed to add chore");
    }
  });
});
