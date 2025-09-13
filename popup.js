// Handles UI logic, LLM calls, style selection

document.addEventListener("DOMContentLoaded", () => {
  const resultEl = document.getElementById("tt-result");
  const loadingEl = document.getElementById("tt-loading");
  const modes = document.querySelectorAll(".tt-mode");
  const copyBtn = document.getElementById("tt-copy");
  const resummarizeBtn = document.getElementById("tt-resummarize");
  const summarizePageBtn = document.getElementById("tt-summarize-page");
  const selectedTextEl = document.getElementById("tt-selected-text");

  let currentText = "";
  let currentMode = "";

  // Load selected text from storage and display it
  chrome.storage.local.get(["tt_selectedText"], (data) => {
    currentText = data.tt_selectedText || "";
    if (selectedTextEl) {
      selectedTextEl.textContent = currentText
        ? currentText.length > 500
          ? currentText.slice(0, 500) + "…"
          : currentText
        : "(No text selected)";
    }
    resultEl && (resultEl.textContent = "");
    loadingEl && (loadingEl.style.display = "none");
  });

  function displaySummary(text, mode) {
    if (!text || !mode) return;
    loadingEl && (loadingEl.style.display = "block");
    resultEl && (resultEl.textContent = "");
    chrome.runtime.sendMessage(
      {
        type: "TRANSFORM_TEXT",
        text,
        mode,
      },
      (response) => {
        loadingEl && (loadingEl.style.display = "none");
        resultEl && (resultEl.textContent = response && response.result ? response.result : "Error: No response.");
      }
    );
  }

  // Mode selection triggers summary
  modes.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentMode = btn.dataset.mode;
      modes.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      displaySummary(currentText, currentMode);
    });
  });

  // Default to first mode on load, but DO NOT trigger LLM until user clicks a style
  if (modes[0]) {
    currentMode = modes[0].dataset.mode;
    modes[0].classList.add("active");
  }

  // Re-summarize
  resummarizeBtn && resummarizeBtn.addEventListener("click", () => {
    displaySummary(currentText, currentMode);
  });

  // Copy to clipboard
  copyBtn && copyBtn.addEventListener("click", () => {
    if (resultEl && resultEl.textContent) {
      navigator.clipboard.writeText(resultEl.textContent);
    }
  });

  // Summarize whole page
  summarizePageBtn && summarizePageBtn.addEventListener("click", () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.scripting.executeScript(
          {
            target: { tabId: tabs[0].id },
            func: () => document.body.innerText,
          },
          (results) => {
            const pageText = results && results[0] && results[0].result;
            if (pageText) {
              currentText = pageText;
              if (selectedTextEl) {
                selectedTextEl.textContent =
                  pageText.length > 500 ? pageText.slice(0, 500) + "…" : pageText;
              }
              displaySummary(currentText, currentMode);
            }
          }
        );
      }
    });
  });
});
