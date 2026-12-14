const header = document.querySelector(".site-header");
const menu = header.querySelector(".menu");
const nav = header.querySelector("nav");
const navLinks = [...nav.querySelectorAll("a")];
const sections = navLinks.map(link => document.querySelector(link.hash));

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
  menu.querySelector("path").setAttribute("d", open ? "M5 5l14 14M19 5 5 19" : "M4 8h16M4 16h16");
  if (open) navLinks[0].focus({ preventScroll: true });
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
header.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
for (const type of ["pointerdown", "focusin"]) {
  document.addEventListener(type, event => {
    if (nav.classList.contains("open") && !header.contains(event.target)) setMenu(false);
  });
}

// The awards panel can be shorter than a viewport, so it may never reach the header.
let currentSection = 0;
function markSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const marker = Math.max(150, window.innerHeight * .28);
  const current = atEnd ? sections.length - 1 : sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (current === currentSection || current < 0) return;
  navLinks[currentSection].removeAttribute("aria-current");
  navLinks[current].setAttribute("aria-current", "location");
  currentSection = current;
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

const gallery = document.getElementById("projects");
const previous = document.querySelector(".previous");
const next = document.querySelector(".next");

function updateArrows() {
  previous.disabled = gallery.scrollLeft <= 1;
  next.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 1;
}
function moveGallery(direction) {
  const step = gallery.children[1].offsetLeft - gallery.children[0].offsetLeft;
  gallery.scrollBy({ left: step * direction, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}
previous.addEventListener("click", () => moveGallery(-1));
next.addEventListener("click", () => moveGallery(1));
gallery.addEventListener("scroll", updateArrows, { passive: true });
new ResizeObserver(updateArrows).observe(gallery);

const dialog = document.getElementById("detail");
const detailTitle = dialog.querySelector("h2");
const detailBody = document.getElementById("detail-body");

function icon(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const use = document.createElementNS(svg.namespaceURI, "use");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  use.setAttribute("href", "#" + name);
  svg.append(use);
  return svg;
}

for (const trigger of document.querySelectorAll("[data-project]")) {
  const title = trigger.querySelector(".project-title");
  if (title) {
    const expand = document.createElement("span");
    expand.className = "circle glass";
    expand.append(icon("plus"));
    trigger.append(expand);
  }
  trigger.addEventListener("click", () => {
    detailTitle.textContent = (title || trigger).textContent.trim();
    detailBody.replaceChildren(document.getElementById(trigger.dataset.project).content.cloneNode(true));
    for (const link of detailBody.querySelectorAll("a")) {
      link.append(icon("external"));
      if (link.protocol === "https:") {
        link.target = "_blank";
        link.rel = "noopener";
      }
    }
    const figure = detailBody.querySelector("figure img");
    if (figure) {
      const zoom = element("a", "", "full-figure");
      zoom.href = figure.src;
      zoom.target = "_blank";
      zoom.rel = "noopener";
      zoom.setAttribute("aria-label", "Open full-size figure in a new tab");
      figure.replaceWith(zoom);
      zoom.append(figure);
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
dialog.querySelector("button").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

const publications = window.PUBLICATIONS;
const filters = document.querySelectorAll(".filters button");
const search = document.querySelector(".search input");
const results = document.getElementById("pub-list");
const statusText = document.getElementById("result-status");
const showAll = document.querySelector(".show-all");

function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (className) el.className = className;
  return el;
}

function publicationRow(pub) {
  const link = element("a", "", "pub");
  link.href = pub.url;
  link.target = "_blank";
  link.rel = "noopener";

  const entry = element("div");
  const authors = element("p");
  const [before, after] = pub.authors.split("C.-Y. Shen");
  authors.append(before);
  if (after !== undefined) authors.append(element("strong", "C.-Y. Shen"), after);

  const venue = element("p", "", "venue");
  venue.append(element("span", pub.venue), " · " + pub.issue);
  entry.append(element("h3", pub.title), authors, venue);
  link.append(element("span", pub.year, "date"), entry, icon("external"));
  return link;
}

function displayPublications(filter) {
  const terms = search.value.trim().toLowerCase().split(/\s+/);
  const matches = publications.filter(pub => {
    if (filter === "firstAuthor" && pub.patent) return false;
    if (filter !== "all" && !pub[filter]) return false;
    const fields = [pub.title, pub.year, pub.authors, pub.venue, pub.issue, ...pub.tags].join(" ").toLowerCase();
    return terms.every(term => fields.includes(term));
  });

  for (const button of filters) {
    button.setAttribute("aria-pressed", String(filter === button.dataset.filter));
  }
  statusText.textContent = matches.length + (matches.length === 1 ? " result" : " results");
  results.replaceChildren(...matches.map(publicationRow));
  if (!matches.length) {
    results.append(element("p", "No matches. Try another title, author, journal or year.", "empty"));
  }
  showAll.hidden = filter === "all" && !search.value;
  showAll.textContent = "View all publications & patents (" + publications.length + ")";
}

filters.forEach(button => button.addEventListener("click", () => displayPublications(button.dataset.filter)));
search.addEventListener("input", () => displayPublications("all"));
showAll.addEventListener("click", () => {
  search.value = "";
  displayPublications("all");
  document.querySelector('[data-filter="all"]').focus({ preventScroll: true });
  document.getElementById("publications").scrollIntoView();
});
displayPublications("selected");
