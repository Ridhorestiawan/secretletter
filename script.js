const $ = (id) => document.getElementById(id);

function isEmojiChar(c) {
  const cp = c.codePointAt(0);
  return (
    (cp >= 0x1f000 && cp <= 0x1faff) ||
    (cp >= 0x1f1e6 && cp <= 0x1f1ff) ||
    (cp >= 0x2600 && cp <= 0x27bf) ||
    (cp >= 0x2b00 && cp <= 0x2bff) ||
    (cp >= 0x2190 && cp <= 0x21ff) ||
    (cp >= 0x2300 && cp <= 0x23ff) ||
    cp === 0xfe0f ||
    cp === 0x20e3
  );
}

function splitEmojiClusters(text) {
  const clusters = [];
  let plain = "";
  const flushPlain = () => {
    if (plain) {
      clusters.push({ emoji: false, text: plain });
      plain = "";
    }
  };
  const cps = [...text];
  for (let i = 0; i < cps.length; i++) {
    const c = cps[i];
    if (!isEmojiChar(c)) {
      plain += c;
      continue;
    }
    flushPlain();
    let cluster = c;
    while (i + 1 < cps.length) {
      const n = cps[i + 1];
      const ncp = n.codePointAt(0);
      if (ncp === 0xfe0f || (ncp >= 0x1f3fb && ncp <= 0x1f3ff) || ncp === 0x20e3) {
        cluster += n;
        i++;
        continue;
      }
      if (ncp === 0x200d && i + 2 < cps.length && isEmojiChar(cps[i + 2])) {
        cluster += n + cps[i + 2];
        i += 2;
        continue;
      }
      break;
    }
    clusters.push({ emoji: true, text: cluster });
  }
  flushPlain();
  return clusters;
}

function buildEmojiImg(emoji) {
  const span = document.createElement("span");
  span.setAttribute("data-emoji", "1");
  const img = document.createElement("img");
  img.className = "emoji";
  img.alt = emoji;
  img.draggable = false;
  img.src = "https://emojicdn.elk.sh/" + encodeURIComponent(emoji) + "?style=apple";
  img.onerror = () => {
    span.textContent = emoji;
  };
  span.appendChild(img);
  return span;
}

function applyAppleEmoji() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentNode;
      if (p && p.hasAttribute && p.hasAttribute("data-emoji")) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((node) => {
    const text = node.nodeValue;
    if (!text) return;
    const clusters = splitEmojiClusters(text);
    if (!clusters.some((cl) => cl.emoji)) return;
    const frag = document.createDocumentFragment();
    clusters.forEach((cl) => {
      if (cl.emoji) {
        frag.appendChild(buildEmojiImg(cl.text));
      } else {
        frag.appendChild(document.createTextNode(cl.text));
      }
    });
    node.parentNode.replaceChild(frag, node);
  });
}

if (typeof MutationObserver !== "undefined") {
  new MutationObserver(() => applyAppleEmoji()).observe(document.body, {
    childList: true,
    subtree: true,
  });
}

function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $(id).classList.add("active");
}

function setText(id, txt) {
  $(id).textContent = txt;
}

function typeText(el, text, speed, done) {
  const caret = document.createElement("span");
  caret.className = "caret";
  el.textContent = "";
  el.appendChild(caret);
  let i = 0;
  function tick() {
    i++;
    el.textContent = text.slice(0, i);
    el.appendChild(caret);
    if (i < text.length) {
      setTimeout(tick, speed + Math.random() * 25);
    } else {
      caret.remove();
      if (done) done();
    }
  }
  tick();
}

function initTexts() {
  $("startBtn").classList.add("hidden");
  setText("pinTitle", MESSAGES.pinTitle.replace("{name}", CRUSH_NAME));
  setText("envTitle", MESSAGES.envTitle.replace("{name}", CRUSH_NAME));
  setText("envHint", MESSAGES.envHint);
  setText("letterBtn", MESSAGES.letterContinue);
  buildLetter();
  setText("pinHint", MESSAGES.pinHint);
  setText("pinCheck", MESSAGES.pinCheckLabel);
  setText("pinHintBtn", MESSAGES.hintButton);
  setText("qLine1", MESSAGES.question + CRUSH_NAME + MESSAGES.question2);
  setText("qLine2", "💘");
  setText("qText1", MESSAGES.questionText);
  setText("qText2", MESSAGES.questionText2);
  setText("yesBtn", MESSAGES.yesButton);
  setText("noBtn", MESSAGES.noButton);
  setText("taunt", MESSAGES.noTaunt);
  setText("sTitle", MESSAGES.successTitle);
  setText("sSub", MESSAGES.successSub);
  setText("sText", MESSAGES.successText);
  setText("restartBtn", MESSAGES.restartButton);
}

function captionFor(i) {
  return PHOTO_CAPTIONS[i % PHOTO_CAPTIONS.length];
}

function buildGallery(wrap, photos) {
  wrap.innerHTML = "";
  photos.forEach((src, i) => {
    const p = document.createElement("div");
    p.className = "polaroid" + (i === 0 ? " featured" : "");
    p.innerHTML = `<img src="${src}" alt="foto ${i + 1}" onerror="this.parentElement.style.display='none'">` +
      `<div class="cap">${captionFor(i)}</div>`;
    wrap.appendChild(p);
  });
}

function shuffled(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const bgHeartChars = ["💗", "💖", "💘", "💕", "🩷"];
function spawnBgHearts() {
  const bg = $("hearts-bg");
  const n = window.innerWidth < 480 ? 12 : 20;
  for (let i = 0; i < n; i++) {
    const h = document.createElement("div");
    h.className = "bg-heart";
    h.textContent = bgHeartChars[Math.floor(Math.random() * bgHeartChars.length)];
    h.style.left = Math.random() * 100 + "vw";
    h.style.fontSize = 16 + Math.random() * 30 + "px";
    h.style.animationDuration = 8 + Math.random() * 12 + "s";
    h.style.animationDelay = -Math.random() * 20 + "s";
    bg.appendChild(h);
  }
}

function spawnConfettiHearts(n) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement("div");
    c.className = "confetti-heart";
    c.textContent = bgHeartChars[Math.floor(Math.random() * bgHeartChars.length)];
    c.style.left = Math.random() * 100 + "vw";
    c.style.fontSize = 18 + Math.random() * 30 + "px";
    c.style.animationDuration = 2.5 + Math.random() * 2.5 + "s";
    c.style.animationDelay = Math.random() * 1.5 + "s";
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6000);
  }
}

let pinInput = "";

function startPin() {
  pinInput = "";
  $("pinWrong").classList.add("hidden");
  $("pinHintShow").classList.add("hidden");
  renderPinDots();
  showScreen("screen-pin");
}

function renderPinDots() {
  const dots = $("pinDots").children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].textContent = i < pinInput.length ? "💗" : "";
    dots[i].classList.toggle("filled", i < pinInput.length);
  }
}

function pressDigit(d) {
  if (pinInput.length >= 6) return;
  pinInput += d;
  $("pinWrong").classList.add("hidden");
  renderPinDots();
}

function pinBackspace() {
  pinInput = pinInput.slice(0, -1);
  renderPinDots();
}

function pinClear() {
  pinInput = "";
  renderPinDots();
}

function checkPin() {
  if (pinInput.length < 6) return;
  if (pinInput === PIN) {
    $("pinWrong").classList.add("hidden");
    burstHearts(window.innerWidth / 2, window.innerHeight / 2, 24);
    spawnConfettiHearts(30);
    setTimeout(openEnvelope, 1200);
  } else {
    const box = document.querySelector(".pin-box");
    box.classList.remove("shake");
    void box.offsetWidth;
    box.classList.add("shake");
    $("pinWrong").textContent = MESSAGES.wrongPin;
    $("pinWrong").classList.remove("hidden");
  }
}

function togglePinHint() {
  const el = $("pinHintShow");
  el.textContent = MESSAGES.hintText;
  el.classList.toggle("hidden");
}

function burstHearts(x, y, n) {
  const chars = ["💘", "💖", "💗", "❤️", "💕"];
  for (let i = 0; i < n; i++) {
    const p = document.createElement("div");
    p.className = "confetti-heart";
    p.textContent = chars[Math.floor(Math.random() * chars.length)];
    p.style.left = x + "px";
    p.style.top = y + "px";
    p.style.position = "fixed";
    p.style.zIndex = 25;
    p.style.fontSize = 18 + Math.random() * 24 + "px";
    p.style.animation = "none";
    p.style.transition = "none";
    document.body.appendChild(p);

    const dx = (Math.random() - 0.5) * 320;
    const dy = (Math.random() - 0.5) * 320;
    p.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 400, easing: "cubic-bezier(0.25,0.46,0.45,0.94)" }
    ).onfinish = () => p.remove();
  }
}

let noRunTimer = null;
let noResetTimer = null;

function startQuestion() {
  const yes = $("yesBtn");
  yes.style.transform = "";
  clearInterval(noRunTimer);
  clearTimeout(noResetTimer);
  noRunTimer = null;
  noResetTimer = null;
  resetNoBtn();
  $("taunt").classList.add("hidden");
  buildGallery($("galleryQuestion"), shuffled(PHOTOS));
  showScreen("screen-question");
}

function growYesBtn() {
  const yes = $("yesBtn");
  const scale = parseFloat(yes.dataset.scale || "1") + 0.18;
  yes.dataset.scale = scale;
  yes.style.transform = `scale(${Math.min(scale, 2.6)})`;
  yes.classList.remove("wiggle");
  void yes.offsetWidth;
  yes.classList.add("wiggle");
}

function placeNoRandomly() {
  const no = $("noBtn");
  const maxX = window.innerWidth - no.offsetWidth - 16;
  const maxY = window.innerHeight - no.offsetHeight - 16;
  no.style.position = "fixed";
  no.style.zIndex = "60";
  no.style.transition = "left 0.22s ease, top 0.22s ease";
  no.style.left = (16 + Math.random() * Math.max(maxX, 0)) + "px";
  no.style.top = (16 + Math.random() * Math.max(maxY, 0)) + "px";
}

function resetNoBtn() {
  const no = $("noBtn");
  no.style.position = "static";
  no.style.left = "auto";
  no.style.top = "auto";
  no.style.zIndex = "";
  no.style.transition = "none";
}

function dodgeNoBtn() {
  $("taunt").classList.remove("hidden");
  clearInterval(noRunTimer);
  noRunTimer = null;
  clearTimeout(noResetTimer);
  growYesBtn();
  placeNoRandomly();
  noResetTimer = setTimeout(resetNoBtn, 700);
}

function runAwayNoBtn() {
  $("taunt").classList.remove("hidden");
  clearInterval(noRunTimer);
  clearTimeout(noResetTimer);
  growYesBtn();
  placeNoRandomly();

  let i = 0;
  const steps = 6 + Math.floor(Math.random() * 4);
  noRunTimer = setInterval(() => {
    placeNoRandomly();
    i++;
    if (i >= steps) {
      clearInterval(noRunTimer);
      noRunTimer = null;
      resetNoBtn();
    }
  }, 260);
}

function onYes() {
  spawnConfettiHearts(50);
  showScreen("screen-success");
  setTimeout(() => spawnConfettiHearts(30), 600);
  setTimeout(() => spawnConfettiHearts(30), 1300);
}

function openEnvelope() {
  $("envelopeWrap").classList.remove("open");
  showScreen("screen-envelope");
}

function onEnvelopeClick() {
  const wrap = $("envelopeWrap");
  if (wrap.classList.contains("open")) return;
  wrap.classList.add("open");
  $("envHint").textContent = MESSAGES.envHintOpen || "";
  setTimeout(showLetter, 1300);
}

function showLetter() {
  showScreen("screen-letter");
  spawnConfettiHearts(12);
}

function buildLetter() {
  setText("letterTitle", LETTER.title);
  setText("letterGreet", LETTER.greeting);
  const body = $("letterBody");
  body.innerHTML = "";
  LETTER.paragraphs.forEach((p) => {
    const el = document.createElement("p");
    el.textContent = p;
    body.appendChild(el);
  });
  setText("letterClose", LETTER.closing);
  setText("letterSign", LETTER.signature);
}

$("startBtn").addEventListener("click", startPin);
$("restartBtn").addEventListener("click", startPin);
$("pinCheck").addEventListener("click", checkPin);
$("pinHintBtn").addEventListener("click", togglePinHint);
$("envelopeWrap").addEventListener("click", onEnvelopeClick);
$("letterBtn").addEventListener("click", startQuestion);
document.querySelectorAll(".key").forEach((k) => {
  k.addEventListener("click", () => {
    if (k.dataset.digit) pressDigit(k.dataset.digit);
    else if (k.dataset.action === "back") pinBackspace();
    else if (k.dataset.action === "clear") pinClear();
  });
});
window.addEventListener("keydown", (e) => {
  if (!$("screen-pin").classList.contains("active")) return;
  if (/^[0-9]$/.test(e.key)) pressDigit(e.key);
  else if (e.key === "Backspace") pinBackspace();
  else if (e.key === "Enter") checkPin();
  else if (e.key === "Escape") pinClear();
});
$("noBtn").addEventListener("mouseenter", dodgeNoBtn);
$("noBtn").addEventListener("click", runAwayNoBtn);
$("yesBtn").addEventListener("click", onYes);

initTexts();
buildGallery($("gallery"), PHOTOS);
buildGallery($("gallerySuccess"), PHOTOS);
spawnBgHearts();
applyAppleEmoji();

typeText($("introTitle"), MESSAGES.introTitle.replace("{name}", CRUSH_NAME), 40, () => {
  typeText($("introSub"), MESSAGES.introSub.replace("{name}", CRUSH_NAME), 32, () => {
    const btn = $("startBtn");
    btn.textContent = MESSAGES.startButton;
    btn.classList.remove("hidden");
    btn.classList.add("btn-appear");
  });
});
