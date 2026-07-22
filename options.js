const input = document.getElementById("apiKey");
const status = document.getElementById("status");

chrome.storage.local.get("groqApiKey", ({ groqApiKey }) => {
  if (groqApiKey) input.value = groqApiKey;
});

document.getElementById("save").addEventListener("click", () => {
  const value = input.value.trim();
  chrome.storage.local.set({ groqApiKey: value }, () => {
    status.textContent = "Saved!";
    setTimeout(() => (status.textContent = ""), 1500);
  });
});