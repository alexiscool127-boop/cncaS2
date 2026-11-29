// Run the unmodified Firefox background code in Chrome's service worker.
importScripts(
  "chrome-compat.js",
  "origin.js",
  "member-auth.js",
  "references.js",
  "bundled-notes.js",
  "notes-lookup.js",
  "search-bridge.js",
  "answer-validation.js",
  "background.js"
);
