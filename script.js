// Partilhado pela versão portuguesa (/) e inglesa (/en/).
// A língua vem do <html lang>; os textos gerados aqui estão em TEXTOS.
const TEXTOS = {
  pt: {
    missa: [
      "Estamos a casar!",
      "Neste momento estamos no altar. Telemóveis em silêncio, lencinhos na mão e ninguém se oponha, por favor! 🤫💍",
    ],
    festa: [
      "Já casámos!!",
      "Agora siga para a festa! O padre já fez a parte dele, agora é a vez do DJ 🥂🕺",
    ],
    depois: [
      "Já casámos!!",
      "Obrigado a todos por fazerem parte do dia mais feliz das nossas vidas! 💛",
    ],
    whatsapp: "Olá! Confirmo a minha presença no casamento!",
    calIcs: "ou descarregar para Apple / Outlook",
  },
  en: {
    missa: [
      "We're getting married!",
      "Right now we're at the altar. Phones on silent, tissues at the ready, and nobody object, please! 🤫💍",
    ],
    festa: [
      "We're married!!",
      "Now off to the party! The priest has done his part, now it's the DJ's turn 🥂🕺",
    ],
    depois: [
      "We're married!!",
      "Thank you all for being part of the happiest day of our lives! 💛",
    ],
    whatsapp: "Hi! I'm confirming my attendance at the wedding!",
    calIcs: "or download for Apple / Outlook",
  },
};
const T = document.documentElement.lang.startsWith("en")
  ? TEXTOS.en
  : TEXTOS.pt;

// Horas em UTC: em julho Lisboa está em UTC+1 (12:00Z = 13:00 em Portugal)
const weddingDate = new Date("2027-07-03T12:00:00Z"); // 13:00 início da cerimónia
const ceremonyEnd = new Date("2027-07-03T13:00:00Z"); // 14:00 fim da cerimónia
const dayAfter = new Date("2027-07-03T23:00:00Z"); // 00:00 de 4 de julho
const cdDays = document.getElementById("cd-days");
const cdHours = document.getElementById("cd-hours");
const cdMinutes = document.getElementById("cd-minutes");
const cdSeconds = document.getElementById("cd-seconds");
const countdown = document.getElementById("countdown");
const heroTitle = document.getElementById("heroTitle");
const heroSubtitle = document.getElementById("heroSubtitle");
const heroMaps = document.getElementById("heroMaps");
const heroTable = document.getElementById("heroTable");
const hero = document.querySelector(".hero");
let countdownTimer;

// Nas fases do dia o título fica numa linha só: encolhe a letra até
// caber na largura disponível (nunca fica maior do que o normal).
function fitTitle() {
  if (!heroTitle.classList.contains("one-line")) return;
  heroTitle.style.fontSize = "";
  const style = getComputedStyle(hero);
  const available =
    hero.clientWidth -
    parseFloat(style.paddingLeft) -
    parseFloat(style.paddingRight);
  const needed = heroTitle.scrollWidth;
  if (needed > available) {
    const size = parseFloat(getComputedStyle(heroTitle).fontSize);
    heroTitle.style.fontSize = `${Math.floor((size * available) / needed) - 1}px`;
  }
}
window.addEventListener("resize", fitTitle);
document.fonts?.ready.then(fitTitle);

function setHero([title, subtitle], { maps = false, table = false } = {}) {
  countdown.style.display = "none";
  heroMaps.hidden = !maps;
  heroTable.hidden = !table;
  heroTitle.classList.add("one-line");
  if (heroSubtitle.textContent !== subtitle) heroSubtitle.textContent = subtitle;
  if (heroTitle.textContent !== title) {
    heroTitle.textContent = title;
    fitTitle();
  }
}

function updateCountdown() {
  const now = Date.now();
  const diff = weddingDate.getTime() - now;

  if (now >= dayAfter.getTime()) {
    setHero(T.depois);
    clearInterval(countdownTimer);
    return;
  }

  if (now >= ceremonyEnd.getTime()) {
    setHero(T.festa, { maps: true, table: true });
    return;
  }

  if (diff <= 0) {
    setHero(T.missa);
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  cdDays.textContent = String(days).padStart(2, "0");
  cdHours.textContent = String(hours).padStart(2, "0");
  cdMinutes.textContent = String(minutes).padStart(2, "0");
  cdSeconds.textContent = String(seconds).padStart(2, "0");
}

countdownTimer = setInterval(updateCountdown, 1000);
updateCountdown();

function decodePhone(encoded) {
  return encoded
    .split("")
    .map((d) => (Number(d) + 7) % 10)
    .join("");
}

function whatsappLink(encoded) {
  const number = "351" + decodePhone(encoded);
  const text = encodeURIComponent(T.whatsapp);
  return `https://wa.me/${number}?text=${text}`;
}

document.getElementById("whatsappGoncalo").href = whatsappLink("269287008");
document.getElementById("whatsappMargarida").href = whatsappLink("298611064");

// Calendário: um toque só. Apple (iPhone, iPad, Mac) abre o .ics no
// Calendário; os restantes vão para o Google Calendar.
(function setupCalendar() {
  const primary = document.getElementById("calPrimary");
  const alt = document.getElementById("calAlt");
  const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  if (isApple) return;
  const icsHref = primary.getAttribute("href");
  primary.href = alt.href;
  primary.target = "_blank";
  primary.rel = "noopener noreferrer";
  alt.href = icsHref;
  alt.removeAttribute("target");
  alt.removeAttribute("rel");
  alt.textContent = T.calIcs;
})();

const menuBtn = document.getElementById("menuBtn");
const mobileNav = document.getElementById("mobileNav");
const mobileNavOverlay = document.getElementById("mobileNavOverlay");

function closeMenu() {
  menuBtn.setAttribute("aria-expanded", "false");
  mobileNav.classList.remove("open");
  mobileNavOverlay.classList.remove("open");
}

function openMenu() {
  menuBtn.setAttribute("aria-expanded", "true");
  mobileNav.classList.add("open");
  mobileNavOverlay.classList.add("open");
}

menuBtn.addEventListener("click", () => {
  const isOpen = menuBtn.getAttribute("aria-expanded") === "true";
  isOpen ? closeMenu() : openMenu();
});

mobileNavOverlay.addEventListener("click", closeMenu);
document.getElementById("mobileNavClose").addEventListener("click", closeMenu);
mobileNav
  .querySelectorAll("a")
  .forEach((a) => a.addEventListener("click", closeMenu));
