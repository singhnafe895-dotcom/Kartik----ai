
"use strict";

// STORAGE
function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    alert("Storage उपलब्ध नहीं है!");
  }
}

// PAGE NAVIGATION
const navButtons = document.querySelectorAll(".nav-btn");
const pages = document.querySelectorAll(".page");

navButtons.forEach(button => {
  button.addEventListener("click", () => {
    pages.forEach(p => p.classList.remove("active"));
    navButtons.forEach(b => b.classList.remove("active"));

    document.getElementById(button.dataset.page)
      .classList.add("active");

    button.classList.add("active");
  });
});

// DATE AND TIME
function updateClock() {
  document.getElementById("dateTime").textContent =
    new Date().toLocaleString();
}

updateClock();
setInterval(updateClock, 1000);

// CHAT
let chatHistory = readStorage("kartik06Chat", []);

if (!Array.isArray(chatHistory)) chatHistory = [];

const chatBox = document.getElementById("chatBox");

function renderChat() {
  chatBox.replaceChildren();

  chatHistory.forEach(item => {
    const div = document.createElement("div");
    div.className = "message " + item.type;

    const content = document.createElement("div");
    content.textContent = item.text;

    const time = document.createElement("small");
    time.textContent = item.time;

    div.append(content, time);
    chatBox.appendChild(div);
  });

  chatBox.scrollTop = chatBox.scrollHeight;
}

function addMessage(type, text) {
  chatHistory.push({
    type,
    text,
    time: new Date().toLocaleTimeString()
  });

  writeStorage("kartik06Chat", chatHistory);
  renderChat();
}

function getReply(message) {
  const text = message.toLowerCase();

  if (/hello|hi|नमस्ते|हेलो/.test(text))
    return "नमस्ते! KARTIK.AI 0.6 में आपका स्वागत है!";

  if (text.includes("python"))
    return "Python एक programming language है। Python Lab में कोड लिखकर Run कर सकते हो।";

  if (text.includes("html"))
    return "HTML वेबसाइट का ढाँचा तैयार करती है।";

  if (text.includes("css"))
    return "CSS वेबसाइट की डिजाइन और रंग बदलती है।";

  if (text.includes("javascript"))
    return "JavaScript वेबसाइट में इंटरैक्टिव फीचर्स जोड़ती है।";

  if (text.includes("समय") || text.includes("time"))
    return "अभी समय है: " + new Date().toLocaleTimeString();

  if (text.includes("नाम"))
    return "मेरा नाम KARTIK.AI 0.6 है!";

  return "मैं अभी Offline Demo Mode में हूँ। असली AI जवाबों के लिए AI API Backend जोड़ना होगा।";
}

// VOICE OUTPUT
function speak(text) {
  if (!window.speechSynthesis) return;

  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "hi-IN";
  speech.rate = 1;

  speechSynthesis.speak(speech);
}

// SEND MESSAGE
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
    if (event.key === "Enter") sendMessage();
  });

// CLEAR CHAT
document.getElementById("clearChat")
  .addEventListener("click", () => {
    if (confirm("क्या Chat History हटानी है?")) {
      chatHistory = [];
      writeStorage("kartik06Chat", chatHistory);
      renderChat();
    }
  });

// STOP VOICE
document.getElementById("stopVoice")
  .addEventListener("click", () => {
    if (window.speechSynthesis) speechSynthesis.cancel();
  });

// MICROPHONE
document.getElementById("micButton")
  .addEventListener("click", () => {
    const Recognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    const status = document.getElementById("micStatus");

    if (!Recognition) {
      status.textContent = "इस ब्राउज़र में Voice Input उपलब्ध नहीं है।";
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "hi-IN";
    recognition.interimResults = false;

    status.textContent = "सुन रहा हूँ...";

    recognition.onresult = event => {
      document.getElementById("userInput").value =
        event.results[0][0].transcript;

      status.textContent = "Voice प्राप्त हुई!";
      sendMessage();
    };

    recognition.onerror = event => {
      status.textContent = "Mic Error: " + event.error;
    };

    recognition.start();
  });

// NOTES
let notes = readStorage("kartik06Notes", []);

if (!Array.isArray(notes)) notes = [];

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
      writeStorage("kartik06Notes", notes);
      renderNotes();
    });

    card.append(content, date, remove);
    list.appendChild(card);
  });
}

document.getElementById("saveNote")
  .addEventListener("click", () => {
    const input = document.getElementById("noteInput");
    const text = input.value.trim();

    if (!text) {
      alert("पहले Note लिखो!");
      return;
    }

    notes.push({
      text,
      date: new Date().toLocaleString()
    });

    writeStorage("kartik06Notes", notes);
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

// WEB CODING LAB
let consoleMessages = [];

document.getElementById("runCode")
  .addEventListener("click", () => {
    const html = document.getElementById("htmlCode").value;
    const css = document.getElementById("cssCode").value;
    const js = document.getElementById("jsCode").value;

    consoleMessages = [];

    document.getElementById("consoleOutput").textContent =
      "Code is running...";

    const output = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>${css}</style>
</head>
<body>
${html}
<script>
const oldLog = console.log;

console.log = (...args) => {
  parent.postMessage({
    type: "kartik-console",
    message: args.map(String).join(" ")
  }, "*");

  oldLog(...args);
};

window.onerror = (message) => {
  console.log("Error: " + message);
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

// RECEIVE PREVIEW CONSOLE
window.addEventListener("message", event => {
  const frame = document.getElementById("preview");

  if (event.source !== frame.contentWindow) return;
  if (!event.data || event.data.type !== "kartik-console") return;

  consoleMessages.push(event.data.message);

  document.getElementById("consoleOutput").textContent =
    consoleMessages.join("\n");
});

// SAVE AND LOAD PROJECT
document.getElementById("saveProject")
  .addEventListener("click", () => {
    const project = {
      html: document.getElementById("htmlCode").value,
      css: document.getElementById("cssCode").value,
      js: document.getElementById("jsCode").value
    };

    writeStorage("kartik06Project", project);
    alert("Project Successfully Saved!");
  });

const savedProject = readStorage("kartik06Project", null);

if (savedProject) {
  document.getElementById("htmlCode").value = savedProject.html || "";
  document.getElementById("cssCode").value = savedProject.css || "";
  document.getElementById("jsCode").value = savedProject.js || "";
}

// ACADEMY LESSONS
function loadLesson(language) {
  const lessons = {
    python: "Python: Variables, Input, If Else, Loops, Lists और Functions सीखो।",
    html: "HTML: Headings, Paragraphs, Images, Links और Forms सीखो।",
    css: "CSS: Colors, Background, Flexbox और Grid सीखो।",
    javascript: "JavaScript: Variables, Functions, Events और DOM सीखो।"
  };

  document.getElementById("lessonOutput").textContent =
    lessons[language] || "Lesson नहीं मिला।";
}

// STARTUP
renderChat();
renderNotes();
