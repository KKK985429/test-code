const STORAGE_KEY = "paper-signal-chat-settings";

const defaults = {
  baseUrl: "https://api.openai.com/v1",
  model: "gpt-4o-mini",
  apiKey: "",
};

const state = {
  messages: [
    {
      role: "system",
      content:
        "Ready. Add your own API base URL, model, and key, then start a conversation.",
    },
  ],
  loading: false,
  error: "",
};

const elements = {
  baseUrlInput: document.querySelector("#baseUrlInput"),
  modelInput: document.querySelector("#modelInput"),
  apiKeyInput: document.querySelector("#apiKeyInput"),
  chatForm: document.querySelector("#chatForm"),
  messageInput: document.querySelector("#messageInput"),
  messageList: document.querySelector("#messageList"),
  errorBanner: document.querySelector("#errorBanner"),
  sendButton: document.querySelector("#sendButton"),
  clearButton: document.querySelector("#clearButton"),
  statusBadge: document.querySelector("#statusBadge"),
  messageTemplate: document.querySelector("#messageTemplate"),
};

function loadSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return { ...defaults };
  }
}

function saveSettings() {
  const payload = {
    baseUrl: elements.baseUrlInput.value.trim(),
    model: elements.modelInput.value.trim(),
    apiKey: elements.apiKeyInput.value.trim(),
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

function setError(message) {
  state.error = message;
  elements.errorBanner.hidden = !message;
  elements.errorBanner.textContent = message;
  renderStatus();
}

function renderStatus() {
  elements.statusBadge.classList.remove("is-loading", "is-error");

  if (state.loading) {
    elements.statusBadge.textContent = "Sending";
    elements.statusBadge.classList.add("is-loading");
    return;
  }

  if (state.error) {
    elements.statusBadge.textContent = "Error";
    elements.statusBadge.classList.add("is-error");
    return;
  }

  elements.statusBadge.textContent = "Idle";
}

function renderMessages() {
  elements.messageList.textContent = "";

  state.messages.forEach((message, index) => {
    const fragment = elements.messageTemplate.content.cloneNode(true);
    const item = fragment.querySelector(".message");
    const role = fragment.querySelector(".message-role");
    const ordinal = fragment.querySelector(".message-index");
    const body = fragment.querySelector(".message-body");

    item.dataset.role = message.role;
    role.textContent = message.role;
    ordinal.textContent = `#${String(index + 1).padStart(2, "0")}`;
    body.textContent = message.content;

    elements.messageList.appendChild(fragment);
  });

  elements.messageList.scrollTop = elements.messageList.scrollHeight;
}

function appendMessage(role, content) {
  state.messages.push({ role, content });
  renderMessages();
}

async function sendMessage(content) {
  const settings = {
    baseUrl: elements.baseUrlInput.value.trim().replace(/\/+$/, ""),
    model: elements.modelInput.value.trim(),
    apiKey: elements.apiKeyInput.value.trim(),
  };

  if (!settings.baseUrl || !settings.model || !settings.apiKey) {
    setError("Fill in API Base URL, Model, and API Key before sending.");
    return;
  }

  setError("");
  state.loading = true;
  elements.sendButton.disabled = true;
  elements.clearButton.disabled = true;
  renderStatus();

  appendMessage("user", content);

  try {
    const response = await fetch(`${settings.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${settings.apiKey}`,
      },
      body: JSON.stringify({
        model: settings.model,
        messages: state.messages
          .filter((message) => message.role !== "system" || message.content)
          .map(({ role, content: text }) => ({ role, content: text })),
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const message =
        data?.error?.message ||
        data?.message ||
        `Request failed with status ${response.status}.`;
      throw new Error(message);
    }

    const assistantMessage =
      data?.choices?.[0]?.message?.content ||
      data?.choices?.[0]?.text ||
      "";

    if (!assistantMessage) {
      throw new Error("The API returned no assistant message.");
    }

    appendMessage("assistant", assistantMessage);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Request failed unexpectedly.";
    setError(message);
  } finally {
    state.loading = false;
    elements.sendButton.disabled = false;
    elements.clearButton.disabled = false;
    renderStatus();
  }
}

function resetConversation() {
  state.messages = [
    {
      role: "system",
      content:
        "Conversation cleared. Your connection settings are still saved locally.",
    },
  ];
  setError("");
  renderMessages();
}

function hydrateSettings() {
  const settings = loadSettings();
  elements.baseUrlInput.value = settings.baseUrl;
  elements.modelInput.value = settings.model;
  elements.apiKeyInput.value = settings.apiKey;
}

function bindEvents() {
  [elements.baseUrlInput, elements.modelInput, elements.apiKeyInput].forEach(
    (input) => {
      input.addEventListener("input", saveSettings);
    }
  );

  elements.chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const content = elements.messageInput.value.trim();
    if (!content || state.loading) return;

    elements.messageInput.value = "";
    await sendMessage(content);
  });

  elements.messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      elements.chatForm.requestSubmit();
    }
  });

  elements.clearButton.addEventListener("click", resetConversation);
}

hydrateSettings();
bindEvents();
renderMessages();
renderStatus();
