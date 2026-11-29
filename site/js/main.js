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
    const MAIL = "hello@metaplatform.dev";
    const submitBtn = document.getElementById("formSubmit");
    const setStatus = (text, isError) => {
      status.textContent = text;
      status.classList.toggle("is-error", Boolean(isError));
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const data = Object.fromEntries(new FormData(form).entries());
      if (submitBtn) submitBtn.disabled = true;
      setStatus("문의를 보내는 중입니다…", false);

      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.ok) {
          throw new Error(result.error || "문의를 보내지 못했습니다.");
        }
        form.reset();
        setStatus("문의가 접수되었습니다. 확인 후 회신 이메일로 연락드리겠습니다.", false);
      } catch (err) {
        setStatus((err && err.message ? err.message : "문의를 보내지 못했습니다.") + " 잠시 뒤 다시 시도하시거나 " + MAIL + " 로 직접 보내 주세요.", true);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
})();
