const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const menu = $("#menu");
const toggle = $(".toggle");
const header = $("header");
const mobileActions = $(".mobile-actions");
const backTop = $(".back-top");
const contactToggle = $(".contact-toggle");
const quickContacts = $("#quick-contacts");

function setContactsOpen(open) {
  quickContacts.hidden = !open;
  contactToggle.setAttribute("aria-expanded", String(open));
  contactToggle.setAttribute("aria-label", open ? "Закрыть контакты" : "Связаться с нами");
}
contactToggle.addEventListener("click", () => setContactsOpen(quickContacts.hidden));
mobileActions.addEventListener("focusout", (event) => {
  if (event.relatedTarget && !mobileActions.contains(event.relatedTarget)) setContactsOpen(false);
});

function closeNav() {
  menu.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  $$("#menu details[open]").forEach((item) => (item.open = false));
}
toggle.addEventListener("click", () => {
  if (menu.classList.contains("open")) return closeNav();
  toggle.setAttribute("aria-expanded", "true");
  menu.classList.add("open");
});
document.addEventListener("click", (e) => {
  if (!quickContacts.hidden && !contactToggle.contains(e.target)) setContactsOpen(false);
  if (e.target.closest(".toggle")) return;
  if (!menu.contains(e.target) || e.target.closest("a")) closeNav();
  else
    $$("#menu details[open]").forEach((item) => {
      if (!item.contains(e.target)) item.open = false;
    });
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !quickContacts.hidden) {
    setContactsOpen(false);
    contactToggle.focus();
    return;
  }
  if (e.key === "Escape" && !modal.open) {
    if (menu.classList.contains("open")) toggle.focus();
    else $("#menu details[open] summary")?.focus();
    closeNav();
  }
});
matchMedia("(max-width:990px)").addEventListener("change", closeNav);
matchMedia("(max-width:720px)").addEventListener("change", () => setContactsOpen(false));
let scheduled = false;
function scrollEffects() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    header.classList.toggle("scrolled", scrollY > 8);
    backTop.hidden = scrollY < 300;

    scheduled = false;
  });
}
scrollEffects();
addEventListener("scroll", scrollEffects, { passive: true });
addEventListener("resize", scrollEffects);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add("reveal");
        observer.unobserve(target);
      });
    },
    { rootMargin: "0px 0px 20px 0px" },
  );
  $$(".wrap>section:not(.ratings),#consult").forEach((section) => {
    if (section.getBoundingClientRect().top > innerHeight) observer.observe(section);
  });
}
$$("[data-tab]").forEach((control) =>
  control.addEventListener("click", () => {
    const id = control.dataset.tab;
    $$(".destinations").forEach((el) => (el.hidden = el.id !== id));
    $$(".tabs button").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.tab === id)));
  }),
);

const modal = $("dialog");
const service = $("#service");
const pages = {
  us: "visas/ssha",
  gb: "visas/velikobritaniya",
  fr: "visas/francziya",
  gr: "visas/grecziya",
  it: "visas/italiya",
  jp: "visas/yaponiya",
  ca: "visas/canada",
  au: "visas/avstraliya",
  es: "visas/ispaniya",
  cn: "visas/kitaj",
  pt: "visas/portugaliya",
  hu: "visas/vengriya",
  "res-il": "grazhdanstvo-izrailya",
  "res-gr": "vnzh-grecii",
  "res-es": "vnzh-ispaniya",
};
function selectService(name) {
  if (!name) return;
  if (![...service.options].some((o) => o.value === name)) service.add(new Option(name, name));
  service.value = name;
}
$$("[data-service]").forEach((el) => (el.onclick = () => selectService(el.dataset.service)));
function showDialog(title, text, photo, action, url, secondary, link) {
  $("#title").textContent = title;
  $("dialog p").textContent = text;
  $(".detail").replaceChildren();
  if (photo) {
    const copy = photo.cloneNode();
    copy.loading = "eager";
    $(".detail").append(copy);
  }
  const primary = $("dialog .cta");
  primary.textContent = action + " →";
  primary.href = url;
  primary.target = url.startsWith("#") ? "_self" : "_blank";
  primary.rel = "noopener";
  $(".more").textContent = secondary;
  $(".more").href = link;
  modal.showModal();
}
$(".dismiss").onclick = () => modal.close();
modal.addEventListener("click", (e) => {
  const rect = modal.getBoundingClientRect();
  if (
    e.target === modal &&
    (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
  )
    modal.close();
  if (e.target.closest("a")) modal.close();
});
$$("[data-country]").forEach((button) => {
  button.onclick = () => {
    const code = button.dataset.country;
    const card = button.closest("article") || button;
    const label =
      card.querySelector("h3")?.innerText.replace(/\n/g, " ") ||
      button.querySelector("b").firstChild.textContent;
    const title = code === "us" ? "Виза в США" : label;
    const terms = [...card.querySelectorAll(".badges span, small")]
      .map((i) => i.textContent.trim())
      .join(" · ");
    const description =
      card.querySelector("p")?.textContent ||
      "Расскажите о цели поездки и желаемых датах. Менеджер уточнит условия въезда и подскажет, какие документы подготовить.";
    const text =
      (terms ? terms + "\n\n" : "") + description + "\n\nАктуальные цены и сроки уточняйте у менеджера.";
    showDialog(
      title,
      text,
      card.querySelector("img"),
      "Получить консультацию",
      "#consult",
      pages[code] ? "Подробнее" : "Все направления",
      "https://hot-visa.ru/" + (pages[code] || "visas"),
    );
    $("dialog .cta").onclick = () => selectService(title);
  };
});
const reviews = $$(".track article");
const reviewDialog = $("#review-dialog");
reviewDialog.querySelector(".dismiss").onclick = () => reviewDialog.close();
reviewDialog.addEventListener("click", (event) => {
  if (event.target !== reviewDialog) return;
  const r = reviewDialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
    reviewDialog.close();
});

reviews.forEach((article) => {
  const text = article.querySelector("p");
  const author = article.querySelector("div");
  const button = document.createElement("button");
  button.type = "button";
  button.className = "read-review";
  button.textContent = "Читать полностью";
  button.setAttribute("aria-haspopup", "dialog");
  button.setAttribute("aria-label", "Читать полностью — " + author.querySelector("b").textContent);
  button.onclick = () => {
    $("#review-title").textContent = article.querySelector("h3").textContent;
    reviewDialog.querySelector("p").textContent = text.textContent;
    const byline = author.cloneNode(true);
    byline.querySelector("img").loading = "eager";
    reviewDialog.querySelector(".review-author").replaceChildren(byline);
    reviewDialog.showModal();
    reviewDialog.scrollTop = 0;
  };
  text.after(button);
  text.classList.add("review-preview");
});
const dots = $$(".dots button");
const track = $(".track");
let current = 0;
function changeReview(index) {
  current = (index + reviews.length) % reviews.length;
  track.replaceChildren(...reviews.slice(current), ...reviews.slice(0, current));
  dots.forEach((el, i) => el.setAttribute("aria-pressed", String(i === current)));
  if (!reduced.matches)
    track.animate(
      [
        { opacity: 0.4, transform: "translateX(10px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 350, easing: "ease-out" },
    );
}
$(".previous").onclick = () => changeReview(current - 1);
$(".next").onclick = () => changeReview(current + 1);
dots.forEach((el, i) => (el.onclick = () => changeReview(i)));
let start;
track.addEventListener("touchstart", (e) => (start = e.touches[0].clientX), { passive: true });
track.addEventListener(
  "touchend",
  (e) => {
    const delta = start - e.changedTouches[0].clientX;
    if (Math.abs(delta) > 45) changeReview(current + Math.sign(delta));
  },
  { passive: true },
);

const phone = $("#phone");
phone.addEventListener("input", () => phone.setCustomValidity(""));
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const number = phone.value.trim();
  if (!/^\+?[\d\s()-]+$/.test(number) || !/^\d{10,15}$/.test(number.replace(/\D/g, ""))) {
    phone.setCustomValidity("Проверьте номер телефона. Введите от 10 до 15 цифр с кодом страны.");
    return phone.reportValidity();
  }
  const message =
    "Здравствуйте! Нужна консультация HotVisa.\nУслуга — " +
    service.value +
    "\nИмя — " +
    $("#name").value.trim() +
    "\nТелефон — " +
    number;
  showDialog(
    "Проверьте заявку",
    message + "\n\nВыберите способ связи и отправьте сообщение в WhatsApp или в почтовом приложении.",
    null,
    "В WhatsApp",
    "https://wa.me/79251171777?text=" + encodeURIComponent(message),
    "По почте",
    "mailto:hot.visacenter@yandex.ru?subject=" +
      encodeURIComponent("Консультация HotVisa") +
      "&body=" +
      encodeURIComponent(message),
  );
  $("dialog .cta").onclick = null;
});

const copyStatus = $(".copy-status");
let statusTimeout;
$$("#requisites dd span").slice(0, 5).forEach((value) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-field";
  button.title = "Скопировать " + value.closest("div").querySelector("dt").textContent;
  button.setAttribute("aria-label", button.title);
  button.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v9a1 1 0 0 0 1 1h1"/></svg>';
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(value.textContent);
      copyStatus.textContent = "Скопировано";
    } catch {
      window.getSelection().selectAllChildren(value);
      copyStatus.textContent = "Скопируйте выделенный текст";
    }
    clearTimeout(statusTimeout);
    statusTimeout = setTimeout(() => { copyStatus.textContent = ""; }, 2200);
  };
  value.after(button);
});
