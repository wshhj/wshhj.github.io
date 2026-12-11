"use strict";

const defaultCover = { src: "images/lake.webp", sample: true, title: "湖山之间", category: "风景", alt: "晨雾中的山峰与湖面倒影" };
const samplePhotos = [
  { src: "ridge", title: "山里起了雾", category: "风景", alt: "晨雾在山脊和松林间流动" },
  { src: "street", title: "雨后的街巷", category: "城市", alt: "暖色灯光映在下过雨的旧街巷里" },
  { src: "coffee", title: "窗边的一杯咖啡", category: "日常", alt: "窗边的日光落在木桌与咖啡杯上" },
  { src: "coast", title: "潮声", category: "风景", alt: "远处的海浪拍打岩石海岸" },
  { src: "ride", title: "秋日慢骑", category: "日常", alt: "一位骑行者经过秋林里的弯道" },
  { src: "stairs", title: "午后的影子", category: "城市", alt: "斜照的日光在城市阶梯上留下长长的影子" }
].map(photo => ({ ...photo, sample: true, src: "images/" + photo.src + ".webp" }));

const photos = samplePhotos;
const cover = defaultCover;
const grid = document.getElementById("photo-grid");
const count = document.getElementById("count");
const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
const viewer = document.getElementById("viewer");
const fullPhoto = document.getElementById("full-photo");
const photoTitle = document.getElementById("photo-title");
const category = document.getElementById("photo-category");
const position = document.getElementById("photo-position");
const previous = document.getElementById("previous-photo");
const next = document.getElementById("next-photo");
const close = document.getElementById("close-viewer");
const stage = document.getElementById("viewer-stage");
const homeLink = document.querySelector('nav a[href="#home"]');
const galleryLink = document.querySelector('nav a[href="#gallery"]');

let filtered = photos;
let viewing = [];
let current = 0;
let opener;
let swipeStart;

function makePhotoCard(photo, index) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "photo-card";
  button.setAttribute("aria-label", `查看大图：${photo.title}`);

  const frame = document.createElement("span");
  frame.className = "photo-frame";
  const image = document.createElement("img");
  image.src = photo.src;
  image.alt = photo.alt || photo.title;
  image.decoding = "async";
  if (index >= 3) image.loading = "lazy";
  frame.append(image);

  const label = document.createElement("span");
  label.className = "photo-label";
  const name = document.createElement("span");
  name.className = "photo-name";
  name.textContent = photo.title;
  const type = document.createElement("span");
  type.className = "photo-category";
  type.textContent = photo.category;
  label.append(name, type);
  button.append(frame, label);
  button.addEventListener("click", () => openViewer(filtered, index, button));
  return button;
}

function showGallery(filter) {
  filtered = filter === "全部" ? photos : photos.filter(photo => photo.category === filter);
  filterButtons.forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.filter === filter));
  });
  count.textContent = `${filtered.length} 张`;
  const sampleLabel = document.getElementById("sample-label");
  sampleLabel.hidden = !filtered.some(photo => photo.sample);
  sampleLabel.textContent = "AI 示例照片";
  document.getElementById("sample-separator").hidden = sampleLabel.hidden;
  grid.replaceChildren(...filtered.map(makePhotoCard));
}

function showPhoto() {
  const photo = viewing[current];
  fullPhoto.src = photo.src;
  fullPhoto.alt = photo.alt || photo.title;
  photoTitle.textContent = photo.title;
  category.textContent = photo.sample ? photo.category + " · AI 示例照片" : photo.category;
  position.textContent = `${current + 1} / ${viewing.length}`;
  previous.hidden = viewing.length < 2;
  next.hidden = viewing.length < 2;
}

function openViewer(items, index, trigger) {
  viewing = items;
  current = index;
  opener = trigger;
  showPhoto();
  viewer.showModal();
  close.focus();
}

function stepPhoto(delta) {
  if (viewing.length < 2) return;
  current = (current + delta + viewing.length) % viewing.length;
  showPhoto();
}

function updateNavigation() {
  const inGallery = location.hash === "#gallery";
  homeLink.classList.toggle("active", !inGallery);
  galleryLink.classList.toggle("active", inGallery);
  (inGallery ? homeLink : galleryLink).removeAttribute("aria-current");
  (inGallery ? galleryLink : homeLink).setAttribute("aria-current", "location");
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => showGallery(button.dataset.filter));
});
document.getElementById("open-cover").addEventListener("click", event => {
  if (cover) openViewer([cover], 0, event.currentTarget);
});
close.addEventListener("click", () => viewer.close());
viewer.addEventListener("close", () => opener?.focus());
previous.addEventListener("click", () => stepPhoto(-1));
next.addEventListener("click", () => stepPhoto(1));
viewer.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    stepPhoto(event.key === "ArrowLeft" ? -1 : 1);
  }
});
stage.addEventListener("touchstart", event => {
  const touch = event.touches[0];
  swipeStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
}, { passive: true });
stage.addEventListener("touchend", event => {
  if (!swipeStart) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - swipeStart.x;
  const dy = touch.clientY - swipeStart.y;
  if (Math.abs(dx) >= 48 && Math.abs(dx) > 1.4 * Math.abs(dy)) stepPhoto(dx < 0 ? 1 : -1);
  swipeStart = undefined;
}, { passive: true });
stage.addEventListener("touchcancel", () => { swipeStart = undefined; });
window.addEventListener("hashchange", updateNavigation);

showGallery("全部");
updateNavigation();

