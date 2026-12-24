(() => {
  const $ = id => document.getElementById(id);

  const api = (
    window.KARTIK_CONFIG?.API_BASE_URL || ""
  ).replace(/\/$/, "");

  const pages = [
    "chat", "notes", "calculator",
    "documents", "coding", "settings"
  ];

  document.querySelectorAll(".nav").forEach(btn => {
    btn.addEventListener("click", () => {
      pages.forEach(p =>
        $(p + "Page").classList.toggle(
          "active", p === btn.dataset.page
        )
      );

      document.querySelectorAll(".nav").forEach(b =>
        b.classList.toggle("active", b === btn)
      );

      $("sidebar").classList.remove("open");

      if (btn.dataset.page === "notes") loadNotes();
    });
  });

  $("menuBtn").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
  });

  $("newChat").addEventListener("click", () => {
    $("messages").replaceChildren();
    addBubble("New conversation started.", "assistant");

    pages.forEach(p =>
      $(p + "Page").classList.toggle("active", p === "chat")
    );
  });

  function addBubble(text, role) {
    const el = document.createElement("div");
    el.className = "bubble " + role;
    el.textContent = text;
    $("messages").append(el);
    return el;
  }

  $("chatForm").addEventListener("submit", async e => {
    e.preventDefault();

    const message = $("prompt").value.trim();
    if (!message) return;

    $("prompt").value = "";
    addBubble(message, "user");

    const waiting = addBubble("Thinking…", "assistant");
    $("sendBtn").disabled = true;

    try {
      const r = await fetch(api + "/api/chat", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({message})
      });

      const d = await r.json();
      if (!r.ok) throw Error(d.detail || "Request failed");

      waiting.textContent = d.reply;
    } catch (err) {
      waiting.textContent = "Error: " + err.message;
    } finally {
      $("sendBtn").disabled = false;
    }
  });

  async function loadNotes() {
    try {
      const r = await fetch(api + "/api/notes");
      const d = await r.json();

      if (!r.ok) throw Error("Could not load notes");

      const list = $("notesList");
      list.replaceChildren();

      d.notes.forEach(n => {
        const card = document.createElement("div");
        const p = document.createElement("p");
        p.textContent = n.content;

        const del = document.createElement("button");
        del.textContent = "Delete";

        del.onclick = async () => {
          await fetch(api + "/api/notes/" + n.id, {
            method: "DELETE"
          });
          loadNotes();
        };

        card.append(p, del);
        list.append(card);
      });
    } catch (err) {
      $("notesList").textContent = err.message;
    }
  }

  $("saveNote").addEventListener("click", async () => {
    const content = $("noteText").value.trim();
    if (!content) return;

    try {
      const r = await fetch(api + "/api/notes", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({content})
      });

      if (!r.ok) throw Error("Could not save note");

      $("noteText").value = "";
      loadNotes();
    } catch (err) {
      alert(err.message);
    }
  });

  $("calculate").addEventListener("click", async () => {
    const expression = $("calcExpression").value.trim();
    if (!expression) return;

    try {
      const r = await fetch(api + "/api/calculate", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({expression})
      });

      const d = await r.json();
      if (!r.ok) throw Error(d.detail || "Calculation failed");

      $("calcResult").textContent = "Result: " + d.result;
    } catch (err) {
      $("calcResult").textContent = err.message;
    }
  });

  async function health() {
    try {
      const r = await fetch(api + "/api/health");
      const d = await r.json();

      $("status").textContent =
        d.status === "ok" ? "Backend online" : "Backend issue";
    } catch {
      $("status").textContent = "Backend offline";
    }
  }

  health();
  loadNotes();
})();