/* Pocket Wisdom - Random Quote & Advice Generator
 * Fetches a new quote/advice on each click, with Copy and Share buttons.
 * APIs (free, no key):
 *   Quotes : https://dummyjson.com/quotes/random
 *   Advice : https://api.adviceslip.com/advice
 * If the network fails, a built-in list of quotes is used instead.
 */

// ---------- 1. Grab elements ----------
const card      = document.getElementById("card");
const textEl    = document.getElementById("text");
const authorEl  = document.getElementById("author");
const newBtn    = document.getElementById("newBtn");
const copyBtn   = document.getElementById("copyBtn");
const shareBtn  = document.getElementById("shareBtn");
const statusEl  = document.getElementById("status");
const toastEl   = document.getElementById("toast");
const tabs      = document.querySelectorAll(".tab");

// ---------- 2. State ----------
let mode = "quote";          // "quote" or "advice"
let current = { text: "", author: "" };
let toastTimer;

// ---------- 3. Offline backup content ----------
const backupQuotes = [
  { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Whether you think you can or you think you can't, you're right.", author: "Henry Ford" },
  { text: "Well done is better than well said.", author: "Benjamin Franklin" },
  { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
  { text: "You miss 100% of the shots you don't take.", author: "Wayne Gretzky" },
  { text: "Dream big and dare to fail.", author: "Norman Vaughan" }
];

const backupAdvice = [
  "Take breaks. Your best ideas often arrive when you step away.",
  "Done is better than perfect. Ship it, then improve it.",
  "Drink water before you reach for another coffee.",
  "Read the error message. It usually tells you the answer.",
  "Start with the smallest next step."
];

// ---------- 4. Fetch helpers ----------
async function fetchQuote() {
  const res = await fetch("https://dummyjson.com/quotes/random");
  if (!res.ok) throw new Error("Quote API error");
  const data = await res.json();
  return { text: data.quote, author: data.author };
}

async function fetchAdvice() {
  // The timestamp stops the browser from caching the previous answer
  const res = await fetch("https://api.adviceslip.com/advice?t=" + Date.now(), { cache: "no-store" });
  if (!res.ok) throw new Error("Advice API error");
  const data = await res.json();
  return { text: data.slip.advice, author: "" };
}

function pickBackup() {
  if (mode === "quote") {
    return backupQuotes[Math.floor(Math.random() * backupQuotes.length)];
  }
  const text = backupAdvice[Math.floor(Math.random() * backupAdvice.length)];
  return { text, author: "" };
}

// ---------- 5. Show content ----------
function render(item) {
  current = item;
  textEl.textContent = item.text;
  authorEl.textContent = item.author ? "\u2014 " + item.author : "";
  copyBtn.disabled = false;
  shareBtn.disabled = false;

  // restart the small fade-in animation
  card.classList.remove("swap");
  void card.offsetWidth;
  card.classList.add("swap");
}

async function loadNew() {
  card.classList.add("is-loading");
  card.setAttribute("aria-busy", "true");
  newBtn.disabled = true;
  statusEl.textContent = "";

  try {
    const item = mode === "quote" ? await fetchQuote() : await fetchAdvice();
    render(item);
  } catch (err) {
    console.error(err);
    render(pickBackup());
    statusEl.textContent = "Couldn't reach the server, so this one comes from the built-in list.";
  } finally {
    card.classList.remove("is-loading");
    card.setAttribute("aria-busy", "false");
    newBtn.disabled = false;
  }
}

// ---------- 6. Copy ----------
function formatForShare() {
  return current.author
    ? "\u201C" + current.text + "\u201D \u2014 " + current.author
    : "\u201C" + current.text + "\u201D";
}

async function copyText() {
  const value = formatForShare();
  try {
    await navigator.clipboard.writeText(value);
  } catch (e) {
    // Fallback for older browsers or file:// pages
    const temp = document.createElement("textarea");
    temp.value = value;
    temp.style.position = "fixed";
    temp.style.opacity = "0";
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    temp.remove();
  }
  showToast("Copied to clipboard");
}

// ---------- 7. Share ----------
async function shareText() {
  const value = formatForShare();

  // Native share sheet (mobile and some desktop browsers)
  if (navigator.share) {
    try {
      await navigator.share({ title: "Pocket Wisdom", text: value });
      return;
    } catch (err) {
      if (err.name === "AbortError") return;   // user closed the sheet
    }
  }
  // Fallback: open an X (Twitter) post window
  const url = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(value);
  window.open(url, "_blank", "noopener,noreferrer");
}

// ---------- 8. Toast message ----------
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 1800);
}

// ---------- 9. Tabs ----------
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    mode = tab.dataset.type;
    tabs.forEach(t => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
    });
    newBtn.textContent = mode === "quote" ? "New quote" : "New advice";
    loadNew();
  });
});

// ---------- 10. Events ----------
newBtn.addEventListener("click", loadNew);
copyBtn.addEventListener("click", copyText);
shareBtn.addEventListener("click", shareText);

document.addEventListener("keydown", e => {
  if (e.target.closest("button")) return;       // don't double-trigger on buttons
  if (e.code === "Space" || e.key.toLowerCase() === "n") {
    e.preventDefault();
    if (!newBtn.disabled) loadNew();
  }
});

// Load the first quote when the page opens
loadNew();
