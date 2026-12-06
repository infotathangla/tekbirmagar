const homepageUrl = new URL(window.location.href);
if (homepageUrl.pathname.startsWith("/cgi-sys/")) {
  homepageUrl.pathname = "/";
  window.history.replaceState(window.history.state, "", homepageUrl);
}
if (homepageUrl.searchParams.get("home") === "1") {
  homepageUrl.searchParams.delete("home");
  window.history.replaceState(window.history.state, "", homepageUrl);
}

const filterButtons = document.querySelectorAll(".filter-button");
const journeyGrid = document.querySelector("#journey-grid");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const trips = window.TRAVEL_DATA.trips;
const featuredTrip = trips.find((trip) => trip.id === window.TRAVEL_DATA.featuredTripId);

function createJourneyCard(trip) {
  const article = document.createElement("article");
  article.className = "journey-card";
  article.dataset.category = trip.category;

  const imageLink = document.createElement("a");
  imageLink.className = "journey-image";
  imageLink.href = `trip/?id=${encodeURIComponent(trip.id)}`;
  imageLink.setAttribute("aria-label", `Read about ${trip.title}`);

  const image = document.createElement("img");
  image.className = "journey-photo";
  image.src = trip.image;
  image.alt = trip.imageAlt;
  imageLink.append(image);

  const meta = document.createElement("div");
  meta.className = "card-meta";
  const place = document.createElement("span");
  place.textContent = trip.place.toUpperCase();
  const date = document.createElement("span");
  date.textContent = trip.date.toUpperCase();
  meta.append(place, date);

  const title = document.createElement("h3");
  title.textContent = trip.title;
  const description = document.createElement("p");
  description.textContent = trip.description;

  const detailLink = document.createElement("a");
  detailLink.className = "card-link";
  detailLink.href = imageLink.href;
  detailLink.append(document.createTextNode("Read the story "));
  const arrow = document.createElement("span");
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  detailLink.append(arrow);

  article.append(imageLink, meta, title, description, detailLink);
  return article;
}

trips.forEach((trip) => journeyGrid.append(createJourneyCard(trip)));
document.querySelector("[data-journey-count]").textContent = String(trips.length).padStart(2, "0");

if (featuredTrip) {
  const image = document.querySelector("#featured-route-image");
  image.src = featuredTrip.image;
  image.alt = featuredTrip.imageAlt;
  document.querySelector("#featured-route-description").textContent = featuredTrip.description;
  document.querySelector("#featured-route-link").href =
    `trip/?id=${encodeURIComponent(featuredTrip.id)}`;
  document.querySelector("#featured-route-number").textContent =
    String(trips.indexOf(featuredTrip) + 1).padStart(3, "0");

  const stops = document.querySelector("#featured-route-stops");
  featuredTrip.stops.forEach((stop, index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    const details = document.createElement("div");
    const place = document.createElement("strong");
    const note = document.createElement("small");
    const marker = document.createElement("b");

    number.textContent = String(index + 1).padStart(2, "0");
    place.textContent = stop.place;
    note.textContent = stop.note;
    marker.textContent = index === featuredTrip.stops.length - 1 ? "✳" : "→";
    details.append(place, note);
    item.append(number, details, marker);
    stops.append(item);
  });
} else {
  const emptyMessage = document.createElement("p");
  emptyMessage.className = "empty-journey";
  emptyMessage.textContent = "No travel stories yet. Add your first journey to start the journal.";
  journeyGrid.append(emptyMessage);
  document.querySelector("#routes").hidden = true;
  document.querySelector('.site-nav a[href="/#routes"]').hidden = true;
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    journeyGrid.querySelectorAll(".journey-card").forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });
  });
});

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  siteNav.classList.toggle("is-open", !isExpanded);
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    siteNav.classList.remove("is-open");
  });
});

document.querySelector("#year").textContent = new Date().getFullYear();
