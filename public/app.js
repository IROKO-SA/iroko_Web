import { siteConfig } from "/site-config.js";

const categories = ["Toutes", "Application", "Site web", "Architecture", "Consulting"];
const icons = {
  Application: "#icon-code",
  "Site web": "#icon-globe",
  Architecture: "#icon-server",
  Consulting: "#icon-chart",
};
const iconMarkup = (name, className = "icon") => `<svg class="${className}" aria-hidden="true"><use href="${icons[name] || "#icon-spark"}"></use></svg>`;
const safeText = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

const teamGrid = document.querySelector("#team-grid");
const projectsGrid = document.querySelector("#projects-grid");
const filterList = document.querySelector(".filter-list");
const showMoreButton = document.querySelector("#show-more");
const searchInput = document.querySelector("#project-search");
const resultsStatus = document.querySelector("#results-status");
const projectDialog = document.querySelector("#project-dialog");
const dialogContent = document.querySelector("#dialog-content");
const dialogClose = projectDialog.querySelector(".dialog-close");
const form = document.querySelector("#contact-form");
const feedback = document.querySelector("#form-feedback");
const backToTop = document.querySelector(".back-to-top");
const pageSize = 6;
const contactEmail = siteConfig.contactEmail;
const FORM_ENDPOINT = "/";
let teamMembers = [];
let teamOverrides = {};
let projects = [];
let activeCategory = "Toutes";
let visibleCount = pageSize;

backToTop?.addEventListener("click", (event) => {
  event.preventDefault();
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
  });
});

function renderTeam() {
  teamGrid.innerHTML = teamMembers.map((member) => {
    const override = teamOverrides[member.name] || {};
    const name = override.name || member.name;
    const portrait = override.photo
      ? `<img src="${safeText(override.photo)}" alt="Portrait de ${safeText(name)}" loading="lazy">`
      : `<span class="team-avatar" aria-hidden="true">${safeText(member.initials)}</span><span class="portrait-label">Portrait à remplacer</span>`;
    return `
      <article class="team-card reveal">
        <div class="team-portrait${override.photo ? " has-photo" : ""}"${override.photo ? ` data-photo-position="${safeText(override.photoPosition || "portrait-center")}"` : ` aria-label="Portrait de ${safeText(name)} à ajouter"`}>
          ${portrait}
        </div>
        <div class="team-copy">
          <h3>${safeText(name)}</h3>
          <span class="team-role">${safeText(member.role)}</span>
          <p>${safeText(override.bio || member.bio)}</p>
        </div>
      </article>`;
  }).join("");
  observeReveals(teamGrid.querySelectorAll(".reveal"));
}

function getVisibleProjects() {
  const query = searchInput.value.trim().toLocaleLowerCase("fr");
  return projects.filter((project) => {
    const matchesCategory = activeCategory === "Toutes" || project.category === activeCategory;
    const searchable = [project.title, project.client, project.description, ...project.tags].join(" ").toLocaleLowerCase("fr");
    return matchesCategory && searchable.includes(query);
  });
}

function renderFilters() {
  filterList.innerHTML = categories.map((category) => `
    <button class="filter-button" type="button" data-category="${safeText(category)}" aria-pressed="${category === activeCategory}">${safeText(category)}</button>`).join("");
}

function renderProjects() {
  const filteredProjects = getVisibleProjects();
  const displayedProjects = filteredProjects.slice(0, visibleCount);
  projectsGrid.innerHTML = displayedProjects.length
    ? displayedProjects.map((project) => `
      <article class="project-card reveal">
        <div class="project-image" data-visual="${safeText(project.visual)}" aria-label="Illustration de démonstration pour ${safeText(project.title)}">
          <span class="project-preview" aria-hidden="true"></span>
          <span class="project-image-label">Visuel à remplacer</span>
        </div>
        <div class="project-copy">
          <div class="project-meta"><span class="project-category">${safeText(project.category)}</span><span class="project-client">${safeText(project.client)}</span></div>
          <h3>${safeText(project.title)}</h3>
          <p>${safeText(project.description)}</p>
          <ul class="tag-list" aria-label="Technologies envisagées">${project.tags.map((tag) => `<li>${safeText(tag)}</li>`).join("")}</ul>
          <button class="button project-link" type="button" data-project-id="${safeText(project.id)}">Voir le projet <svg class="icon" aria-hidden="true"><use href="#icon-arrow"></use></svg></button>
        </div>
      </article>`).join("")
    : '<p class="empty-state">Aucune réalisation ne correspond à cette recherche.</p>';

  showMoreButton.hidden = filteredProjects.length <= visibleCount;
  resultsStatus.textContent = `${displayedProjects.length} réalisation${displayedProjects.length > 1 ? "s" : ""} affichée${displayedProjects.length > 1 ? "s" : ""} sur ${filteredProjects.length}.`;
  observeReveals(projectsGrid.querySelectorAll(".reveal"));
}

function openProject(project) {
  dialogContent.innerHTML = `
    <div class="dialog-visual" aria-hidden="true">${iconMarkup(project.category)}</div>
    <p class="eyebrow">${safeText(project.category)} <span class="eyebrow-mark" aria-hidden="true"></span> ${safeText(project.client)}</p>
    <h2 id="dialog-title">${safeText(project.title)}</h2>
    <p>${safeText(project.description)}</p>
    <h3>Contexte</h3><p>${safeText(project.context)}</p>
    <h3>Solution envisagée</h3><p>${safeText(project.solution)}</p>
    <h3>Résultat</h3><p>${safeText(project.result)}</p>
    <h3>Technologies à confirmer</h3>
    <ul class="tag-list" aria-label="Technologies envisagées">${project.tags.map((tag) => `<li>${safeText(tag)}</li>`).join("")}</ul>
    <p class="dialog-notice"><strong>Exemple à remplacer.</strong> Aucun client, résultat, visuel ou projet réel n’a été communiqué.</p>`;
  projectDialog.showModal();
}

function observeReveals(elements) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  elements.forEach((element) => {
    observer.observe(element);
  });
}

function setupNavigation() {
  const toggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#navigation-principale");
  const menuLinks = [...navigation.querySelectorAll("a")];

  function setMenuOpen(open) {
    navigation.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    toggle.innerHTML = `<svg class="icon" aria-hidden="true"><use href="${open ? "#icon-close" : "#icon-menu"}"></use></svg>`;
    if (open) menuLinks[0].focus();
    else toggle.focus();
  }

  toggle.addEventListener("click", () => setMenuOpen(toggle.getAttribute("aria-expanded") !== "true"));
  menuLinks.forEach((link) => link.addEventListener("click", () => {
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
    const firstItem = menuLinks[0];
    const lastItem = menuLinks.at(-1);
    if (event.shiftKey && document.activeElement === firstItem) {
      event.preventDefault();
      lastItem.focus();
    } else if (!event.shiftKey && document.activeElement === lastItem) {
      event.preventDefault();
      firstItem.focus();
    }
  });
}

function validateField(field) {
  const errorElement = document.querySelector(`#${field.name}-error`);
  let message = "";

  if (field.type === "checkbox" && !field.checked) message = "Votre consentement est nécessaire pour envoyer le formulaire.";
  else if (field.required && !field.value.trim()) message = "Ce champ est obligatoire.";
  else if (field.type === "email" && !field.validity.valid) message = "Saisissez une adresse e-mail valide.";
  else if (field.minLength > 0 && field.value.trim().length < field.minLength) message = `Saisissez au moins ${field.minLength} caractères.`;

  field.setAttribute("aria-invalid", String(Boolean(message)));
  errorElement.textContent = message;
  return !message;
}

async function initialize() {
  document.querySelector("#current-year").textContent = String(new Date().getFullYear());
  setupNavigation();
  observeReveals(document.querySelectorAll(".reveal"));
  renderFilters();

  const [teamResponse, overridesResponse, projectsResponse] = await Promise.all([
    fetch("/data/team.json"),
    fetch("/data/team-overrides.json"),
    fetch("/data/projects.json"),
  ]);
  if (!teamResponse.ok || !overridesResponse.ok || !projectsResponse.ok) throw new Error("Impossible de charger les fichiers de données.");
  [teamMembers, teamOverrides, projects] = await Promise.all([teamResponse.json(), overridesResponse.json(), projectsResponse.json()]);
  renderTeam();
  renderProjects();
}

filterList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  activeCategory = button.dataset.category;
  visibleCount = pageSize;
  filterList.querySelectorAll("[data-category]").forEach((filter) => filter.setAttribute("aria-pressed", String(filter === button)));
  renderProjects();
});
searchInput.addEventListener("input", () => {
  visibleCount = pageSize;
  renderProjects();
});
showMoreButton.addEventListener("click", () => {
  visibleCount += pageSize;
  renderProjects();
});
projectsGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-project-id]");
  const project = projects.find((item) => item.id === button?.dataset.projectId);
  if (project) openProject(project);
});
dialogClose.addEventListener("click", () => projectDialog.close());
projectDialog.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    projectDialog.close();
  }
});
projectDialog.addEventListener("click", (event) => {
  if (event.target === projectDialog) projectDialog.close();
});

form.querySelectorAll("input, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.hasAttribute("aria-invalid")) validateField(field);
    feedback.textContent = "";
  });
});
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const fields = [...form.querySelectorAll("input:not([type=hidden]):not([name=bot-field]), textarea")];
  const isValid = fields.map(validateField).every(Boolean);
  if (!isValid) {
    fields.find((field) => field.getAttribute("aria-invalid") === "true")?.focus();
    feedback.textContent = "Vérifiez les champs signalés pour poursuivre.";
    return;
  }
  const submitButton = form.querySelector("[type=submit]");
  submitButton.disabled = true;
  feedback.dataset.state = "loading";
  feedback.textContent = "Envoi de votre message…";
  const formData = new FormData(form);
  const payload = new URLSearchParams(formData);
  const gmailUrl = new URL("https://mail.google.com/mail/");
  gmailUrl.searchParams.set("view", "cm");
  gmailUrl.searchParams.set("fs", "1");
  gmailUrl.searchParams.set("to", contactEmail);
  gmailUrl.searchParams.set("su", `Demande de contact de ${formData.get("name")}`);
  gmailUrl.searchParams.set("body", `${formData.get("message")}\n\nRéponse à : ${formData.get("email")}`);

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: payload.toString(),
    });
    if (!response.ok) throw new Error(`Contact form returned ${response.status}`);
    const localTest = response.headers.get("X-Local-Form-Test") === "true";
    form.reset();
    fields.forEach((field) => field.removeAttribute("aria-invalid"));
    form.querySelectorAll(".field-error").forEach((error) => { error.textContent = ""; });
    feedback.dataset.state = "success";
    feedback.textContent = localTest
      ? "Test local réussi. Les messages réels seront reçus après déploiement sur Netlify et activation des notifications du formulaire."
      : "Merci, votre message a bien été envoyé. Nous vous répondrons dès que possible.";
  } catch (error) {
    console.error(error);
    feedback.dataset.state = "error";
    feedback.innerHTML = `L’envoi a échoué. <a href="${safeText(gmailUrl.href)}" target="_blank" rel="noopener noreferrer">Ouvrir Gmail avec le message prérempli</a> ou écrire à <a href="mailto:${encodeURIComponent(contactEmail)}">${safeText(contactEmail)}</a>.`;
  } finally {
    submitButton.disabled = false;
  }
});

initialize().catch((error) => {
  console.error(error);
  teamGrid.innerHTML = '<p class="empty-state">Les contenus de l’équipe sont momentanément indisponibles.</p>';
  projectsGrid.innerHTML = '<p class="empty-state">Les réalisations sont momentanément indisponibles.</p>';
});