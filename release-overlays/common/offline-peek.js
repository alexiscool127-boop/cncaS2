// Moodle shortcut handler. Offline preview is entirely local and exists only
// while Alt+Z is physically held. Online mode retains the existing AI flow.
(() => {
  "use strict";
  if (globalThis.__moodleNotesPeekInstalled) return;
  globalThis.__moodleNotesPeekInstalled = true;
  let mode = "online", index = MoodleNotesMatcher.build([]);
  let held = false, preview = null, currentQuestion = "", holdSerial = 0;
  const api = typeof browser !== "undefined" ? browser : chrome;

  function loadNotes(notes) {
    const records = (Array.isArray(notes) ? notes : []).flatMap(file =>
      Array.isArray(file?.records) ? file.records : []);
    index = MoodleNotesMatcher.build(records);
    if (held) renderPreview();
  }
  api.storage.local.get(["studyMode", "userNotes"]).then(saved => {
    mode = saved.studyMode === "offline" ? "offline" : "online";
    loadNotes(saved.userNotes);
  }).catch(() => {});
  api.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if (changes.studyMode) {
      mode = changes.studyMode.newValue === "offline" ? "offline" : "online";
      hide();
    }
    if (changes.userNotes) loadNotes(changes.userNotes.newValue);
  });

  function questionUnderPointer() {
    const candidates = [...document.querySelectorAll(".que")];
    const hovered = candidates.find(block => block.matches(":hover"));
    const active = document.activeElement?.closest?.(".que");
    const visible = candidates.filter(block => {
      const rect = block.getBoundingClientRect();
      return rect.height > 0 && rect.top < innerHeight && rect.bottom > 0;
    });
    return hovered || active || (visible.length === 1 ? visible[0] : visible[0] || null);
  }

  function readQuestion(block) {
    if (!block) return { question: "", choices: [] };
    const area = block.querySelector(".qtext") || block;
    const clone = area.cloneNode(true);
    clone.querySelectorAll("script,style,svg,[hidden],.accesshide,.sr-only").forEach(node => node.remove());
    const question = (clone.innerText || clone.textContent || "").replace(/\s+/g, " ").trim().slice(0, 1400);
    const choices = [...block.querySelectorAll(".answer .r0,.answer .r1,.answer label")]
      .map(node => (node.textContent || "").replace(/\s+/g, " ").trim().slice(0, 160))
      .filter(Boolean).slice(0, 15);
    return { question, choices };
  }

  function hide() {
    held = false;
    holdSerial++;
    preview?.remove();
    preview = null;
    currentQuestion = "";
  }

  function renderPreview() {
    if (!held || mode !== "offline") return;
    const { question, choices } = readQuestion(questionUnderPointer());
    currentQuestion = question;
    const matches = MoodleNotesMatcher.search(index, question, choices, 3);
    if (!preview) {
      preview = document.createElement("aside");
      preview.id = "moodlesolver-notes-peek";
      preview.setAttribute("role", "status");
      preview.setAttribute("aria-label", "Relevant imported note passages");
      preview.style.cssText = [
        "all:initial", "position:fixed", "left:5px", "top:5px",
        "width:min(190px,44vw)", "max-height:min(126px,24vh)",
        "overflow-y:auto", "overflow-x:hidden", "box-sizing:border-box",
        "padding:4px 5px", "z-index:2147483647", "border-radius:3px",
        "background:rgba(19,29,31,.95)", "color:#e7efed",
        "font:10px/1.25 system-ui,sans-serif", "white-space:pre-wrap",
        "overflow-wrap:anywhere", "overscroll-behavior:contain",
        "box-shadow:0 1px 3px rgba(0,0,0,.25)"
      ].join(";");
      preview.addEventListener("wheel", event => {
        if (!event.cancelable) return;
        event.stopPropagation();
        event.preventDefault();
        preview.scrollTop += event.deltaY * (event.deltaMode === 1 ? 16 : 1);
      }, { passive: false });
      document.documentElement.append(preview);
    }
    const text = !question ? "Hover a Moodle question."
      : !index.passages.length ? "Add notes in the extension to search them here."
      : !matches.length ? "No reliable matching passage in your notes."
      : matches.map((m, i) => (i ? "\n\n" : "") +
        m.title + (m.section ? " · " + m.section : "") + "\n" + m.text).join("");
    preview.textContent = text;
    preview.scrollTop = 0;
  }

  window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();
    const editing = event.target?.closest?.('input:not([type="radio"]):not([type="checkbox"]),textarea,[contenteditable="true"]');
    if (editing || event.ctrlKey || event.metaKey || key !== "z" || !event.altKey) return;
    if (event.repeat || held) return;
    if (mode === "online") {
      api.runtime.sendMessage({ kind: "quizpilot-online-shortcut" }).catch(() => {});
      return;
    }
    event.preventDefault();
    held = true;
    const serial = ++holdSerial;
    // Short delay protects against a tap making the box flash.
    setTimeout(() => { if (held && holdSerial === serial) renderPreview(); }, 85);
  }, true);
  window.addEventListener("keyup", event => {
    if (event.key.toLowerCase() === "z" || event.key === "Alt") hide();
  }, true);
  window.addEventListener("blur", hide, true);
  window.addEventListener("pagehide", hide, true);
  document.addEventListener("visibilitychange", () => { if (document.hidden) hide(); });
  document.addEventListener("pointerover", () => {
    if (held && mode === "offline") {
      const question = readQuestion(questionUnderPointer()).question;
      if (question !== currentQuestion) renderPreview();
    }
  }, true);
})();
