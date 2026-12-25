const fromLanguage = document.getElementById("fromLanguage");
const toLanguage = document.getElementById("toLanguage");
const inputText = document.getElementById("inputText");
const translateBtn = document.getElementById("translateBtn");
const buttonText = document.getElementById("buttonText");
const result = document.getElementById("result");
const errorMessage = document.getElementById("errorMessage");
const copyBtn = document.getElementById("copyBtn");
const charCount = document.getElementById("charCount");

inputText.addEventListener("input", () => {
  charCount.textContent = `${inputText.value.length} / 1000`;
});

document.getElementById("clearBtn").addEventListener("click", () => {
  inputText.value = "";
  charCount.textContent = "0 / 1000";
  errorMessage.textContent = "";
  result.textContent = "Your translation will appear here.";
  copyBtn.disabled = true;
  inputText.focus();
});

document.getElementById("swapBtn").addEventListener("click", () => {
  const oldFrom = fromLanguage.value;
  fromLanguage.value = toLanguage.value;
  toLanguage.value = oldFrom;
  const oldText = inputText.value;
  if (result.textContent && result.textContent !== "Your translation will appear here." &&
      result.textContent !== "Translating...") {
    inputText.value = result.textContent;
    charCount.textContent = `${inputText.value.length} / 1000`;
    result.textContent = oldText || "Your translation will appear here.";
  }
  errorMessage.textContent = "";
});

translateBtn.addEventListener("click", async () => {
  const text = inputText.value.trim();
  const from = fromLanguage.value;
  const to = toLanguage.value;

  errorMessage.textContent = "";
  if (!text) {
    errorMessage.textContent = "Fadlan geli qoraal aad rabto in la turjumo.";
    inputText.focus();
    return;
  }
  if (from === to) {
    errorMessage.textContent = "Dooro laba luuqadood oo kala duwan.";
    return;
  }
  if (text.length > 1000) {
    errorMessage.textContent = "Qoraalku waa inuu ka yaraadaa 1000 xaraf.";
    return;
  }

  translateBtn.disabled = true;
  buttonText.textContent = "Translating...";
  result.textContent = "Translating...";
  copyBtn.disabled = true;

  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, from, to })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Translation request failed.");
    result.textContent = data.translation;
    copyBtn.disabled = !data.translation;
  } catch (err) {
    result.textContent = "Translation could not be completed.";
    errorMessage.textContent = err.message || "Network error. Hubi in server-ku socdo.";
  } finally {
    translateBtn.disabled = false;
    buttonText.textContent = "Translate";
  }
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(result.textContent);
    copyBtn.textContent = "Copied!";
    setTimeout(() => copyBtn.textContent = "Copy", 1400);
  } catch {
    errorMessage.textContent = "Copy lama samayn karin browser-kan.";
  }
});
