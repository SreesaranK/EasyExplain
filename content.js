// content.js — runs on every page, renders the floating overlay

let lastRect = null;

// Capture the selection's bounding box at the moment the context menu opens,
// since by the time the API responds the user's selection may have changed.
document.addEventListener(
  "contextmenu",
  () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && !sel.isCollapsed) {
      lastRect = sel.getRangeAt(0).getBoundingClientRect();
    }
  },
  true
);

function removeOverlay() {
  const existing = document.getElementById("explain-this-overlay");
  if (existing) existing.remove();
}

function createOverlay() {
  removeOverlay();
  const overlay = document.createElement("div");
  overlay.id = "explain-this-overlay";
  document.body.appendChild(overlay);
  positionOverlay(overlay);
  return overlay;
}

function positionOverlay(overlay) {
  if (!lastRect) {
    // Fallback: center-ish near the top of the viewport.
    overlay.style.top = `${window.scrollY + 80}px`;
    overlay.style.left = `${window.scrollX + 80}px`;
    return;
  }
  const top = window.scrollY + lastRect.bottom + 8;
  const left = window.scrollX + lastRect.left;

  // Keep it roughly on-screen horizontally.
  const maxLeft = window.scrollX + document.documentElement.clientWidth - 340;
  overlay.style.top = `${top}px`;
  overlay.style.left = `${Math.max(window.scrollX + 8, Math.min(left, maxLeft))}px`;
}

function renderOverlay({ bodyHtml, bodyClass = "" }) {
  const overlay = document.getElementById("explain-this-overlay") || createOverlay();
  overlay.innerHTML = `
    <div class="et-header">
      <span class="et-title">Explain This</span>
      <button class="et-close" aria-label="Close">×</button>
    </div>
    <div class="et-body ${bodyClass}">${bodyHtml}</div>
  `;
  overlay.querySelector(".et-close").addEventListener("click", removeOverlay);
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "EXPLAIN_LOADING") {
    createOverlay();
    renderOverlay({ bodyHtml: "Thinking…", bodyClass: "et-loading" });
  }

  if (message.type === "EXPLAIN_RESULT") {
    renderOverlay({ bodyHtml: escapeHtml(message.result) });
  }

  if (message.type === "EXPLAIN_ERROR") {
    renderOverlay({ bodyHtml: escapeHtml(message.error), bodyClass: "et-error" });
  }
});

// Dismiss the overlay when clicking anywhere outside it.
document.addEventListener("click", (e) => {
  const overlay = document.getElementById("explain-this-overlay");
  if (overlay && !overlay.contains(e.target)) removeOverlay();
});

// Dismiss on scroll of a long distance or resize, so it doesn't float in the wrong spot.
window.addEventListener("resize", removeOverlay);