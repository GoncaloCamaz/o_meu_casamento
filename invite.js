// Partilhado pelo convite português (/invite/) e inglês (/en/invite/).
// O site de cada língua é a pasta acima do convite: / ou /en/.
const SITE = new URL("..", location.href).pathname;

const clip = document.getElementById("envelopeClip");
const envelope = clip.querySelector(".envelope-shape");
const hint = document.getElementById("inviteHint");
const hintText = hint.textContent;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
let navTimer;

function goToSite() {
  window.location.href = SITE;
}

function handleActivate() {
  if (clip.classList.contains("open")) return;
  clip.classList.add("open");
  hint.textContent = "";
  // Selo, aba e carta a sair (ver os tempos em invite.css); quando a carta
  // está cá fora, o crossfade leva-a para o site
  navTimer = setTimeout(goToSite, reduceMotion ? 300 : 1750);
}

// Enquanto o convidado olha para o envelope, vai buscando o site,
// para que ao tocar a página seguinte já esteja em cache.
function warmUpSite() {
  fetch(SITE, { credentials: "same-origin" }).catch(() => {});
  fetch("/styles.css?v=2").catch(() => {});
  fetch("/script.js?v=2").catch(() => {});
  new Image().src = "/images/noivos/foto.webp";
}
window.addEventListener("load", () => {
  if ("requestIdleCallback" in window) {
    requestIdleCallback(warmUpSite, { timeout: 1000 });
  } else {
    setTimeout(warmUpSite, 200);
  }
});

function closeEnvelope() {
  clearTimeout(navTimer);
  clip.classList.remove("open");
  hint.textContent = hintText;
}

// Ao voltar atrás, o browser pode restaurar a página tal como estava
// (back-forward cache), com o envelope aberto. Fecha-o de novo.
window.addEventListener("pageshow", (e) => {
  if (e.persisted) closeEnvelope();
});

clip.addEventListener("click", handleActivate);
clip.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    handleActivate();
  }
});

// No computador, o envelope inclina e apanha luz conforme o rato
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
  let frame;
  clip.addEventListener("pointermove", (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      envelope.style.setProperty("--ry", `${(x * 14).toFixed(2)}deg`);
      envelope.style.setProperty("--rx", `${(-y * 10).toFixed(2)}deg`);
      envelope.style.setProperty("--lx", `${(50 + x * 90).toFixed(1)}%`);
      envelope.style.setProperty("--ly", `${(50 + y * 90).toFixed(1)}%`);
    });
  });
  clip.addEventListener("pointerleave", () => {
    for (const v of ["--rx", "--ry", "--lx", "--ly"]) envelope.style.removeProperty(v);
  });
}
