/* =========================================================
   CV — Zaid Hsaine
   Impression, copie de l'e-mail, mode sombre, apparition
   ========================================================= */

(function () {
  "use strict";

  var THEME_KEY = "cv-theme";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Petite notification ---------- */

  var toast = document.getElementById("toast");
  var toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  /* ---------- Impression / PDF ---------- */

  var printBtn = document.getElementById("print-cv");
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  /* ---------- Copie de l'adresse e-mail ---------- */

  function copyFallback(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(field);
    return ok;
  }

  var copyBtn = document.getElementById("copy-mail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var mail = copyBtn.getAttribute("data-mail") || "";

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(mail).then(
          function () {
            showToast("E-mail copié : " + mail);
          },
          function () {
            showToast(copyFallback(mail) ? "E-mail copié : " + mail : mail);
          }
        );
        return;
      }

      showToast(copyFallback(mail) ? "E-mail copié : " + mail : mail);
    });
  }

  /* ---------- Mode sombre ---------- */

  var themeBtn = document.getElementById("toggle-theme");

  function readTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (err) {
      return null;
    }
  }

  function saveTheme(value) {
    try {
      localStorage.setItem(THEME_KEY, value);
    } catch (err) {
      /* stockage indisponible : on ignore */
    }
  }

  function applyTheme(isDark) {
    document.body.classList.toggle("dark", isDark);
    if (themeBtn) {
      themeBtn.textContent = isDark ? "Mode clair" : "Mode sombre";
      themeBtn.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
  }

  var stored = readTheme();
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(stored ? stored === "dark" : prefersDark);

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var isDark = !document.body.classList.contains("dark");
      applyTheme(isDark);
      saveTheme(isDark ? "dark" : "light");
    });
  }

  /* ---------- Apparition progressive des sections ---------- */

  var sections = document.querySelectorAll(".reveal");

  function revealAll() {
    sections.forEach(function (section) {
      section.classList.add("is-in");
    });
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    document.body.classList.add("js-anim");

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry, index) {
          if (!entry.isIntersecting) return;
          var target = entry.target;
          setTimeout(function () {
            target.classList.add("is-in");
          }, index * 70);
          observer.unobserve(target);
        });
      },
      { rootMargin: "0px 0px -4% 0px", threshold: 0.01 }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });

    /* Filet de securite : si l'observateur n'a pas tout declenche,
       on affiche quand meme l'integralite du CV. */
    setTimeout(revealAll, 3000);
  }

  /* ---------- Impression : tout doit être visible ---------- */

  window.addEventListener("beforeprint", revealAll);
})();
