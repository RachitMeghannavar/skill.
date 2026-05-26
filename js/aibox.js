/**
 * aibox.js — AI Student Chatbot powered by the Anthropic Messages API.
 * Requires auth.js to be loaded first.
 */

const API_KEY = "YOUR_API_KEY"; // Replace with your actual Anthropic API key

/**
 * Appends a message bubble to the chatbox and returns its element ID.
 * @param {string} role  - 'user' or 'bot'
 * @param {string} text  - Message text
 * @returns {string} The generated element ID
 */
function appendMessage(role, text) {
  const box = document.getElementById("chatbox");
  const id  = "msg-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
  const div = document.createElement("div");
  div.id = id;
  div.className = "msg msg-" + role;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
  return id;
}

/**
 * Updates the text of an existing message bubble (e.g., replaces "Thinking…").
 * @param {string} id   - Element ID returned by appendMessage
 * @param {string} text - New text
 */
function updateMessage(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

/**
 * Sends the user's message to the Anthropic API and displays the response.
 */
async function sendMessage() {
  const input = document.getElementById("chatInput");
  const text  = input.value.trim();
  if (!text) return;

  appendMessage("user", text);
  input.value = "";

  // Show a loading placeholder
  const loadingId = appendMessage("bot", "Thinking...");

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 500,
        system:
          "You are a helpful assistant for CS students. Answer questions about hackathons, certifications, technical events, and career growth in tech. Keep responses concise and practical.",
        messages: [{ role: "user", content: text }],
      }),
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || "API error " + res.status);
    }

    const data = await res.json();
    updateMessage(loadingId, data.content[0].text);
  } catch (e) {
    // Friendly fallback when key is not configured or network fails
    updateMessage(
      loadingId,
      "API key not configured yet. Once connected, I can help you with hackathons, certifications, and career growth in tech!"
    );
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("chatInput");
  if (input) {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") sendMessage();
    });
  }

  const sendBtn = document.getElementById("sendBtn");
  if (sendBtn) {
    sendBtn.addEventListener("click", sendMessage);
  }

  // Show a welcome message
  appendMessage("bot", "Hi! I'm your AI assistant for SkillNet. Ask me about hackathons, certifications, technical events, or career growth in tech.");
});
