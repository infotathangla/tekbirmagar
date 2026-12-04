const form = document.querySelector("#trip-form");
const picker = document.querySelector("#trip-picker");
const idInput = document.querySelector("#trip-id-input");
const placeInput = document.querySelector("#trip-place-input");
const dateInput = document.querySelector("#trip-date-input");
const categoryInput = document.querySelector("#trip-category-input");
const titleInput = document.querySelector("#trip-title-input");
const descriptionInput = document.querySelector("#trip-description-input");
const imageInput = document.querySelector("#trip-image-input");
const photoInput = document.querySelector("#trip-photo-input");
const altInput = document.querySelector("#trip-alt-input");
const stopsInput = document.querySelector("#trip-stops-input");
const featureInput = document.querySelector("#trip-feature-input");
const errorMessage = document.querySelector("#form-error");
const previewActions = document.querySelector("#preview-actions");
const savePanel = document.querySelector("#save-panel");
const previewImage = document.querySelector("#preview-image");
const galleryFields = document.querySelector("#gallery-fields");
const deleteStoryButton = document.querySelector("#delete-story-button");

let trips = window.TRAVEL_DATA.trips.map((trip) => ({
  ...trip,
  stops: trip.stops.map((stop) => ({ ...stop })),
  photos: (trip.photos || []).map((photo) => ({ ...photo }))
}));
let featuredTripId = window.TRAVEL_DATA.featuredTripId;
let editingId = "";
let draftImage = "";
let pendingTrip = null;

document.querySelector("#year").textContent = new Date().getFullYear();

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function updatePicker(selectedId = "") {
  picker.replaceChildren(new Option("＋ Add a new story", ""));
  trips.forEach((trip) => {
    picker.add(new Option(`${trip.title} — ${trip.place}`, trip.id));
  });
  picker.value = selectedId;
}

function clearForm() {
  form.reset();
  editingId = "";
  draftImage = "";
  photoInput.value = "";
  previewImage.removeAttribute("src");
  previewImage.hidden = true;
  document.querySelector(".preview-placeholder").hidden = false;
  document.querySelector("#preview-place").textContent = "YOUR DESTINATION";
  document.querySelector("#preview-date").textContent = "YOUR DATE";
  document.querySelector("#preview-title").textContent = "Your story title";
  document.querySelector("#preview-description").textContent =
    "Your description will appear here. Add a few details that make this journey yours.";
  document.querySelector("#preview-id").textContent = "your-location-id";
  document.querySelector("#preview-stops").replaceChildren();
  document.querySelector("#preview-gallery").replaceChildren();
  document.querySelector("#preview-gallery").hidden = true;
  galleryFields.replaceChildren();
  previewActions.hidden = true;
  savePanel.hidden = true;
  pendingTrip = null;
  deleteStoryButton.hidden = true;
  clearError();
  updatePicker();
}

function loadTrip(id) {
  const trip = trips.find((item) => item.id === id);
  if (!trip) {
    clearForm();
    return;
  }

  editingId = trip.id;
  deleteStoryButton.hidden = false;
  idInput.value = trip.id;
  placeInput.value = trip.place;
  dateInput.value = trip.date;
  categoryInput.value = trip.category;
  titleInput.value = trip.title;
  descriptionInput.value = trip.description;
  imageInput.value = trip.image.startsWith("data:") ? "" : trip.image;
  altInput.value = trip.imageAlt;
  stopsInput.value = trip.stops.map((stop) => `${stop.place} | ${stop.note}`).join("\n");
  featureInput.checked = featuredTripId === trip.id;
  draftImage = trip.image.startsWith("data:") ? trip.image : "";
  photoInput.value = "";
  galleryFields.replaceChildren();
  (trip.photos || []).forEach((photo) => addPhotoField(photo));
  renderPreview(trip);
  previewActions.hidden = true;
  savePanel.hidden = true;
  pendingTrip = null;
  clearError();
  updatePicker(trip.id);
}

function readFormTrip() {
  const stopLines = stopsInput.value.split(/\r?\n/).filter((line) => line.trim());
  const stops = stopLines.map((line) => {
    const [place, ...note] = line.split("|");
    return { place: place.trim(), note: note.join("|").trim() };
  }).filter((stop) => stop.place && stop.note);
  const gallery = [...galleryFields.querySelectorAll("[data-gallery-photo]")].reduce(
    (result, row) => {
      const source = row.dataset.imageData || row.querySelector("[data-photo-url]").value.trim();
      const alt = row.querySelector("[data-photo-alt]").value.trim();
      const caption = row.querySelector("[data-photo-caption]").value.trim();
      if (!source && !alt && !caption) return result;
      if (!source || !alt || !caption) result.hasIncompletePhoto = true;
      else result.photos.push({ src: source, alt, caption });
      return result;
    },
    { photos: [], hasIncompletePhoto: false }
  );

  return {
    id: idInput.value.trim(),
    place: placeInput.value.trim(),
    date: dateInput.value.trim(),
    category: categoryInput.value,
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    image: draftImage || imageInput.value.trim(),
    imageAlt: altInput.value.trim(),
    stops,
    photos: gallery.photos,
    hasIncompletePhoto: gallery.hasIncompletePhoto
  };
}

function addPhotoField(photo = {}) {
  const row = document.createElement("div");
  row.className = "gallery-photo-field";
  row.dataset.galleryPhoto = "";
  const imageIsEmbedded = photo.src?.startsWith("data:");
  if (imageIsEmbedded) row.dataset.imageData = photo.src;

  const heading = document.createElement("div");
  heading.className = "gallery-row-heading";
  const label = document.createElement("span");
  const remove = document.createElement("button");
  remove.className = "text-button";
  remove.type = "button";
  remove.textContent = "Remove";
  remove.addEventListener("click", () => {
    row.remove();
    refreshGalleryLabels();
  });
  heading.append(label, remove);

  const url = document.createElement("input");
  url.type = "text";
  url.placeholder = "images/another-moment.jpg";
  url.value = imageIsEmbedded ? "" : photo.src || "";
  url.dataset.photoUrl = "";
  url.addEventListener("input", () => {
    if (url.value.trim()) {
      row.dataset.imageData = "";
      file.value = "";
    }
  });

  const file = document.createElement("input");
  file.type = "file";
  file.accept = "image/*";
  file.addEventListener("change", () => {
    clearError();
    const selectedFile = file.files[0];
    if (!selectedFile) return;
    if (!selectedFile.type.startsWith("image/")) {
      file.value = "";
      showError("Choose an image file, such as JPG, PNG, or WebP.");
      return;
    }
    if (selectedFile.size > 2 * 1024 * 1024) {
      file.value = "";
      showError("That gallery photo is over 2 MB. Choose a smaller or optimized image.");
      return;
    }

    const reader = new FileReader();
    reader.addEventListener("load", () => {
      if (typeof reader.result !== "string") {
        showError("We couldn't read that gallery photo. Try another image.");
        return;
      }
      row.dataset.imageData = reader.result;
      url.value = "";
    });
    reader.addEventListener("error", () => showError("We couldn't read that gallery photo. Try another image."));
    reader.readAsDataURL(selectedFile);
  });

  const alt = document.createElement("input");
  alt.type = "text";
  alt.placeholder = "Describe what is in the image";
  alt.value = photo.alt || "";
  alt.dataset.photoAlt = "";

  const caption = document.createElement("textarea");
  caption.rows = 2;
  caption.placeholder = "Add a short caption or memory";
  caption.value = photo.caption || "";
  caption.dataset.photoCaption = "";

  row.append(
    heading,
    createField("Photo URL or path", url),
    createField("Or choose a photo from your device", file, "Image files up to 2 MB are included in the download."),
    createField("Image description", alt),
    createField("Caption / memory", caption)
  );
  galleryFields.append(row);
  refreshGalleryLabels();
}

function createField(title, control, hint) {
  const label = document.createElement("label");
  label.className = "field-label";
  const text = document.createElement("span");
  text.textContent = title;
  label.append(text, control);
  if (hint) {
    const description = document.createElement("span");
    description.className = "field-hint";
    description.textContent = hint;
    label.append(description);
  }
  return label;
}

function refreshGalleryLabels() {
  galleryFields.querySelectorAll(".gallery-row-heading > span").forEach((label, index) => {
    label.textContent = `Gallery image ${index + 1}`;
  });
}

function renderPreview(trip) {
  document.querySelector("#preview-place").textContent = trip.place.toUpperCase();
  document.querySelector("#preview-date").textContent = trip.date.toUpperCase();
  document.querySelector("#preview-title").textContent = trip.title;
  document.querySelector("#preview-description").textContent = trip.description;
  document.querySelector("#preview-id").textContent = trip.id;

  previewImage.src = trip.image;
  previewImage.alt = trip.imageAlt;
  previewImage.hidden = false;
  document.querySelector(".preview-placeholder").hidden = true;

  const previewStops = document.querySelector("#preview-stops");
  previewStops.replaceChildren();
  trip.stops.forEach((stop, index) => {
    const item = document.createElement("li");
    const number = document.createElement("span");
    const details = document.createElement("div");
    const place = document.createElement("strong");
    const note = document.createElement("small");

    number.textContent = String(index + 1).padStart(2, "0");
    place.textContent = stop.place;
    note.textContent = stop.note;
    details.append(place, note);
    item.append(number, details);
    previewStops.append(item);
  });
  const previewGallery = document.querySelector("#preview-gallery");
  previewGallery.replaceChildren();
  (trip.photos || []).forEach((photo) => {
    const figure = document.createElement("figure");
    const image = document.createElement("img");
    const caption = document.createElement("figcaption");
    image.src = photo.src;
    image.alt = photo.alt;
    caption.textContent = photo.caption;
    figure.append(image, caption);
    previewGallery.append(figure);
  });
  previewGallery.hidden = !trip.photos?.length;
  previewActions.hidden = false;
  savePanel.hidden = true;
}

picker.addEventListener("change", () => loadTrip(picker.value));
document.querySelector("#add-photo-button").addEventListener("click", () => addPhotoField());
deleteStoryButton.addEventListener("click", () => {
  const trip = trips.find((item) => item.id === editingId);
  if (!trip) return;
  if (!window.confirm(`Delete "${trip.title}" from this draft? Download the updated trips file to publish the removal.`)) {
    return;
  }

  trips = trips.filter((item) => item.id !== trip.id);
  if (featuredTripId === trip.id) featuredTripId = trips[0]?.id || "";
  clearForm();
  document.querySelector("#save-message").textContent =
    `“${trip.title}” is removed from this draft. Download the trips file to publish the removal.`;
  savePanel.hidden = false;
});

photoInput.addEventListener("change", () => {
  clearError();
  const file = photoInput.files[0];
  if (!file) {
    draftImage = "";
    return;
  }
  if (!file.type.startsWith("image/")) {
    photoInput.value = "";
    showError("Choose an image file, such as JPG, PNG, or WebP.");
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    photoInput.value = "";
    showError("That photo is over 2 MB. Please choose a smaller or optimized image.");
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("load", () => {
    if (typeof reader.result !== "string") {
      showError("We couldn't read that photo. Try another image.");
      return;
    }
    draftImage = reader.result;
    imageInput.value = "";
    previewImage.src = draftImage;
    previewImage.alt = altInput.value;
    previewImage.hidden = false;
    document.querySelector(".preview-placeholder").hidden = true;
  });
  reader.addEventListener("error", () => showError("We couldn't read that photo. Try another image."));
  reader.readAsDataURL(file);
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearError();

  const { hasIncompletePhoto, ...trip } = readFormTrip();
  if (!form.reportValidity()) return;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trip.id)) {
    showError("Use a location ID with lowercase letters, numbers, and hyphens only.");
    return;
  }
  if (trips.some((item) => item.id === trip.id && item.id !== editingId)) {
    showError("That location ID is already in use. Choose a unique ID.");
    return;
  }
  if (!trip.image) {
    showError("Add a photo URL/path or choose a photo from your device.");
    return;
  }
  if (!trip.stops.length) {
    showError("Add at least one route stop using Place | short note.");
    return;
  }
  if (trip.stops.length !== stopsInput.value.split(/\r?\n/).filter((line) => line.trim()).length) {
    showError("Each route stop needs a place and a short note separated by |.");
    return;
  }
  if (hasIncompletePhoto) {
    showError("Each gallery image needs a photo, an image description, and a caption.");
    return;
  }

  pendingTrip = trip;
  renderPreview(trip);
  previewActions.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

document.querySelector("#keep-button").addEventListener("click", () => {
  if (!pendingTrip) return;
  const index = trips.findIndex((trip) => trip.id === editingId);
  if (index >= 0) trips[index] = pendingTrip;
  else trips.push(pendingTrip);

  if (featureInput.checked) featuredTripId = pendingTrip.id;
  else if (featuredTripId === editingId) featuredTripId = trips[0]?.id || "";

  editingId = pendingTrip.id;
  deleteStoryButton.hidden = false;
  updatePicker(editingId);
  document.querySelector("#save-message").textContent =
    `“${pendingTrip.title}” is kept in this draft. Download the trips file to publish it.`;
  previewActions.hidden = true;
  savePanel.hidden = false;
  pendingTrip = null;
});

document.querySelector("#change-button").addEventListener("click", () => {
  previewActions.hidden = true;
  clearError();
  titleInput.focus();
});

document.querySelector("#add-another-button").addEventListener("click", clearForm);

document.querySelector("#download-button").addEventListener("click", () => {
  const output = `window.TRAVEL_DATA = ${JSON.stringify({ featuredTripId, trips }, null, 2)};\n`;
  const file = new Blob([output], { type: "text/javascript;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const download = document.createElement("a");
  download.href = url;
  download.download = "travel-data.js";
  download.click();
  URL.revokeObjectURL(url);
});

updatePicker();
loadTrip("");
