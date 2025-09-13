// Injects floating button and a floating modal panel for summarization

(function () {
  let button = null;
  let panel = null;
  let overlay = null;
  let selectedText = "";
  let currentMode = "";

  // Summarization modes
  const MODES = [
    { label: "ELI5", value: "ELI5" },
    { label: "Gen Z", value: "Gen Z" },
    { label: "Poetic", value: "Poetic" },
    { label: "Bullets", value: "Bullets" }
  ];

  // Inject floating button
  function createButton() {
    if (button) return;
    button = document.createElement("div");
    button.id = "tt-float-btn";
    // Use image icon instead of text
    const iconUrl = chrome.runtime.getURL("icons/icon32.png");
    button.style.backgroundImage = `url("${iconUrl}")`;
    button.style.backgroundRepeat = "no-repeat";
    button.style.backgroundPosition = "center";
    button.style.backgroundSize = "60%";
    button.style.position = "absolute";
    button.style.zIndex = "2147483647";
    button.style.backgroundColor = "#fff";
    button.style.color = "#333";
    button.style.borderRadius = "50%";
    button.style.boxShadow = "0 2px 8px rgba(0,0,0,0.15)";
    button.style.width = "40px";
    button.style.height = "40px";
    button.style.display = "none";
    button.style.alignItems = "center";
    button.style.justifyContent = "center";
    button.style.fontSize = "1.5em";
    button.style.cursor = "pointer";
    button.style.border = "none";
    button.style.textAlign = "center";
    button.style.lineHeight = "40px";
    button.style.userSelect = "none";
    button.style.transition = "box-shadow 0.2s";
    button.style.boxSizing = "border-box";
    button.style.outline = "none";
    document.body.appendChild(button);

    button.addEventListener("click", (e) => {
      e.stopPropagation();
      console.log("[TextTransformer] Floating button clicked. selectedText:", selectedText);
      if (selectedText) {
        showPanel(selectedText);
        hideButton();
      }
    });
  }

  // Show button near selection
  function showButton(x, y) {
    createButton();
    button.style.top = y + "px";
    button.style.left = x + "px";
    button.style.display = "flex";
  }

  // Hide button
  function hideButton() {
    if (button) button.style.display = "none";
    selectedText = "";
  }

  // Inject or reuse floating panel
  function showPanel(text) {
    //console.log("[TextTransformer] showPanel called with text:", text);
    if (panel) {
      // If already open, just update the selected text and reset UI
      updatePanel(text);
      return;
    }

    // Remove any existing overlay/panel before creating new ones
    removePanel();

    // Overlay
    overlay = document.createElement("div");
    overlay.id = "tt-panel-overlay";
    overlay.style.position = "fixed";
    overlay.style.top = "0";
    overlay.style.left = "0";
    overlay.style.width = "100vw";
    overlay.style.height = "100vh";
    overlay.style.zIndex = "2147483646";
    overlay.style.background = "rgba(0,0,0,0.08)";
    overlay.addEventListener("mousedown", removePanel);

    // Panel
    panel = document.createElement("div");
    panel.id = "tt-panel";
    panel.style.position = "fixed";
    panel.style.top = "60px";
    panel.style.right = "40px";
    panel.style.width = "370px";
    panel.style.background = "#fff";
    panel.style.color = "#222";
    panel.style.borderRadius = "12px";
    panel.style.boxShadow = "0 4px 32px rgba(0,0,0,0.18)";
    panel.style.fontFamily = "'Segoe UI', Arial, sans-serif";
    panel.style.zIndex = "2147483647";
    panel.style.padding = "0";
    panel.style.display = "flex";
    panel.style.flexDirection = "column";
    panel.style.overflow = "hidden";

    // Modal overlay for click-outside-to-close
    const modalOverlay = document.createElement("div");
    modalOverlay.id = "tt-modal-overlay";
    modalOverlay.style.position = "fixed";
    modalOverlay.style.top = "0";
    modalOverlay.style.left = "0";
    modalOverlay.style.width = "100vw";
    modalOverlay.style.height = "100vh";
    modalOverlay.style.zIndex = "99998";
    modalOverlay.style.background = "rgba(0,0,0,0.08)";
    modalOverlay.addEventListener("mousedown", removePanel);

    // Panel inner HTML
    panel.innerHTML = `
      <div style="padding:18px 20px 8px 20px; font-weight:bold; font-size:1.15em; display:flex; justify-content:space-between; align-items:center;">
        <span>TextMorph</span>
        <button id="tt-close" style="background:none; border:none; font-size:1.2em; cursor:pointer; margin-left:10px;">×</button>
      </div>
      <div id="tt-modes" style="display:flex; gap:8px; padding:0 20px 10px 20px;">
        ${MODES.map(m => `<button class="tt-mode" data-mode="${m.value}" style="background:#e0e0e7; border:none; border-radius:6px; padding:6px 12px; cursor:pointer; font-size:0.95em;">${m.label}</button>`).join("")}
      </div>
      <div id="tt-selected-text" style="margin:0 20px 10px 20px; font-size:0.95em; color:#444; background:#f3f3f3; border-radius:6px; padding:8px; min-height:40px;">${text.length > 500 ? text.slice(0,500)+"…" : text}</div>
      <div id="tt-loading" style="margin:0 20px; display:none; color:#0078d4;">Loading...</div>
      <div id="tt-result" style="background:#f8f8fa; border-radius:6px; padding:10px; font-size:1em; min-height:80px; max-height:220px; overflow:auto; white-space:pre-wrap; margin:10px 20px 8px 20px;"></div>
      <div style="display:flex; gap:8px; padding:0 20px 18px 20px;">
        <button id="tt-resummarize" style="background:#0078d4; color:#fff; border:none; border-radius:6px; padding:8px 16px; cursor:pointer;">Re-summarize</button>
        <button id="tt-copy" style="background:#0078d4; color:#fff; border:none; border-radius:6px; padding:8px 16px; cursor:pointer;">Copy</button>
        <button id="tt-summarize-page" style="background:#0078d4; color:#fff; border:none; border-radius:6px; padding:8px 16px; cursor:pointer;">Summarize Page</button>
      </div>
    `;
    document.body.appendChild(overlay);
    document.body.appendChild(panel);

    // Close button
    const closeBtn = panel.querySelector("#tt-close");
    closeBtn && closeBtn.addEventListener("click", removePanel);

    // Mode selection
    const modeBtns = panel.querySelectorAll(".tt-mode");
    let activeModeBtn = null;
    modeBtns.forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        modeBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentMode = btn.dataset.mode;
        displaySummary(getPanelText(), currentMode);
        activeModeBtn = btn;
      });
      // Default to first mode
      if (idx === 0) {
        btn.classList.add("active");
        currentMode = btn.dataset.mode;
      }
    });

    // Re-summarize
    const resummarizeBtn = panel.querySelector("#tt-resummarize");
    resummarizeBtn && resummarizeBtn.addEventListener("click", () => {
      displaySummary(getPanelText(), currentMode);
    });

    // Copy to clipboard
    const copyBtn = panel.querySelector("#tt-copy");
    copyBtn && copyBtn.addEventListener("click", () => {
      const resultEl = panel.querySelector("#tt-result");
      if (resultEl && resultEl.textContent) {
        navigator.clipboard.writeText(resultEl.textContent);
      }
    });

    // Summarize whole page
    const summarizePageBtn = panel.querySelector("#tt-summarize-page");
    summarizePageBtn && summarizePageBtn.addEventListener("click", () => {
      const pageText = document.body.innerText;
      const selectedTextEl = panel.querySelector("#tt-selected-text");
      if (selectedTextEl) {
        selectedTextEl.textContent = pageText.length > 500 ? pageText.slice(0,500)+"…" : pageText;
      }
      displaySummary(pageText, currentMode);
    });

    // Trigger summary for default mode
    displaySummary(text, currentMode);
  }

  // Update panel text and reset result/loading
  function updatePanel(text) {
    if (!panel) return;
    const selectedTextEl = panel.querySelector("#tt-selected-text");
    if (selectedTextEl) {
      selectedTextEl.textContent = text.length > 500 ? text.slice(0,500)+"…" : text;
    }
    const resultEl = panel.querySelector("#tt-result");
    if (resultEl) resultEl.textContent = "";
    const loadingEl = panel.querySelector("#tt-loading");
    if (loadingEl) loadingEl.style.display = "none";
    // Reset mode to first
    const modeBtns = panel.querySelectorAll(".tt-mode");
    if (modeBtns.length) {
      modeBtns.forEach(b => b.classList.remove("active"));
      modeBtns[0].classList.add("active");
      currentMode = modeBtns[0].dataset.mode;
      displaySummary(text, currentMode);
    }
  }

  // Remove panel and overlay if exists
  function removePanel() {
    if (panel && panel.parentNode) {
      panel.parentNode.removeChild(panel);
      panel = null;
    }
    if (overlay && overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
      overlay = null;
    }
  }

  // Get current text in panel
  function getPanelText() {
    const selectedTextEl = panel && panel.querySelector("#tt-selected-text");
    return selectedTextEl ? selectedTextEl.textContent : "";
  }

  // Display summary in panel
  function displaySummary(text, mode) {
    const loadingEl = panel && panel.querySelector("#tt-loading");
    const resultEl = panel && panel.querySelector("#tt-result");
    if (!text || !mode || !resultEl || !loadingEl) return;
    loadingEl.style.display = "block";
    resultEl.textContent = "";
    chrome.runtime.sendMessage(
      {
        type: "TRANSFORM_TEXT",
        text,
        mode,
      },
      (responseText) => {
        loadingEl.style.display = "none";
        resultEl.textContent = responseText || "No response from model.";
      }
    );
  }

  // Listen for selection
  document.addEventListener("mouseup", () => {
    setTimeout(() => {
      const sel = window.getSelection();
      const text = sel && sel.toString().trim();
      if (text) {
        selectedText = text;
        try {
          const rect = sel.getRangeAt(0).getBoundingClientRect();
          showButton(rect.right + window.scrollX + 5, rect.top + window.scrollY - 5);
        } catch {
          hideButton();
        }
      } else {
        hideButton();
      }
    }, 10);
  });

  document.addEventListener("scroll", hideButton);
  document.addEventListener("mousedown", (e) => {
    if (button && !button.contains(e.target)) hideButton();
    // Panel close handled by overlay
  });

  // Inject minimal CSS for .tt-mode.active and system theme
  if (!document.getElementById("tt-injected-css")) {
    const style = document.createElement("style");
    style.id = "tt-injected-css";
    style.textContent = `
      :root { color-scheme: light dark; }
      #tt-panel .tt-mode.active {
        background: #0078d4 !important;
        color: #fff !important;
      }
      #tt-panel .tt-mode:hover {
        background: #c7e0fa !important;
      }
      #tt-panel::-webkit-scrollbar {
        width: 8px;
        background: #eee;
      }
      #tt-panel::-webkit-scrollbar-thumb {
        background: #ccc;
        border-radius: 4px;
      }
      #tt-panel #tt-result {
        max-height: 220px;
        overflow: auto;
      }
      @media (prefers-color-scheme: dark) {
        #tt-panel {
          background: #23272f !important;
          color: #f3f3f3 !important;
        }
        #tt-panel #tt-result {
          background: #2c313a !important;
          color: #f3f3f3 !important;
        }
        #tt-panel .tt-mode {
          background: #333 !important;
          color: #eee !important;
        }
        #tt-panel .tt-mode.active {
          background: #0078d4 !important;
          color: #fff !important;
        }
      }
    `;
    document.head.appendChild(style);
  }
})();
