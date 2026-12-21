"use strict";

/* Input modality: preserve keyboard focus, avoid decorative rings on touch. */
document.addEventListener("pointerdown", () => {
  document.documentElement.dataset.cfcInput = "pointer";
}, true);
document.addEventListener("keydown", (event) => {
  if (!["Shift", "Control", "Alt", "Meta"].includes(event.key)) {
    document.documentElement.dataset.cfcInput = "keyboard";
  }
}, true);

// Move a selected item into view horizontally without scrolling the page.
function revealDynastyItem(nav, item) {
  if (!nav || !item || !isHorizontalDynastyNav(nav) || nav.scrollWidth <= nav.clientWidth + 1) return;
  const n = nav.getBoundingClientRect();
  const r = item.getBoundingClientRect();
  if (r.left < n.left + 5) nav.scrollLeft += r.left - n.left - 5;
  else if (r.right > n.right - 5) nav.scrollLeft += r.right - n.right + 5;
}
function isHorizontalDynastyNav(nav) {
  return getComputedStyle(nav).flexDirection === "row";
}


/* Shared navigation — desktop mega menu and mobile disclosure. */
const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.getElementById("main-navigation");
const phoneLayout = window.matchMedia("(width < 600px)");

if (menuToggle && mainNavigation) {
  function closeNavigation() {
    menuToggle.setAttribute("aria-expanded", "false");
  }

  menuToggle.hidden = false;

  menuToggle.addEventListener("click", () => {
    if (menuToggle.getAttribute("aria-expanded") === "true") {
      closeNavigation();
    } else {
      menuToggle.setAttribute("aria-expanded", "true");
    }
  });

  mainNavigation.addEventListener("click", (event) => {
    if (phoneLayout.matches && event.target.closest("a")) {
      closeNavigation();
      menuToggle.focus({ preventScroll: true });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (
      event.key === "Escape" &&
      phoneLayout.matches &&
      menuToggle.getAttribute("aria-expanded") === "true"
    ) {
      closeNavigation();
      menuToggle.focus();
    }
  });

  phoneLayout.addEventListener("change", closeNavigation);
}

/* Homepage — hero slideshow and responsive carousel controls. */
const hero = document.querySelector(".hero");
const heroDots = hero ? hero.querySelectorAll(".hero-dots button") : [];
const heroPhotos = hero ? hero.querySelectorAll(".hero-photo") : [];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentHeroPhoto = 0;
let heroTimer;

function showHeroPhoto(index) {
  currentHeroPhoto = index;
  heroPhotos.forEach((photo, photoIndex) => {
    photo.classList.toggle("is-active", photoIndex === index);
  });

  heroDots.forEach((dot, dotIndex) => {
    if (dotIndex === index) {
      dot.setAttribute("aria-current", "true");
    } else {
      dot.removeAttribute("aria-current");
    }
  });
}

function restartHeroTimer() {
  window.clearInterval(heroTimer);

  if (!reducedMotion.matches && heroPhotos.length > 1) {
    heroTimer = window.setInterval(() => {
      showHeroPhoto((currentHeroPhoto + 1) % heroPhotos.length);
    }, 5000);
  }
}

heroDots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    showHeroPhoto(index);
    restartHeroTimer();
  });
});

restartHeroTimer();

function addCardPagination(track, label) {
  if (!track) return;

  const controls = document.createElement("div");
  controls.className = "card-dots";
  controls.setAttribute("role", "group");
  controls.setAttribute("aria-label", label);

  const dots = Array.from(track.children, (card, index) => {
    const dot = document.createElement("button");
    const name = card.getAttribute("aria-label") || card.querySelector("h3").textContent;

    dot.type = "button";
    dot.setAttribute("aria-label", "Show " + name);
    dot.setAttribute("aria-controls", track.id);

    dot.addEventListener("click", () => {
      track.scrollTo({
        left: index * track.clientWidth,
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    });

    controls.append(dot);
    return dot;
  });

  function updateCurrentDot() {
    if (!phoneLayout.matches || !track.clientWidth) return;

    const index = Math.max(
      0,
      Math.min(dots.length - 1, Math.round(track.scrollLeft / track.clientWidth)),
    );

    dots.forEach((dot, dotIndex) => {
      if (dotIndex === index) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });
  }

  track.after(controls);
  track.addEventListener("scroll", updateCurrentDot, { passive: true });
  phoneLayout.addEventListener("change", updateCurrentDot);
  updateCurrentDot();
}

addCardPagination(document.getElementById("history"), "Choose a dynasty");
addCardPagination(document.getElementById("subject-slides"), "Choose a subject");

/* Fabrics — native dialog for material details. */
document.addEventListener("DOMContentLoaded", () => {
  const dialog = document.querySelector("#textile-detail");
  if (dialog) {
    const image = dialog.querySelector(".tx-dialog-image");
    const copy = dialog.querySelector(".tx-dialog-copy");
    const closeButton = dialog.querySelector(".tx-dialog-close");
    let opener = null;
    let previousOverflow = "";
    document.querySelectorAll(".tx-image-button").forEach((button) => {
      button.addEventListener("click", () => {
        const card = button.closest(".tx-material");
        const template = card.querySelector(".tx-detail-content");
        const source = button.querySelector("img");
        copy.replaceChildren(template.content.cloneNode(true));
        copy.querySelector("h2").id = "tx-dialog-title";
        // Leave the modal picture blank until a real card image has been added.
        const sourcePath = source?.getAttribute("src")?.trim();
        if (sourcePath) {
          image.src = source.currentSrc || source.src;
          image.alt = source.alt;
        } else {
          image.removeAttribute("src");
          image.alt = "";
        }
        opener = button;
        previousOverflow = document.body.style.overflow;
        dialog.showModal();
        document.body.style.overflow = "hidden";
      });
    });
    closeButton.addEventListener("click", () => dialog.close());
    let backdropStart = false;
    dialog.addEventListener("pointerdown", (event) => {
      backdropStart = event.target === dialog;
    });
    dialog.addEventListener("click", (event) => {
      if (backdropStart && event.target === dialog) dialog.close();
      backdropStart = false;
    });
    dialog.addEventListener("close", () => {
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    });
  }
});

("use strict");

/* Garment Forms page only. No external libraries required. */
document.addEventListener("DOMContentLoaded", () => {
  const page = document.querySelector(".garment-forms");
  if (!page) return;

  const tabs = [...page.querySelectorAll(".gf-tab")];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  const dialog = page.querySelector("#gf-dialog");
  const title = page.querySelector("#gf-dialog-title");
  const category = page.querySelector("#gf-dialog-category");
  const copy = page.querySelector("#gf-detail-copy");
  const image = page.querySelector("#gf-dialog-image");
  const thumbnails = page.querySelector("#gf-thumbnails");
  const credit = page.querySelector("#gf-credit");
  const prev = page.querySelector("#gf-prev");
  const next = page.querySelector("#gf-next");
  const position = page.querySelector("#gf-position");
  const close = page.querySelector(".gf-close");
  let activeTab = 0;
  let activeCard = 0;
  let opener = null;
  let imageSet = [];
  let selectedImage = 0;
  let galleryVersion = 0;

  // Card images use ordinary src attributes. Missing files show a neutral placeholder.
  const updateImage = (img) => {
    const loaded = img.complete && img.naturalWidth > 0;
    img.closest(".gf-media")?.classList.toggle("gf-loaded", loaded);
  };
  page.querySelectorAll(".gf-card img").forEach((img) => {
    img.addEventListener("load", () => updateImage(img));
    img.addEventListener("error", () => updateImage(img));
    updateImage(img);
  });
  image.addEventListener("load", () => updateImage(image));
  image.addEventListener("error", () => updateImage(image));

  function selectTab(index, focus = false) {
    activeTab = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(index));
    tab.addEventListener("keydown", (event) => {
      let target;
      if (event.key === "ArrowRight") target = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") target = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") target = 0;
      else if (event.key === "End") target = tabs.length - 1;
      else return;
      event.preventDefault();
      selectTab(target, true);
    });
  });
  selectTab(0);

  const cards = () => [...panels[activeTab].querySelectorAll(".gf-card")];

  function showCredit(item) {
    credit.replaceChildren();
    if (item.credit) credit.append(document.createTextNode(item.credit));
    // Permit normal http(s) source URLs only; credits remain optional.
    if (item.source) {
      try {
        const url = new URL(item.source, document.baseURI);
        if (["https:", "http:"].includes(url.protocol)) {
          const link = document.createElement("a");
          link.href = url.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Image source";
          if (item.credit) credit.append(" · ");
          credit.append(link);
        }
      } catch {
        /* Invalid links are not displayed. */
      }
    }
    credit.hidden = !credit.hasChildNodes();
  }

  function selectImage(index) {
    if (!imageSet[index]) return;
    selectedImage = index;
    const item = imageSet[index];
    image.closest(".gf-media").classList.remove("gf-loaded");
    image.alt = item.alt;
    image.src = item.src;
    updateImage(image);
    showCredit(item);
    thumbnails.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(Number(button.dataset.index) === index));
    });
  }

  function buildGallery(card, name) {
    const version = ++galleryVersion;
    const main = card.querySelector(".gf-media img");
    const data = card.dataset;
    imageSet = [
      {
        src: main.getAttribute("src"),
        alt: main.alt || name,
        credit: data.imageCredit,
        source: data.imageSource,
      },
      {
        src: data.detailImage,
        alt: name + " — structural detail",
        credit: data.detailCredit,
        source: data.detailSource,
      },
      {
        src: data.referenceImage,
        alt: name + " — historical reference",
        credit: data.referenceCredit,
        source: data.referenceSource,
      },
    ].filter((item) => item.src?.trim());
    thumbnails.replaceChildren();
    thumbnails.hidden = true;
    if (!imageSet.length) {
      image.removeAttribute("src");
      image.closest(".gf-media").classList.remove("gf-loaded");
      credit.hidden = true;
      return;
    }

    selectImage(0);
    // Only show thumbnails for image files that actually load. Failed optional
    // images are omitted, so a card with one picture has no empty thumbnails.
    if (imageSet.length > 1) {
      const candidates = imageSet.slice();
      Promise.all(
        candidates.map(
          (item) =>
            new Promise((resolve) => {
              const probe = new Image();
              probe.onload = () => resolve(true);
              probe.onerror = () => resolve(false);
              probe.src = item.src;
            }),
        ),
      ).then((results) => {
        if (version !== galleryVersion) return;
        const valid = results.flatMap((loaded, index) => (loaded ? [index] : []));
        if (!valid.includes(selectedImage) && valid.length) selectImage(valid[0]);
        if (valid.length < 2) return;
        valid.forEach((index) => {
          const item = candidates[index];
          const button = document.createElement("button");
          button.type = "button";
          button.className = "gf-thumb";
          button.dataset.index = index;
          button.setAttribute("aria-label", "Show " + item.alt);
          button.setAttribute("aria-pressed", String(index === selectedImage));
          const thumb = document.createElement("img");
          thumb.src = item.src;
          thumb.alt = "";
          button.append(thumb);
          button.addEventListener("click", () => selectImage(index));
          thumbnails.append(button);
        });
        thumbnails.hidden = false;
      });
    }
  }

  function renderCard(index) {
    const list = cards();
    if (!list[index]) return;
    activeCard = index;
    const card = list[index];
    const name = card.querySelector(".gf-card-title").textContent.trim();
    title.textContent = name;
    const chineseNames = {
      // Garment Structures
      "Separate Upper and Lower Garments": "上衣下裳制",
      "Joined Garments": "连裳制",
      "Continuous-cut Robes": "通裁制",

      // Collars & Openings
      "Cross Collar": "交领右衽",
      "Straight Collar": "直领",
      "Round Collar": "圆领",
      "Open Neckline": "坦领",
      "Square Collar": "方领",
      "Standing Collar": "立领",
      "Heart-shaped Collar": "鸡心领",
      "Side-overlapping Front": "大襟",
      "Angular Front Opening": "厂字襟",

      // Sleeves
      "Wide Sleeves": "广袖",
      "Pipa Sleeves": "琵琶袖",
      "Narrow Sleeves": "窄袖",
      "Horse-hoof Cuffs": "马蹄袖",

      // Skirts
      "Chest-high Skirt": "齐胸襦裙",
      "High-waisted Skirt": "高腰襦裙",
      "Waist-high Skirt": "齐腰襦裙",
      Mamianqun: "马面裙",
      "Baidie Skirt": "百迭裙",
      "Pleated Skirt": "褶裙",
      "Panelled Skirt": "破裙",
    };

    const chineseName = document.getElementById("gf-chinese-name");

    chineseName.textContent = chineseNames[name] || "";
    chineseName.hidden = !chineseNames[name];
    category.textContent = "Garment Forms / " + tabs[activeTab].textContent.trim();
    copy.replaceChildren(card.querySelector(".gf-detail-template").content.cloneNode(true));
    buildGallery(card, name);
    prev.disabled = index === 0;
    next.disabled = index === list.length - 1;
    position.textContent = index + 1 + " / " + list.length;
    dialog.querySelector(".gf-dialog-layout").scrollTop = 0;
  }

  page.querySelectorAll(".gf-card-button").forEach((button) => {
    button.addEventListener("click", () => {
      const index = cards().indexOf(button.closest(".gf-card"));
      if (index < 0) return;
      opener = button;
      renderCard(index);
      if (!dialog.open) dialog.showModal();
      document.documentElement.classList.add("gf-modal-open");
      close.focus();
    });
  });

  function step(direction) {
    renderCard(activeCard + direction);
    if (document.activeElement?.disabled) close.focus();
  }
  prev.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  close.addEventListener("click", () => dialog.close());

  // Escape closes a native dialog. Click outside the dialog also closes it.
  let backdropDown = false;
  const isBackdrop = (event) => {
    const r = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom)
    );
  };
  dialog.addEventListener("pointerdown", (event) => {
    backdropDown = isBackdrop(event);
  });
  dialog.addEventListener("click", (event) => {
    if (backdropDown && isBackdrop(event)) dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener("close", () => {
    ++galleryVersion;
    document.documentElement.classList.remove("gf-modal-open");
    opener?.focus();
    opener = null;
  });
});

/* ==========================================================
   Hairstyles & Makeup — dynasty navigation and image-only viewer.
   Existing site and Garment Forms code above is unchanged.
   ========================================================== */
document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const page = document.querySelector(".hairstyles-makeup");
  if (!page) return;

  const nav = page.querySelector(".hm-scroll-nav");
  const eraLinks = [...nav.querySelectorAll("a[href^='#']")];
  const eraPanels = eraLinks.map((link) => document.getElementById(link.hash.slice(1)));
  const dialog = page.querySelector("#hm-dialog");
  const image = page.querySelector("#hm-dialog-image");
  const close = page.querySelector(".hm-close");
  let opener = null;
  let referenceButtons = [];
  let referenceIndex = 0;
  const prev = dialog.querySelector(".hm-prev");
  const next = dialog.querySelector(".hm-next");
  const counter = dialog.querySelector(".hm-position");

  function updateImage(img) {
    img.closest(".hm-media")?.classList.toggle("hm-loaded", img.complete && img.naturalWidth > 0);
  }
  page.querySelectorAll(".hm-media img").forEach((img) => {
    img.addEventListener("load", () => updateImage(img));
    img.addEventListener("error", () => updateImage(img));
    updateImage(img);
  });

  // Display only the currently selected historical period.
  function selectEra(index, scroll = true) {
    if (!eraPanels[index]) return;
    eraPanels.forEach((panel, i) => {
      panel.hidden = i !== index;
    });
    eraLinks.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    revealDynastyItem(nav, eraLinks[index]);
    if (scroll) {
      eraPanels[index].style.scrollMarginTop = isHorizontalDynastyNav(nav)
        ? (nav.offsetHeight + 16) + "px" : "30px";
      eraPanels[index].scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    }
  }
  eraLinks.forEach((link, i) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      selectEra(i);
    });
  });
  page.querySelectorAll("[data-hm-era]").forEach((button) => {
    button.addEventListener("click", () => selectEra(Number(button.dataset.hmEra)));
  });
  selectEra(0, false);
  window.addEventListener("resize", () => {
    revealDynastyItem(nav, eraLinks.find(link => link.hasAttribute("aria-current")));
  });

  // Browse the visible reference images in the current dynasty, in page order.
  function showReference(index) {
    if (!referenceButtons[index]) return;
    referenceIndex = index;
    const thumbnail = referenceButtons[index].querySelector("img");
    image.alt = thumbnail.alt;
    image.closest(".hm-media").classList.remove("hm-loaded");
    image.src = thumbnail.currentSrc || thumbnail.getAttribute("src");
    updateImage(image);
    prev.disabled = index === 0;
    next.disabled = index === referenceButtons.length - 1;
    counter.textContent = (index + 1) + " / " + referenceButtons.length;
    if (document.activeElement?.disabled) close.focus({ preventScroll: true });
  }
  page.querySelectorAll(".hm-reference-grid .hm-card-button").forEach((button) => {
    button.addEventListener("click", () => {
      const grid = button.closest(".hm-reference-grid");
      referenceButtons = [...grid.querySelectorAll(".hm-card-button")].filter(item =>
        item.getClientRects().length > 0 && item.querySelector("img")?.getAttribute("src")
      );
      const index = referenceButtons.indexOf(button);
      if (index < 0) return;
      opener = button;
      showReference(index);
      if (!dialog.open) dialog.showModal();
      document.documentElement.classList.add("hm-modal-open");
      close.focus({ preventScroll: true });
    });
  });
  prev.addEventListener("click", () => showReference(referenceIndex - 1));
  next.addEventListener("click", () => showReference(referenceIndex + 1));
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      showReference(referenceIndex + (event.key === "ArrowLeft" ? -1 : 1));
    }
  });

  close.addEventListener("click", () => dialog.close());
  // Escape closes the native dialog. Click outside to close as well.
  let backdropDown = false;
  function isBackdrop(event) {
    const r = dialog.getBoundingClientRect();
    return (
      event.target === dialog &&
      (event.clientX < r.left ||
        event.clientX > r.right ||
        event.clientY < r.top ||
        event.clientY > r.bottom)
    );
  }
  dialog.addEventListener("pointerdown", (event) => {
    backdropDown = isBackdrop(event);
  });
  dialog.addEventListener("click", (event) => {
    if (backdropDown && isBackdrop(event)) dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("hm-modal-open");
    opener?.focus({ preventScroll: true });
    opener = null;
  });
});

/* ===================================
   Accessories
=================================== */

(() => {
  "use strict";

  function initializeAccessories() {
    const scroll = document.querySelector(".accessories-page .acc-scroll");
    if (!scroll || scroll.dataset.accessoriesReady === "true") return;
    scroll.dataset.accessoriesReady = "true";

    const tablist = scroll.querySelector(".acc-index");
    const tabs = Array.from(tablist.querySelectorAll(".acc-tab"));
    const panels = Array.from(scroll.querySelectorAll(".acc-panel"));

    // Only request images for the selected dynasty.
    // Until an image actually loads, keep its square image area empty.
    function loadImages(panel) {
      panel.querySelectorAll(".acc-media img[data-src]").forEach((img) => {
        const path = img.dataset.src.trim();
        if (!path || img.dataset.requested === path) return;

        img.dataset.requested = path;
        img.hidden = true;
        img.addEventListener(
          "load",
          () => {
            img.hidden = false;
          },
          { once: true },
        );
        img.addEventListener(
          "error",
          () => {
            img.hidden = true;
          },
          { once: true },
        );
        img.src = path;
      });
    }

    function selectDynasty(tab, moveFocus = false) {
      const target = tab.getAttribute("aria-controls");
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
      });

      panels.forEach((panel) => {
        panel.hidden = panel.id !== target;
        if (!panel.hidden) loadImages(panel);
      });

      if (moveFocus) tab.focus({ preventScroll: true });
      revealDynastyItem(tablist, tab);
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => {
        selectDynasty(tab);
        if (isHorizontalDynastyNav(tablist)) {
          tablist.parentElement.scrollIntoView({ block: "start", behavior: "instant" });
        }
      });
      tab.addEventListener("keydown", (event) => {
        let next = index;
        switch (event.key) {
          case "ArrowDown":
          case "ArrowRight":
            next = (index + 1) % tabs.length;
            break;
          case "ArrowUp":
          case "ArrowLeft":
            next = (index - 1 + tabs.length) % tabs.length;
            break;
          case "Home":
            next = 0;
            break;
          case "End":
            next = tabs.length - 1;
            break;
          default:
            return;
        }
        event.preventDefault();
        selectDynasty(tabs[next], true);
      });
    });

    function updateOrientation() {
      tablist.setAttribute("aria-orientation", isHorizontalDynastyNav(tablist) ? "horizontal" : "vertical");
      revealDynastyItem(tablist, tabs.find(tab => tab.getAttribute("aria-selected") === "true"));
    }
    updateOrientation();
    window.addEventListener("resize", updateOrientation);

    if (tabs.length) {
      selectDynasty(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeAccessories, {
      once: true,
    });
  } else {
    initializeAccessories();
  }
})();

/* Accessories Image Modal */

(() => {
  "use strict";

  const descriptions = {
    // Qin & Han
    "qin-buyao":
      "Buyao is a decorative hair ornament with suspended elements that sway gracefully as the wearer moves.",

    "qin-jade-hairpin":
      "A hairpin carved from jade, used to secure and decorate traditional hairstyles. Jade was valued for its beauty and cultural significance.",

    "qin-jade-pendant-set":
      "A coordinated set of jade ornaments suspended from the waist, combining personal decoration with ritual symbolism.",

    "qin-belt-hook":
      "A decorative fastening device used to secure a belt, sometimes crafted from jade with carved designs.",

    // Sui & Tang
    "tang-floral-hairpin":
      "A decorative hairpin featuring floral motifs, complementing the elaborate hairstyles of the period.",

    "tang-decorative-comb":
      "An ornamental comb inserted into the hair, serving as both a practical accessory and a decorative element.",

    "tang-yingluo":
      "An elaborate necklace composed of decorative beads and pendants, reflecting influences from Buddhist art and jewelry traditions.",

    "tang-armlet":
      "A decorative ornament worn around the upper arm, often fashioned from precious metals.",

    // Song
    "song-floral-crown":
      "An ornamental headdress decorated with floral elements, worn to complement formal or festive attire.",

    "song-long-hairpin":
      "An elongated hairpin used to secure hair buns while complementing the overall hairstyle.",

    "song-pearl-jewellery":
      "Jewelry incorporating pearls, valued for their delicate luster and understated elegance.",

    "song-xiapei-pendant":
      "A pendant attached to the lower end of the xiapei, helping ceremonial garments hang neatly while indicating social status.",

    // Ming
    "ming-tiaoxin":
      "A decorative hair ornament placed at the front of a hair bun, often featuring auspicious or religious motifs.",

    "ming-phoenix-crown":
      "An elaborate ceremonial headdress decorated with phoenix motifs, associated with formal attire and distinguished status.",

    "ming-xiapei-pendant":
      "A decorative pendant attached to the ceremonial xiapei. Its materials and designs could reflect the wearer's rank.",

    "ming-jinbu":
      "A suspended waist ornament composed of decorative elements that move gently as the wearer walks.",

    // Qing
    "qing-bianfang":
      "A long, flat hair ornament used to support and decorate traditional Manchu hairstyles.",

    "qing-tian-tsui-hairpin":
      "A decorative hairpin made using the traditional tian-tsui technique, in which kingfisher feathers create vivid blue ornamentation.",

    "qing-yajin":
      "A decorative pendant attached near the fastening of a garment, complementing the clothing and its decorative details.",

    "qing-eighteen-bead-bracelet":
      "A bracelet consisting of eighteen beads, combining personal adornment with Buddhist cultural associations.",

    // Republican Era
    "republic-hair-clips":
      "Decorative hair clips used to complement modern hairstyles and the changing fashions of the Republican era.",

    "republic-cloche-hat":
      "A close-fitting, bell-shaped hat associated with the international fashion trends of the 1920s.",

    "republic-pearl-necklace":
      "A classic jewelry accessory that complemented qipao and Western-influenced fashion during the Republican era.",

    "republic-jadeite-bangle":
      "A circular bracelet carved from jadeite, combining traditional Chinese craftsmanship with everyday elegance.",
  };

  const objects = document.querySelectorAll(".accessories-page .acc-object");

  if (!objects.length) return;

  const modal = document.createElement("dialog");
  modal.className = "acc-modal";
  modal.setAttribute("aria-labelledby", "acc-modal-title");

  modal.innerHTML = `
  <button class="acc-modal-close"
          type="button"
          aria-label="Close">&times;</button>

  <div class="acc-modal-content">
    <img class="acc-modal-image" alt="">

    <div class="acc-modal-info">
      <h2 id="acc-modal-title"></h2>
      <p class="acc-modal-chinese" lang="zh-Hans"></p>
      <p class="acc-modal-description"></p>
    </div>
  </div>

  <div class="acc-modal-navigation">
    <button type="button" class="acc-modal-prev">
      ← Previous
    </button>

    <span class="acc-modal-counter"></span>

    <button type="button" class="acc-modal-next">
      Next →
    </button>
  </div>
`;

  document.body.appendChild(modal);

  const modalImage = modal.querySelector(".acc-modal-image");
  const modalTitle = modal.querySelector("#acc-modal-title");
  const modalChinese = modal.querySelector(".acc-modal-chinese");
  const modalDescription = modal.querySelector(".acc-modal-description");

  let activeObjects = [];
  let currentIndex = 0;

  const prevButton = modal.querySelector(".acc-modal-prev");
  const nextButton = modal.querySelector(".acc-modal-next");

  function showObject(index) {
    if (!activeObjects.length) return;

    currentIndex = (index + activeObjects.length) % activeObjects.length;

    const object = activeObjects[currentIndex];
    const image = object.querySelector("img");

    const path = image.dataset.src || image.src;
    const key = path
      .split("/")
      .pop()
      .replace(/\.[^.]+$/, "");

    modalImage.src = path;
    modalImage.alt = image.alt;

    modalTitle.textContent = object.querySelector(".acc-object-name").textContent;

    modalChinese.textContent = object.querySelector(".acc-object-chinese").textContent;

    modalDescription.textContent = descriptions[key] || "";
    modal.querySelector(".acc-modal-counter").textContent =
      `${currentIndex + 1} / ${activeObjects.length}`;

    prevButton.disabled = activeObjects.length <= 1;
    nextButton.disabled = activeObjects.length <= 1;
  }

  objects.forEach((object) => {
    const image = object.querySelector("img");
    if (!image) return;

    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-haspopup", "dialog");

    function openModal() {
      if (image.hidden) return;

      const panel = object.closest(".acc-panel");

      activeObjects = Array.from(panel.querySelectorAll(".acc-object")).filter((item) => {
        const img = item.querySelector("img");
        return img && !img.hidden;
      });

      currentIndex = activeObjects.indexOf(object);

      showObject(currentIndex);

      if (!modal.open) {
        modal.showModal();
      }

      document.body.classList.add("acc-modal-open");
    }

    image.addEventListener("click", openModal);

    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal();
      }
    });
  });

  prevButton.addEventListener("click", () => {
    showObject(currentIndex - 1);
  });

  nextButton.addEventListener("click", () => {
    showObject(currentIndex + 1);
  });

  modal.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showObject(currentIndex - 1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showObject(currentIndex + 1);
    }
  });

  modal.querySelector(".acc-modal-close").addEventListener("click", () => modal.close());

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.close();
    }
  });

  modal.addEventListener("close", () => {
    document.body.classList.remove("acc-modal-open");
  });
})();
