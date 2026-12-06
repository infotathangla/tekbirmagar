const params = new URLSearchParams(window.location.search);
const tripId = params.get("id");
const trip = window.TRAVEL_DATA.trips.find((item) => item.id === tripId);
const detail = document.querySelector("#trip-detail");
const notFound = document.querySelector("#trip-not-found");
const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

document.querySelector("#year").textContent = new Date().getFullYear();

if (trip) {
  document.title = `${trip.title} — Tek Dai Tathangla`;
  document.querySelector('meta[name="description"]').content = trip.description;
  document.querySelector("#trip-meta").textContent = `${trip.place} · ${trip.date}`;
  document.querySelector("#trip-title").textContent = trip.title;
  document.querySelector("#trip-description").textContent = trip.description;
  document.querySelector("#trip-id").textContent = trip.id;

  const image = document.querySelector("#trip-image");
  image.src = trip.image;
  image.alt = trip.imageAlt;

  const stops = document.querySelector("#trip-stops");
  stops.closest(".trip-itinerary").hidden = !trip.stops.length;
  trip.stops.forEach((stop, index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    const details = document.createElement("div");
    const place = document.createElement("strong");
    const note = document.createElement("small");
    const marker = document.createElement("b");

    number.textContent = String(index + 1).padStart(2, "0");
    place.textContent = stop.place;
    note.textContent = stop.note;
    marker.textContent = index === trip.stops.length - 1 ? "✳" : "→";
    details.append(place, note);
    item.append(number, details, marker);
    stops.append(item);
  });

  const gallery = document.querySelector("#trip-gallery");
  const gallerySection = document.querySelector("#trip-gallery-section");
  (trip.photos || []).forEach((photo) => {
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    const caption = document.createElement("figcaption");
    image.src = photo.src;
    image.alt = photo.alt;
    caption.textContent = photo.caption;
    figure.append(image, caption);
    gallery.append(figure);
  });
  gallerySection.hidden = !(trip.photos || []).length;
} else {
  detail.hidden = true;
  notFound.hidden = false;
  document.title = "Journey not found — Tek Dai Tathangla";
}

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
