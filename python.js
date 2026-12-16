
"use strict";

let pyodideInstance = null;
let pythonLoading = null;

const pythonButton = document.getElementById("runPython");
const pythonOutput = document.getElementById("pythonOutput");
const pythonStatus = document.getElementById("pythonStatus");

// LOAD PYTHON
async function initializePython() {
  if (pyodideInstance) return pyodideInstance;

  if (!pythonLoading) {
    pythonLoading = (async () => {
      pythonStatus.textContent = "Python डाउनलोड हो रहा है...";

      if (typeof loadPyodide !== "function") {
        throw new Error("Pyodide Library नहीं मिली। Internet चेक करो।");
      }

      pyodideInstance = await loadPyodide();

      pythonStatus.textContent = "Python Ready! 🐍";

      return pyodideInstance;
    })();
  }

  try {
    return await pythonLoading;
  } catch (error) {
    pythonLoading = null;
    pyodideInstance = null;
    throw error;
  }
}

// RUN PYTHON
async function runPython() {
  const code = document.getElementById("pythonCode").value;

  if (!code.trim()) {
    pythonOutput.textContent = "पहले Python Code लिखो!";
    return;
  }

  pythonButton.disabled = true;
  pythonOutput.textContent = "Python Starting...";

  let output = "";

  try {
    const pyodide = await initializePython();

    pyodide.setStdout({
      batched: text => {
        output += text + "\n";
        pythonOutput.textContent = output;
      }
    });

    pyodide.setStderr({
      batched: text => {
        output += "ERROR: " + text + "\n";
        pythonOutput.textContent = output;
      }
    });

    await pyodide.runPythonAsync(code);

    pythonOutput.textContent =
      output || "Code Successfully Executed!";

  } catch (error) {
    pythonOutput.textContent =
      "Python Error:\n" + error.message;
  } finally {
    pythonButton.disabled = false;
  }
}

// CLEAR OUTPUT
document.getElementById("clearPython")
  .addEventListener("click", () => {
    pythonOutput.textContent = "Output Cleared!";
  });

// BUTTON
pythonButton.addEventListener("click", runPython);

// INITIAL STATUS
initializePython().catch(error => {
  pythonStatus.textContent = "Python Load Failed: " + error.message;
});
