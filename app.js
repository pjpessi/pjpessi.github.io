// Minimal i18n. Translations live in locales/<code>.json and are matched by data-i18n keys.
//   data-i18n="key"        -> replaces the element's text
//   data-i18n-html         -> (add next to data-i18n) lets the translation contain links/HTML
//   data-i18n-alt="key"    -> replaces the alt text of an image
//   <time datetime="YYYY-MM"> -> month and year are formatted automatically per language
const SUPPORTED = ["en", "es"];   // to add a language: add its code here and in the <select>
const RTL = ["ar", "he", "fa", "ur"];
const cache = {};

async function load(lang) {
  if (!cache[lang]) {
    const res = await fetch(`locales/${lang}.json`);
    if (!res.ok) throw new Error(`Missing locale: ${lang}`);
    cache[lang] = await res.json();
  }
  return cache[lang];
}

async function setLang(lang) {
  if (!SUPPORTED.includes(lang)) lang = "en";
  let dict;
  try { dict = await load(lang); } catch (e) { console.error(e); return; }

  document.documentElement.lang = lang;
  document.documentElement.dir = RTL.includes(lang) ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const text = dict[el.dataset.i18n];
    if (!text) return;                         // missing key: keep the default HTML text
    if (el.hasAttribute("data-i18n-html")) el.innerHTML = text;
    else el.textContent = text;
  });

  document.querySelectorAll("[data-i18n-alt]").forEach(el => {
    const text = dict[el.dataset.i18nAlt];
    if (text) el.alt = text;
  });

  document.querySelectorAll("time[datetime]").forEach(el => {
    const [y, m] = el.getAttribute("datetime").split("-").map(Number);
    if (!y || !m) return;
    el.textContent = new Date(Date.UTC(y, m - 1, 1))
      .toLocaleDateString(lang, { month: "short", year: "numeric", timeZone: "UTC" });
  });

  if (dict["meta.title"]) document.title = dict["meta.title"];
  const meta = document.querySelector('meta[name="description"]');
  if (meta && dict["meta.desc"]) meta.content = dict["meta.desc"];

  document.getElementById("lang").value = lang;
  try { localStorage.setItem("lang", lang); } catch (e) {}
}

function initialLang() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  const browser = (navigator.language || "en").slice(0, 2);
  return [fromUrl, saved, browser].find(l => SUPPORTED.includes(l)) || "en";
}

document.getElementById("lang").addEventListener("change", e => setLang(e.target.value));
setLang(initialLang());
