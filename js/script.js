"use strict";

const DATA_URL = "data/portfolio.json";
const $ = (sel) => document.querySelector(sel);

/* ---------- helpers ---------- */
function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else node.setAttribute(key, value);
  }
  [].concat(children).forEach((c) => c && node.append(c));
  return node;
}
function heading(id, text) { return el("h2", { id, text }); }
function externalLink(a, url) {
  a.href = url;
  if (/^https?:/i.test(url)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  return a;
}

/* ---------- load data (fetch + error handling) ---------- */
async function loadData() {
  const response = await fetch(DATA_URL);
  if (!response.ok) throw new Error(`Could not load ${DATA_URL} (HTTP ${response.status}).`);
  return response.json();
}

/* ---------- render functions (generic: driven only by the data) ---------- */
function renderHero(info) {
  const s = $("#hero");
  s.append(
    el("div", {}, [
      el("p", { class: "hero-role", text: info.title }),
      el("h1", { id: "hero-title", text: info.name }),
      el("p", { text: info.tagline }),
      externalLink(el("a", { class: "btn", text: info.ctaText || "Learn more" }), info.ctaLink || "#about")
    ]),
    el("img", { src: info.image, alt: info.imageAlt || `Photo of ${info.name}`, width: "360", height: "360" })
  );
}

function renderAbout(info) {
  const s = $("#about");
  const paragraphs = [].concat(info.about).map((t) => el("p", { text: t }));
  const interests = el("ul", { class: "chips" }, (info.interests || []).map((i) => el("li", { text: i })));
  s.append(
    heading("about-title", "About me"),
    el("div", { class: "about-grid" }, [
      el("div", {}, paragraphs),
      el("aside", { class: "aside-box", "aria-label": "Interests and goals" }, [
        el("h3", { text: "Interests" }), interests,
        el("h3", { text: "Goals", style: "margin-top:1.25rem" }),
        el("p", { text: info.goals || "" })
      ])
    ])
  );
}

function renderSkills(skills) {
  const s = $("#skills");
  const cards = skills.map((group) =>
    el("article", { class: "skill-card" }, [
      el("h3", { text: group.category }),
      el("ul", { class: "chips" }, group.items.map((i) => el("li", { text: i })))
    ])
  );
  s.append(heading("skills-title", "Skills"), el("div", { class: "skills-grid" }, cards));
}

function projectCard(p) {
  return el("article", { class: "project-card", "data-tech": p.technologies.join("|") }, [
    el("img", { src: p.image, alt: p.imageAlt || `Preview of ${p.title}`, loading: "lazy", width: "640", height: "360" }),
    el("div", { class: "project-body" }, [
      el("h3", { text: p.title }),
      el("p", { text: p.description }),
      el("ul", { class: "tech", "aria-label": "Technologies used" }, p.technologies.map((t) => el("li", { text: t }))),
      externalLink(el("a", { class: "btn", text: "View project", "aria-label": `View project: ${p.title}` }), p.link)
    ])
  ]);
}

function renderProjects(projects) {
  const s = $("#projects");
  const grid = el("div", { class: "projects-grid", id: "projectsGrid" }, projects.map(projectCard));
  const techs = ["All", ...new Set(projects.flatMap((p) => p.technologies))];
  const filters = el("div", { class: "filters", role: "group", "aria-label": "Filter projects by technology" },
    techs.map((t) => el("button", { class: "filter-btn", type: "button", "data-filter": t, "aria-pressed": t === "All" ? "true" : "false", text: t }))
  );
  s.append(heading("projects-title", "Projects"), filters, grid);

  // Feature: project filter
  filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    filters.querySelectorAll(".filter-btn").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    const f = btn.dataset.filter;
    grid.querySelectorAll(".project-card").forEach((card) => {
      card.hidden = !(f === "All" || card.dataset.tech.split("|").includes(f));
    });
  });
}

function renderEducation(list) {
  const s = $("#education");
  const items = list.map((e) =>
    el("li", { class: "edu-item" }, [
      el("h3", { text: e.institution }),
      el("p", { class: "edu-years", text: `${e.program} | ${e.years}` }),
      el("p", { text: e.description })
    ])
  );
  s.append(heading("education-title", "Education"), el("ol", { class: "edu-list" }, items));
}

function renderContact(info, links) {
  const s = $("#contact");
  const items = [
    el("li", {}, [externalLink(el("a", { text: info.email }), `mailto:${info.email}`)]),
    ...links.map((l) => el("li", {}, [externalLink(el("a", { text: l.name, "aria-label": `${l.name} (opens in a new tab)` }), l.url)]))
  ];
  s.append(
    heading("contact-title", "Contact"),
    el("p", { text: info.location ? `Based in ${info.location}. Reach me through any of these:` : "Reach me through any of these:" }),
    el("ul", { class: "contact-links" }, items)
  );
}

function renderFooter(info) {
  $("#footer").append(el("p", { text: `© ${new Date().getFullYear()} ${info.name}. All rights reserved.` }));
}

function renderNav(sectionsShown) {
  const labels = { about: "About", skills: "Skills", projects: "Projects", education: "Education", contact: "Contact" };
  $("#navList").append(...sectionsShown.map((id) =>
    el("li", {}, [el("a", { href: `#${id}`, text: labels[id] })])
  ));
}

/* ---------- interactive features ---------- */
function setupMobileMenu() {
  const btn = $("#menuToggle"), nav = $("#siteNav");
  const close = () => { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
}

function setupTheme() {
  const root = document.documentElement, btn = $("#themeToggle");
  let saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) { /* storage unavailable */ }
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const apply = (theme) => {
    root.setAttribute("data-theme", theme);
    btn.textContent = theme === "dark" ? "Light" : "Dark";
    btn.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
  };
  apply(saved || (prefersDark ? "dark" : "light"));
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* ignore */ }
  });
}

function setupBackToTop() {
  const btn = $("#toTop");
  window.addEventListener("scroll", () => { btn.hidden = window.scrollY < 500; }, { passive: true });
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
}

function setupActiveNav() {
  const links = [...document.querySelectorAll("#navList a")];
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((a) => { const t = document.querySelector(a.getAttribute("href")); if (t) observer.observe(t); });
}

/* ---------- init ---------- */
async function init() {
  setupTheme();
  setupMobileMenu();
  setupBackToTop();
  const status = $("#status");
  try {
    const data = await loadData();
    const { personalInfo, socialLinks, skills, education, projects } = data;

    document.title = `${personalInfo.name} | Portfolio`;
    $("#brand").textContent = personalInfo.name;

    renderHero(personalInfo);
    renderAbout(personalInfo);
    renderSkills(skills);
    renderProjects(projects);
    renderEducation(education);
    renderContact(personalInfo, socialLinks);
    renderFooter(personalInfo);
    renderNav(["about", "skills", "projects", "education", "contact"]);

    status.hidden = true;
    document.querySelectorAll("main > section, #footer").forEach((n) => (n.hidden = false));
    setupActiveNav();
  } catch (err) {
    console.error(err);
    status.classList.add("error");
    status.innerHTML = "";
    status.append(
      el("h2", { text: "Something went wrong" }),
      el("p", { text: "The portfolio data could not be loaded. Check that data/portfolio.json exists and is valid JSON, then refresh the page." }),
      el("p", { text: String(err.message) })
    );
  }
}

document.addEventListener("DOMContentLoaded", init);
