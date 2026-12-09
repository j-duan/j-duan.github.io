(function () {
  "use strict";
  const translations = window.siteChineseTranslations || {};
  const normalize = value => value.replace(/\s+/g, " ").trim();
  const originals = new WeakMap();
  const blockOriginals = new Map();
  const paragraphTranslations = window.siteChineseParagraphs || {};
  const attributeOriginals = new WeakMap();
  function languageFromUrl() {
    try {
      const language = new URL(window.location.href).searchParams.get("lang");
      return language === "zh" || language === "en" ? language : null;
    } catch (_) { return null; }
  }
  function syncLanguageUrl() {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lang", chinese ? "zh" : "en");
      window.history.replaceState(null, "", url.href);
    } catch (_) {}
  }
  let chinese = false;
  if (window.location.pathname && !["/", "/index.html"].includes(window.location.pathname) && !window.location.pathname.endsWith("/site/index.html")) {
    try { chinese = localStorage.getItem("site-language") === "zh"; } catch (_) {}
  }
  const requestedLanguage = languageFromUrl();
  if (requestedLanguage) {
    chinese = requestedLanguage === "zh";
    try { localStorage.setItem("site-language", requestedLanguage); } catch (_) {}
  }
  syncLanguageUrl();
  const button = document.createElement("button");
  button.type = "button";
  button.id = "site-language-toggle";
  button.dataset.languageControl = "true";
  button.className = "nav-link";
  button.style.cssText = "border:0;background:transparent;font:inherit;cursor:pointer;text-align:left";
  const item = document.createElement("li");
  item.className = "nav-item";
  item.dataset.languageControl = "true";
  item.appendChild(button);
  const cvLink = Array.from(document.querySelectorAll("nav .nav-link"))
    .find(link => link.textContent.trim() === "CV");
  const cvItem = cvLink && cvLink.closest("li");
  const navigation = document.querySelector("nav .navbar-nav");
  if (cvItem) cvItem.insertAdjacentElement("afterend", item);
  else if (navigation) navigation.appendChild(item);
  const creditLink = document.querySelector('footer a[href*="wowchemy.com"]');
  if (creditLink) {
    const credit = creditLink.closest("p");
    if (credit) credit.dataset.languageControl = "true";
  }
  const lecturing = document.getElementById("lecturing");
  if (lecturing) {
    let sibling = lecturing.nextElementSibling;
    while (sibling) {
      if (sibling.tagName === "UL") sibling.dataset.languageControl = "true";
      sibling = sibling.nextElementSibling;
    }
  }
  const excluded = element => element.closest("script,style,code,pre,noscript,svg,[data-language-control],#featured,#person-address,[data-chinese-paragraph]");
  function applyLanguage() {
    observer.disconnect();
    if (chinese) {
      document.querySelectorAll("p,li").forEach(element => {
        if (excluded(element) || element.querySelector("p,li,ul,ol,div,script,style,pre,code,#person-address")) return;
        const translated = paragraphTranslations[normalize(element.textContent)];
        if (!translated) return;
        const fragment = document.createElement("template");
        fragment.innerHTML = translated;
        const sourceLinks = element.querySelectorAll("a");
        const translatedLinks = fragment.content.querySelectorAll("a");
        if (sourceLinks.length !== translatedLinks.length) return;
        sourceLinks.forEach((link, index) => {
          translatedLinks[index].setAttribute("href", link.getAttribute("href"));
          for (const attribute of ["target", "rel"]) {
            if (link.hasAttribute(attribute)) {
              translatedLinks[index].setAttribute(attribute, link.getAttribute(attribute));
            }
          }
        });
        if (!blockOriginals.has(element)) blockOriginals.set(element, element.innerHTML);
        element.innerHTML = fragment.innerHTML;
        element.dataset.chineseParagraph = "true";
      });
    } else {
      for (const [element, html] of blockOriginals) {
        element.innerHTML = html;
        delete element.dataset.chineseParagraph;
      }
      blockOriginals.clear();
    }
    const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (!node.parentElement || excluded(node.parentElement)) continue;
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      const original = originals.get(node);
      const translated = translations[normalize(original)];
      node.nodeValue = chinese && translated
        ? original.replace(/\S[\s\S]*\S|\S/, translated)
        : original;
    }
    document.querySelectorAll("[title],[placeholder],[aria-label]").forEach(element => {
      if (excluded(element)) return;
      if (!attributeOriginals.has(element)) {
        attributeOriginals.set(element, Object.fromEntries(
          ["title", "placeholder", "aria-label"].filter(key => element.hasAttribute(key))
            .map(key => [key, element.getAttribute(key)])));
      }
      for (const [key, original] of Object.entries(attributeOriginals.get(element))) {
        element.setAttribute(key, chinese ? translations[normalize(original)] || original : original);
      }
    });
    document.documentElement.lang = chinese ? "zh-CN" : "en";
    const programmePage = "https://www.manchester.ac.uk/study/masters/courses/list/21876/msc-applied-ai-for-medical-imaging/";
    const chineseProgrammePage = "zh/msc-medical-imaging/index.html";
    const programmeLink = document.querySelector('#teaching a[href="' + programmePage + '"], #teaching a[href="' + chineseProgrammePage + '"]');
    if (programmeLink) programmeLink.setAttribute("href", chinese ? chineseProgrammePage : programmePage);
    document.querySelectorAll("iframe[data-video-en][data-video-zh]").forEach(player => {
      const cover = player.parentElement.querySelector("[data-course-cover]");
      const showCover = chinese && player.getAttribute("src") !== player.dataset.videoZh;
      cover.hidden = !showCover;
      player.hidden = showCover;
      const source = showCover ? "about:blank" : chinese ? player.dataset.videoZh : player.dataset.videoEn;
      if (player.getAttribute("src") !== source) player.setAttribute("src", source);
      cover.onclick = () => {
        player.setAttribute("src", player.dataset.videoZh);
        player.hidden = false;
        cover.hidden = true;
        player.focus();
      };
    });
    button.textContent = chinese ? "English" : "中文";
    button.setAttribute("aria-label", chinese ? "Switch to English" : "切换为中文");
    button.setAttribute("aria-pressed", String(chinese));
    observer.observe(document.body, { childList: true, subtree: true });
  }
  const observer = new MutationObserver(applyLanguage);
  button.addEventListener("click", () => {
    chinese = !chinese;
    syncLanguageUrl();
    try { localStorage.setItem("site-language", chinese ? "zh" : "en"); } catch (_) {}
    applyLanguage();
  });
  applyLanguage();
})();
