/* ultimatefrontend.com: small behaviours. Every page works without this file; it only adds movement and the switches. */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  root.classList.add("js");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function all(selector, within) {
    return Array.prototype.slice.call((within || doc).querySelectorAll(selector));
  }

  /* The menu button on narrow screens. */
  var button = doc.querySelector(".menu-button");
  var nav = doc.getElementById("site-nav");
  if (button && nav) {
    var show = function (open) {
      nav.classList.toggle("is-open", open);
      button.setAttribute("aria-expanded", String(open));
    };
    button.addEventListener("click", function () {
      show(button.getAttribute("aria-expanded") !== "true");
    });
    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        show(false);
        button.focus();
      }
    });
  }

  /* Parts that appear as they scroll into view. */
  var hidden = all(".reveal");
  if (hidden.length) {
    if (calm || !("IntersectionObserver" in window)) {
      hidden.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            seen.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
      hidden.forEach(function (el) { seen.observe(el); });
    }
  }

  /* The stage on the home page: pictures that change by themselves, or when a name is pressed. */
  all("[data-stage]").forEach(function (stage) {
    var pictures = all(".stage__set img", stage);
    var names = all(".stage__bar button", stage);
    var caption = stage.querySelector("[data-stage-caption]");
    var at = 0;
    var timer = null;
    function go(index, byHand) {
      at = (index + pictures.length) % pictures.length;
      pictures.forEach(function (img, i) { img.classList.toggle("is-on", i === at); });
      names.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === at)); });
      if (caption) caption.textContent = pictures[at].getAttribute("data-caption") || "";
      if (byHand) stop();
    }
    function start() {
      if (calm || timer || pictures.length < 2) return;
      timer = window.setInterval(function () { go(at + 1, false); }, 5200);
    }
    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }
    names.forEach(function (b, i) {
      b.addEventListener("click", function () { go(i, true); });
    });
    stage.addEventListener("pointerenter", stop);
    stage.addEventListener("pointerleave", start);
    go(0, false);
    start();

    /* The picture leans a little towards the pointer. */
    var tilt = stage.querySelector(".stage__tilt");
    if (tilt && !calm && window.matchMedia("(pointer: fine)").matches) {
      stage.addEventListener("pointermove", function (event) {
        var box = stage.getBoundingClientRect();
        var x = (event.clientX - box.left) / box.width - 0.5;
        var y = (event.clientY - box.top) / box.height - 0.5;
        tilt.style.setProperty("--ry", (x * 5).toFixed(2) + "deg");
        tilt.style.setProperty("--rx", (3 - y * 4).toFixed(2) + "deg");
      });
      stage.addEventListener("pointerleave", function () {
        tilt.style.removeProperty("--ry");
        tilt.style.removeProperty("--rx");
      });
    }
  });

  /* Tabs that change a picture and the sentence under it (the six views). */
  all("[data-switch]").forEach(function (box) {
    var tabs = all("[role=tab]", box);
    var pictures = all(".switch__views img", box);
    var say = box.querySelector(".switch__say");
    function pick(index, focus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute("aria-selected", String(on));
        tab.tabIndex = on ? 0 : -1;
        if (on && focus) tab.focus();
      });
      pictures.forEach(function (img, i) { img.classList.toggle("is-on", i === index); });
      if (say) say.textContent = tabs[index].getAttribute("data-say") || "";
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { pick(i, false); });
      tab.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") pick((i + 1) % tabs.length, true);
        if (event.key === "ArrowLeft") pick((i - 1 + tabs.length) % tabs.length, true);
      });
    });
    pick(0, false);
  });

  /* Before and after: the line follows the slider; the names under it change the shader shown. */
  all("[data-compare]").forEach(function (box) {
    var frame = box.querySelector(".compare");
    var slider = box.querySelector("input[type=range]");
    var after = box.querySelector(".compare__after");
    var tag = box.querySelector(".compare__tag--r");
    if (!frame || !slider) return;
    var set = function () { frame.style.setProperty("--pos", slider.value + "%"); };
    slider.addEventListener("input", set);
    set();
    var presets = all(".presets button", box);
    presets.forEach(function (b) {
      b.addEventListener("click", function () {
        presets.forEach(function (other) { other.setAttribute("aria-pressed", String(other === b)); });
        if (after) after.src = b.getAttribute("data-src");
        if (tag) tag.textContent = b.textContent;
      });
    });
    /* Once, when it first comes into view, the line sweeps across so it is clear that it moves. */
    if (!calm && "IntersectionObserver" in window) {
      var once = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        once.disconnect();
        var started = null;
        var sweep = function (now) {
          if (started === null) started = now;
          var t = Math.min(1, (now - started) / 1800);
          slider.value = String(50 + Math.sin(t * Math.PI * 2) * 22);
          set();
          if (t < 1 && doc.activeElement !== slider) window.requestAnimationFrame(sweep);
        };
        window.requestAnimationFrame(sweep);
      }, { threshold: 0.6 });
      once.observe(frame);
    }
  });

  /* Cards: a soft light follows the pointer. */
  all(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (event) {
      var box = card.getBoundingClientRect();
      card.style.setProperty("--mx", (event.clientX - box.left) + "px");
      card.style.setProperty("--my", (event.clientY - box.top) + "px");
    });
  });

  /* Features page: the list on the left shows where you are. */
  var links = all(".toc a[href^='#']");
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var here = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove("is-here"); });
        var link = byId[entry.target.id];
        if (link) link.classList.add("is-here");
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) {
      var part = doc.getElementById(id);
      if (part) here.observe(part);
    });
  }

  /* Frame generation: 2x, 3x or 4x changes how many frames are added between the game's own. */
  all(".fg").forEach(function (fg) {
    var buttons = all("button[data-x]", fg), cells = all(".fg__strip i", fg), fps = fg.querySelector("[data-fg-fps]");
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var x = Number(button.getAttribute("data-x"));
        fg.setAttribute("data-fg", String(x));
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", b === button ? "true" : "false"); });
        cells.forEach(function (cell, i) { cell.className = i % x === 0 ? "real" : ""; });
        if (fps) fps.textContent = (30 * x) + " fps";
      });
    });
  });
})();
