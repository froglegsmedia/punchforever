(function () {
  var root = document.querySelector("[data-notes]");
  if (!root) return;

  var API = root.getAttribute("data-api");
  var MAX_BODY = 200;
  var MAX_NAME = 30;
  var PAGE = 30;

  var form = root.querySelector("[data-notes-form]");
  var bodyEl = root.querySelector("[data-note-body]");
  var nameEl = root.querySelector("[data-note-name]");
  var trapEl = root.querySelector("[data-note-trap]");
  var countEl = root.querySelector("[data-note-count]");
  var submitEl = root.querySelector("[data-note-submit]");
  var statusEl = root.querySelector("[data-note-status]");
  var heartsEl = root.querySelector("[data-note-hearts]");
  var wall = root.querySelector("[data-note-wall]");
  var emptyEl = root.querySelector("[data-note-empty]");
  var moreEl = root.querySelector("[data-note-more]");

  var next = null;
  var seen = {};
  var sending = false;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var tones = ["tone-a", "tone-b", "tone-c", "tone-d"];

  function len(s) {
    return Array.from(s).length;
  }

  function clip(s, max) {
    var chars = Array.from(s);
    return chars.length > max ? chars.slice(0, max).join("") : s;
  }

  function setStatus(text, kind) {
    statusEl.textContent = text || "";
    statusEl.className = "notes-status" + (kind ? " is-" + kind : "");
  }

  function updateCount() {
    var n = len(bodyEl.value);
    countEl.textContent = String(n);
    countEl.parentNode.className = "notes-count" + (n >= MAX_BODY - 20 ? " is-near" : "");
  }

  bodyEl.addEventListener("input", function () {
    if (len(bodyEl.value) > MAX_BODY) bodyEl.value = clip(bodyEl.value, MAX_BODY);
    updateCount();
  });
  nameEl.addEventListener("input", function () {
    if (len(nameEl.value) > MAX_NAME) nameEl.value = clip(nameEl.value, MAX_NAME);
  });

  function noteEl(note) {
    var li = document.createElement("li");
    var id = Number(note.id) || 0;
    li.className = "note-paper " + tones[id % tones.length];
    li.style.setProperty("--tilt", ((id * 37) % 7 - 3) * 0.6 + "deg");
    li.setAttribute("data-id", String(id));

    var pin = document.createElement("span");
    pin.className = "note-pin";
    pin.setAttribute("aria-hidden", "true");
    pin.textContent = "\u2665";

    var text = document.createElement("p");
    text.className = "note-text";
    text.textContent = note.body || "";

    var who = document.createElement("p");
    who.className = "note-who";
    who.textContent = note.name ? "From " + note.name : "From a friend";
    var whoHeart = document.createElement("span");
    whoHeart.className = "note-who-heart";
    whoHeart.setAttribute("aria-hidden", "true");
    whoHeart.textContent = "\u2665";
    who.appendChild(whoHeart);

    li.appendChild(pin);
    li.appendChild(text);
    li.appendChild(who);
    return li;
  }

  function syncEmpty() {
    emptyEl.hidden = wall.children.length > 0;
  }

  function addNotes(list, atTop) {
    var frag = document.createDocumentFragment();
    list.forEach(function (n) {
      var id = Number(n.id);
      if (!id || seen[id]) return;
      seen[id] = true;
      frag.appendChild(noteEl(n));
    });
    if (atTop) wall.insertBefore(frag, wall.firstChild);
    else wall.appendChild(frag);
    syncEmpty();
  }

  function load(before) {
    var url = API + "?limit=" + PAGE + (before ? "&before=" + before : "");
    moreEl.disabled = true;
    return fetch(url, { headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw new Error("load");
        return r.json();
      })
      .then(function (data) {
        addNotes(data.notes || [], false);
        next = data.next || null;
        moreEl.hidden = !next;
        moreEl.disabled = false;
        moreEl.textContent = "Show more notes";
      })
      .catch(function () {
        moreEl.disabled = false;
        if (!wall.children.length) {
          emptyEl.hidden = false;
          emptyEl.textContent = "The wall can't load right now. Please try again in a little while.";
        } else {
          moreEl.hidden = false;
          moreEl.textContent = "Couldn't load. Try again";
        }
      });
  }

  moreEl.addEventListener("click", function () {
    if (next) load(next);
    else load(0);
  });

  function floatHearts() {
    if (reduced) return;
    heartsEl.textContent = "";
    for (var i = 0; i < 5; i++) {
      var h = document.createElement("span");
      h.className = "float-heart";
      h.textContent = "\u2665";
      h.style.setProperty("--dx", (i - 2) * 14 + "px");
      h.style.animationDelay = i * 90 + "ms";
      heartsEl.appendChild(h);
    }
    setTimeout(function () {
      heartsEl.textContent = "";
    }, 2200);
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (sending) return;
    var body = bodyEl.value.trim();
    var name = nameEl.value.trim();
    if (!body) {
      setStatus("Please write a note first.", "error");
      bodyEl.focus();
      return;
    }
    sending = true;
    submitEl.disabled = true;
    submitEl.textContent = "Sending...";
    setStatus("");

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify({ body: body, name: name, website: trapEl.value })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) {
          return { ok: r.ok, data: data };
        });
      })
      .then(function (res) {
        if (!res.ok || !res.data.note) {
          throw new Error((res.data && res.data.error) || "Something went wrong. Please try again.");
        }
        var note = res.data.note;
        bodyEl.value = "";
        updateCount();
        setStatus("Thank you. Your note is on the wall.", "ok");
        floatHearts();
        if (note.id) {
          addNotes([note], true);
          var el = wall.querySelector('[data-id="' + note.id + '"]');
          if (el) {
            if (!reduced) el.classList.add("is-new");
            if (el.scrollIntoView) {
              el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
            }
          }
        }
      })
      .catch(function (err) {
        var msg = err && err.message ? err.message : "";
        if (!msg || msg === "Failed to fetch" || /NetworkError|Load failed/i.test(msg)) {
          msg = "Couldn't send that. Please check your connection and try again.";
        }
        setStatus(msg, "error");
      })
      .then(function () {
        sending = false;
        submitEl.disabled = false;
        submitEl.textContent = "Send note";
      });
  });

  updateCount();
  load(0);
})();
