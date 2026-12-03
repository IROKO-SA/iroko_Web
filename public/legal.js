const toggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation-principale");
const links = [...navigation.querySelectorAll("a")];

function setMenuOpen(open) {
  navigation.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
  toggle.innerHTML = open
    ? '<svg class="icon" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg>'
    : '<svg class="icon" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  if (open) links[0].focus();
  else toggle.focus();
}

toggle.addEventListener("click", () => setMenuOpen(toggle.getAttribute("aria-expanded") !== "true"));
links.forEach((link) => link.addEventListener("click", () => {
  if (toggle.getAttribute("aria-expanded") === "true") setMenuOpen(false);
}));
document.addEventListener("keydown", (event) => {
  if (toggle.getAttribute("aria-expanded") !== "true") return;
  if (event.key === "Escape") {
    event.preventDefault();
    setMenuOpen(false);
    return;
  }
  if (event.key !== "Tab") return;
  if (event.shiftKey && document.activeElement === links[0]) {
    event.preventDefault();
    links.at(-1).focus();
  } else if (!event.shiftKey && document.activeElement === links.at(-1)) {
    event.preventDefault();
    links[0].focus();
  }
});
