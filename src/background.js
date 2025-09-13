// background.js - Service Worker for Gemini API calls

import { API_KEY, MODEL } from "./config.js";

// Gemini LLM call
async function transformText(text, mode) {
  const prompt = `Rewrite the following text in the style of ${mode}: ${text}`;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ]
        })
      }
    );
    const data = await response.json();
    // Handle Gemini API errors
    if (data.error) {
      if (
        data.error.code === 429 ||
        data.error.status === "RESOURCE_EXHAUSTED"
      ) {
        console.warn("TextMorph Gemini API rate limit exceeded!");
        return { success: false, error: "Gemini API rate limit exceeded!" };
      } else {
        console.error("TextMorph Gemini API error:", data.error);
        return { success: false, error: data.error.message || "Unknown Gemini API error." };
      }
    }

    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!resultText) {
      return { success: false, error: "No response from Gemini API." };
    }
    return { success: true, result: resultText };
  } catch (err) {
    console.error("TextMorph Gemini API call failed:", err);
    return `Error: ${err.message}`;
  }
}

// Only respond to LLM requests, do not open windows or popups
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!request) return;
  if (request.type === "TRANSFORM_TEXT") {
    (async () => {
      try {
        const prompt = `Rewrite the following text in the style of ${request.mode}: ${request.text}`;
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }]
            })
          }
        );
        const data = await response.json();
        let text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (data.error || !text) {
          text = data.error?.message || "No response from model.";
        }
        sendResponse(text);
      } catch (err) {
        sendResponse("No response from model.");
      }
    })();
    return true;
  }
});
