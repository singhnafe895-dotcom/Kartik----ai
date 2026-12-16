
"use strict";

// STORAGE FUNCTIONS
function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    alert("Storage उपलब्ध नहीं है।");
  }
}

// PAGE NAVIGATION
const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    pages.forEach(page => page.classList.remove("active"));
    navButtons.forEach(btn => btn.classList.remove("active"));

    const selectedPage = document.getElementById(
      button.dataset.page
    );

    selectedPage.classList.add("active");
    button.classList.add("active");
  });
});

// DATE AND TIME
function updateClock() {
  const now = new Date();

  document.getElementById("dateTime").textContent =
    now.toLocaleDateString() + " | " +
    now.toLocaleTimeString();
}

updateClock();
setInterval(updateClock, 1000);

// CHAT SYSTEM
let chatHistory = readStorage("kartik5Chat", []);

if (!Array.isArray(chatHistory)) {
  chatHistory = [];
}

const chatBox = document.getElementById("chatBox");

function saveChat() {
  writeStorage("kartik5Chat", chatHistory);
}

function renderChat() {
  chatBox.replaceChildren();

  chatHistory.forEach(item => {
    const message = document.createElement("div");
    message.className = "message " + item.type;

    const content = document.createElement("div");
    content.textContent = item.text;

    const time = document.createElement("small");
    time.textContent = item.time;

    message.append(content, time);
    chatBox.appendChild(message);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

function addMessage(type, text) {
  chatHistory.push({
    type: type,
    text: text,
    time: new Date().toLocaleTimeString()
  });

  saveChat();
  renderChat();
}

// OFFLINE DEMO REPLIES
function getReply(message) {
  const text = message.toLowerCase();

  if (
    text.includes("hello") ||
    text.includes("hi") ||
    text.includes("नमस्ते")
  ) {
    return "नमस्ते! KARTIK.AI 5.0 में आपका स्वागत है।";
  }

  if (text.includes("python")) {
    return "Python एक programming language है। इसमें variables, loops, functions और projects बनाए जाते हैं।";
  }

  if (text.includes("html")) {
    return "HTML वेबसाइट का structure बनाने के काम आती है।";
  }

  if (text.includes("css")) {
    return "CSS वेबसाइट की design और styling के काम आती है।";
  }

  if (text.includes("javascript")) {
    return "JavaScript वेबसाइट में interactive features जोड़ती है।";
  }

  if (text.includes("समय") || text.includes("time")) {
    return "अभी का समय: " + new Date().toLocaleTimeString();
  }

  if (text.includes("नाम")) {
    return "मेरा नाम KARTIK.AI 5.0 है!";
  }

  return "मैं अभी Offline Demo Mode में हूँ। असली AI जवाबों के लिए सुरक्षित AI server connection जरूरी है।";
}

// VOICE OUTPUT
function speak(text) {
  if (!("speechSynthesis" in window)) {
    return;
  }

  window.speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "hi-IN";
  speech.rate = 1;

  window.speechSynthesis.speak(speech);
}

// SEND CHAT MESSAGE
function sendMessage() {
  const input = document.getElementById("userInput");
  const message = input.value.trim();

  if (!message) return;

  addMessage("user", message);
  input.value = "";

  const reply = getReply(message);

  addMessage("bot", reply);
  speak(reply);
}

document.getElementById("sendButton")
  .addEventListener("click", sendMessage);

document.getElementById("userInput")
  .addEventListener("keydown", event => {
    if (event.key === "Enter") {
      sendMessage();
    }
  });

// CLEAR CHAT
document.getElementById("clearChat")
  .addEventListener("click", () => {
    if (confirm("क्या पूरी Chat History हटानी है?")) {
      chatHistory = [];
      saveChat();
      renderChat();
    }
  });

// STOP VOICE
document.getElementById("stopVoice")
  .addEventListener("click", () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  });

// MICROPHONE INPUT
document.getElementById("micButton")
  .addEventListener("click", () => {
    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    const status = document.getElementById("micStatus");

    if (!Recognition) {
      status.textContent =
        "इस ब्राउज़र में Voice Input समर्थित नहीं है।";
      return;
    }

    const recognition = new Recognition();

    recognition.lang = "hi-IN";
    recognition.interimResults = false;

    status.textContent = "Listening...";

    recognition.onresult = event => {
      const result = event.results[0][0].transcript;

      document.getElementById("userInput").value = result;

      status.textContent = "Voice received!";
      sendMessage();
    };

    recognition.onerror = event => {
      status.textContent = "Mic Error: " + event.error;
    };

    recognition.onend = () => {
      if (status.textContent === "Listening...") {
        status.textContent = "Mic stopped.";
      }
    };

    try {
      recognition.start();
    } catch (error) {
      status.textContent = "Mic अभी शुरू नहीं हो पाया।";
    }
  });

// NOTES SYSTEM
let notes = readStorage("kartik5Notes", []);

if (!Array.isArray(notes)) {
  notes = [];
}

function renderNotes() {
  const list = document.getElementById("notesList");
  list.replaceChildren();

  notes.forEach((note, index) => {
    const card = document.createElement("div");
    card.className = "message bot";

    const content = document.createElement("p");
    content.textContent = note.text;

    const date = document.createElement("small");
    date.textContent = note.date;

    const remove = document.createElement("button");
    remove.textContent = "Delete";

    remove.addEventListener("click", () => {
      notes.splice(index, 1);
      writeStorage("kartik5Notes", notes);
      renderNotes();
    });

    card.append(content, date, remove);
    list.appendChild(card);
  });
}

// SAVE NOTE
document.getElementById("saveNote")
  .addEventListener("click", () => {
    const input = document.getElementById("noteInput");
    const text = input.value.trim();

    if (!text) {
      alert("पहले Note लिखो!");
      return;
    }

    notes.push({
      text: text,
      date: new Date().toLocaleString()
    });

    writeStorage("kartik5Notes", notes);
    input.value = "";
    renderNotes();
  });

// CALCULATOR
document.getElementById("calculateButton")
  .addEventListener("click", () => {
    const first = document.getElementById("num1").value;
    const second = document.getElementById("num2").value;
    const operation = document.getElementById("operation").value;

    if (first === "" || second === "") {
      alert("दोनों नंबर लिखो!");
      return;
    }

    const a = Number(first);
    const b = Number(second);

    let result;

    switch (operation) {
      case "+":
        result = a + b;
        break;

      case "-":
        result = a - b;
        break;

      case "*":
        result = a * b;
        break;

      case "/":
        if (b === 0) {
          alert("Zero से divide नहीं कर सकते!");
          return;
        }
        result = a / b;
        break;

      case "%":
        if (b === 0) {
          alert("Zero से remainder नहीं निकाल सकते!");
          return;
        }
        result = a % b;
        break;
    }

    document.getElementById("calcResult").textContent =
      "Result: " + result;
  });

// CODING PRACTICE LAB
let consoleMessages = [];

window.addEventListener("message", event => {
  if (
    event.data &&
    event.data.type === "kartik-console"
  ) {
    consoleMessages.push(event.data.message);

    document.getElementById("consoleOutput").textContent =
      consoleMessages.join("\n");
  }
});

document.getElementById("runCode")
  .addEventListener("click", () => {
    const html = document.getElementById("htmlCode").value;
    const css = document.getElementById("cssCode").value;
    const js = document.getElementById("jsCode").value;

    consoleMessages = [];

    document.getElementById("consoleOutput").textContent =
      "Code is running...";

    const output = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>${css}</style>
</head>
<body>

${html}

<script>
  const originalLog = console.log;

  console.log = function(...args) {
    parent.postMessage({
      type: "kartik-console",
      message: args.map(String).join(" ")
    }, "*");

    originalLog.apply(console, args);
  };

  try {
    ${js}
  } catch(error) {
    console.log("Error: " + error.message);
  }
<\/script>

</body>
</html>`;

    document.getElementById("preview").srcdoc = output;
  });

// STARTUP
renderChat();
renderNotes();
