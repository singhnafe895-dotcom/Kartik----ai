
"use strict";

// Change this to your deployed Python backend URL.
const API = "https://kartik-ai-backend-3.onrender.com";

const $ = id => document.getElementById(id);

async function request(path, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }

  return data;
}

// Load update schedule
async function loadUpdate() {
  try {
    const data = await request("/api/update");

    $("updateDate").textContent =
      new Date(data.date).toLocaleString();

    $("updateName").textContent = data.name;
    $("updateStatus").textContent =
      data.released ? "Update released" : "Scheduled update";
  } catch (error) {
    $("updateStatus").textContent =
      "Backend connection required.";
  }
}lawati request("/api/api/health") ;

// Admin editor: double-click the update card
$("updateCard").addEventListener("dblclick", () => {
  $("adminPanel").hidden = false;
});

// Also allow opening with the button
$("adminButton").onclick = () => {
  $("adminPanel").hidden = false;
};

$("closeAdmin").onclick = () => {
  $("adminPanel").hidden = true;
};

// Save update - server verifies admin token
$("saveUpdate").onclick = async () => {
  const token = $("adminToken").value.trim();

  try {
    const data = await request("/api/admin/update", {
      method: "POST",
      headers: { Authorization: "Bearer " + token },
      body: JSON.stringify({
        date: $("newDate").value,
        name: $("newName").value,
        description: $("newDescription").value
      })
    });

    $("adminMessage").textContent = data.message;
    await loadUpdate();
  } catch (error) {
    $("adminMessage").textContent = error.message;
  }
};

// AI Chat
$("sendChat").onclick = async () => {
  const message = $("chatInput").value.trim();
  if (!message) return;

  $("chatOutput").textContent = "Thinking...";

  try {
    const data = await request("/api/chat", {
      method: "POST",
      body: JSON.stringify({ message })
    });

    $("chatOutput").textContent = data.reply;
  } catch (error) {
    $("chatOutput").textContent = error.message;
  }
};

// Photo Search
$("searchImages").onclick = async () => {
  const query = $("imageQuery").value.trim();
  if (!query) return;

  $("imageResults").textContent = "Searching...";

  try {
    const data = await request(
      "/api/images?q=" + encodeURIComponent(query)
    );

    $("imageResults").replaceChildren();

    data.images.forEach(item => {
      const img = document.createElement("img");
      img.src = item.url;
      img.alt = item.alt || query;
      img.loading = "lazy";
      $("imageResults").appendChild(img);
    });
  } catch (error) {
    $("imageResults").textContent = error.message;
  }
};

// Video generation request
$("generateVideo").onclick = async () => {
  const prompt = $("videoPrompt").value.trim();
  if (!prompt) return;

  $("videoStatus").textContent = "Sending request...";

  try {
    const data = await request("/api/video", {
      method: "POST",
      body: JSON.stringify({ prompt })
    });

    $("videoStatus").textContent = data.message;
  } catch (error) {
    $("videoStatus").textContent = error.message;
  }
};

// Screen sharing - browser asks user for permission
let screenStream = null;

$("startShare").onclick = async () => {
  try {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      throw new Error("Screen sharing is not supported here. Use HTTPS and a supported browser.");
    }

    screenStream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: false
    });

    $("screenPreview").srcObject = screenStream;

    screenStream.getVideoTracks()[0].addEventListener(
      "ended", stopSharing
    );
  } catch (error) {
    alert(error.message);
  }
};

function stopSharing() {
  if (screenStream) {
    screenStream.getTracks().forEach(track => track.stop());
    screenStream = null;
  }

  $("screenPreview").srcObject = null;
}

$("stopShare").onclick = stopSharing;

// Python Lab
$("runPython").onclick = async () => {
  $("pythonOutput").textContent =
    "Python execution requires a separately configured secure sandbox. See backend setup.";
};
