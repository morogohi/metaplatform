(function () {
  const header = document.getElementById("header");
  const menuBtn = document.getElementById("menuBtn");
  const nav = document.getElementById("nav");
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "메뉴 열기");
      });
    });
  }

  if (form && status) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const MAIL = "hello@metaplatform.dev";
      const data = new FormData(form);
      const topicEl = form.querySelector("#topic");
      const topic = topicEl ? topicEl.options[topicEl.selectedIndex].text : "";
      const subject = "[홈페이지 문의] " + topic + " - " + (data.get("name") || "");
      const body = "이름: " + (data.get("name") || "") + "\n회신 이메일: " + (data.get("email") || "") + "\n문의 유형: " + topic + "\n\n" + (data.get("message") || "");
      window.location.href = "mailto:" + MAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      status.textContent = "메일 앱이 열립니다. 열리지 않으면 " + MAIL + " 로 직접 보내 주세요.";
      form.reset();
    });
  }
})();
