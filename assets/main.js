/* =====================================================================
   AI Society Research Lab — 공통 스크립트 (2027.01)
   - 현재 연도 표기
   - 스크롤 진행 막대(scroll-progress)
   - 접근성 있는 모바일 내비게이션 토글
   - 스크롤 등장(reveal) 애니메이션
   - 맨 위로(back-to-top) 버튼
   - 페이지 내 이동 내비게이션(pipe-nav) 스크롤 스파이
   - 연구 & 출판 아카이브: 검색(/) · 유형/상태 필터 · 상태 요약 칩 · 정렬 · 저장(★) · CSV 내보내기
   ===================================================================== */
(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    /* 연도 자동 갱신 */
    document.querySelectorAll("#year, [data-year]").forEach(function (el) {
      el.textContent = new Date().getFullYear();
    });

    /* 모바일 내비게이션 */
    var navToggle = document.querySelector(".nav-toggle");
    var navLinks = document.querySelector(".nav-links");
    if (navToggle && navLinks) {
      if (!navLinks.id) navLinks.id = "primary-nav";
      navToggle.setAttribute("aria-controls", navLinks.id);

      var setNav = function (open) {
        navLinks.classList.toggle("nav-open", open);
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
        navToggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
      };
      var closeNav = function () {
        setNav(false);
      };

      navToggle.addEventListener("click", function () {
        setNav(!navLinks.classList.contains("nav-open"));
      });

      /* 링크 클릭 · 바깥 영역 클릭 · ESC 시 닫기 */
      navLinks.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", closeNav);
      });
      document.addEventListener("click", function (e) {
        if (!navLinks.classList.contains("nav-open")) return;
        if (e.target.closest(".nav")) return;
        closeNav();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") closeNav();
      });
    }

    /* 스크롤 등장 애니메이션 */
    var reveals = document.querySelectorAll(".reveal");
    var reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reveals.length && "IntersectionObserver" in window && !reduceMotion) {
      var io = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: "0px 0px -8% 0px" }
      );
      reveals.forEach(function (el) {
        io.observe(el);
      });
    } else {
      /* 폴백: 모두 표시 */
      reveals.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }

    /* 스크롤 진행 막대 + 맨 위로 버튼 (같은 스크롤 이벤트로 처리) */
    var progress = document.querySelector(".scroll-progress");
    if (!progress) {
      progress = document.createElement("div");
      progress.className = "scroll-progress";
      progress.setAttribute("aria-hidden", "true");
      document.body.appendChild(progress);
    }

    var toTop = document.querySelector(".to-top");
    var onScroll = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      if (toTop) {
        if (window.scrollY > 500) toTop.classList.add("show");
        else toTop.classList.remove("show");
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener("click", function () {
        window.scrollTo({
          top: 0,
          behavior: reduceMotion ? "auto" : "smooth",
        });
      });
    }

    /* 페이지 내 이동 내비게이션(pipe-nav) 스크롤 스파이 */
    initPipeNav();

    /* 연구 & 출판 아카이브 (research.html 전용) */
    initArchive();
  });

  /* ------------------------------------------------------------------
     Sticky in-page navigation: highlight the section in view
     ------------------------------------------------------------------ */
  function initPipeNav() {
    var links = Array.prototype.slice.call(
      document.querySelectorAll(".pipe-nav .pipe-link[href^='#']")
    );
    if (!links.length || !("IntersectionObserver" in window)) return;

    var pairs = links
      .map(function (link) {
        var id = link.getAttribute("href").slice(1);
        var target = document.getElementById(id);
        return target ? { link: link, target: target } : null;
      })
      .filter(Boolean);

    if (!pairs.length) return;

    var setActive = function (activeLink) {
      links.forEach(function (l) {
        var on = l === activeLink;
        l.classList.toggle("active", on);
        if (on) l.setAttribute("aria-current", "true");
        else l.removeAttribute("aria-current");
      });
    };

    var visible = {};
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          visible[entry.target.id] = entry.isIntersecting;
        });
        /* 문서 순서상 가장 먼저 보이는 섹션을 활성화 */
        var current = null;
        pairs.forEach(function (p) {
          if (visible[p.target.id] && !current) current = p;
        });
        if (current) {
          setActive(current.link);
          /* 좁은 화면에서 활성 칩이 가려지지 않도록 가로 스크롤 */
          if (current.link.scrollIntoView && window.innerWidth <= 720) {
            current.link.scrollIntoView({ block: "nearest", inline: "nearest" });
          }
        }
      },
      { rootMargin: "-140px 0px -55% 0px", threshold: 0 }
    );

    pairs.forEach(function (p) {
      observer.observe(p.target);
    });
  }

  /* ------------------------------------------------------------------
     출판물 아카이브: 검색 · 필터 · 정렬 · 저장(★) · CSV 내보내기
     ------------------------------------------------------------------ */
  function initArchive() {
    var list = document.getElementById("pub-list");
    var tools = document.getElementById("archive-tools");
    if (!list || !tools) return;

    var items = Array.prototype.slice.call(list.querySelectorAll(".pub-item"));
    if (!items.length) return;

    var STORE_KEY = "aislab-bookmarks-v1";
    var TYPE_ORDER = {
      "Journal Article": 0,
      "Conference Paper": 1,
      "Preprint": 2,
      "Manuscript": 3,
      "Working Paper": 4,
      "Issue Brief": 5,
    };
    var STATUS_LABEL = {
      published: "발행 완료",
      preprint: "프리프린트",
      review: "심사 중",
      prep: "투고 준비",
      draft: "초안 · 작성 중",
    };
    var STATUS_ORDER = ["published", "preprint", "review", "prep", "draft"];

    var state = {
      query: "",
      type: "all",
      status: "all",
      sort: "newest",
      bookmarksOnly: false,
      bookmarks: loadBookmarks(),
    };

    /* 각 항목에서 검색·정렬에 쓸 텍스트를 미리 뽑아 둔다 */
    var records = items.map(function (el, index) {
      var text = function (sel) {
        var node = el.querySelector(sel);
        return node ? node.textContent.replace(/\s+/g, " ").trim() : "";
      };
      return {
        el: el,
        index: index,
        id: el.getAttribute("data-pub-id") || "pub-" + index,
        type: el.getAttribute("data-type") || text(".pub-type") || "기타",
        status: el.getAttribute("data-status") || "draft",
        year: parseInt(el.getAttribute("data-pub-year"), 10) || 0,
        order: parseInt(el.getAttribute("data-order"), 10) || index,
        title: text(".pub-title"),
        abstract: text(".pub-abstract"),
        link: el.querySelector(".pub-link") ? el.querySelector(".pub-link").getAttribute("href") || "" : "",
        search: (el.textContent || "").toLocaleLowerCase(),
      };
    });

    var typeFilter = document.getElementById("pub-type-filter");
    var statusFilter = document.getElementById("pub-status-filter");
    var searchInput = document.getElementById("pub-search");
    var searchClear = document.getElementById("pub-search-clear");
    var sortSelect = document.getElementById("pub-sort");
    var bookmarkOnly = document.getElementById("pub-bookmark-only");
    var exportBtn = document.getElementById("pub-export");
    var statusEl = document.getElementById("archive-status");
    var emptyEl = document.getElementById("archive-empty");
    var resetBtn = document.getElementById("archive-reset");
    var summaryEl = document.getElementById("archive-summary");

    function loadBookmarks() {
      try {
        var raw = JSON.parse(window.localStorage.getItem(STORE_KEY) || "[]");
        return Array.isArray(raw) ? raw : [];
      } catch (e) {
        return [];
      }
    }

    function saveBookmarks() {
      try {
        window.localStorage.setItem(STORE_KEY, JSON.stringify(state.bookmarks));
      } catch (e) {
        /* 저장소가 막힌 환경(시크릿 모드 등)에서는 이번 화면에서만 유지 */
      }
    }

    function isBookmarked(id) {
      return state.bookmarks.indexOf(id) !== -1;
    }

    /* 필터 칩(유형 / 상태) 동적 생성 */
    function buildChips(container, key, values, labelOf) {
      if (!container) return;
      container.innerHTML = "";
      var addChip = function (value, label, count) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "filter-chip" + (state[key] === value ? " active" : "");
        b.dataset.value = value;
        b.setAttribute("aria-pressed", state[key] === value ? "true" : "false");
        b.appendChild(document.createTextNode(label));
        var c = document.createElement("span");
        c.className = "chip-count";
        c.textContent = count;
        b.appendChild(c);
        container.appendChild(b);
      };
      addChip("all", "전체", records.length);
      values.forEach(function (value) {
        var n = records.filter(function (r) { return r[key] === value; }).length;
        addChip(value, labelOf(value), n);
      });
      container.addEventListener("click", function (e) {
        var btn = e.target.closest(".filter-chip");
        if (!btn) return;
        state[key] = btn.dataset.value;
        container.querySelectorAll(".filter-chip").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        apply();
      });
    }

    var types = [];
    records.forEach(function (r) {
      if (types.indexOf(r.type) === -1) types.push(r.type);
    });
    types.sort(function (a, b) {
      return (TYPE_ORDER[a] === undefined ? 9 : TYPE_ORDER[a]) - (TYPE_ORDER[b] === undefined ? 9 : TYPE_ORDER[b]);
    });
    buildChips(typeFilter, "type", types, function (v) { return v; });

    var statuses = [];
    records.forEach(function (r) {
      if (statuses.indexOf(r.status) === -1) statuses.push(r.status);
    });
    statuses.sort(function (a, b) {
      var ia = STATUS_ORDER.indexOf(a);
      var ib = STATUS_ORDER.indexOf(b);
      return (ia === -1 ? 9 : ia) - (ib === -1 ? 9 : ib);
    });
    buildChips(statusFilter, "status", statuses, function (v) { return STATUS_LABEL[v] || v; });

    /* 상단 상태 요약 칩 (한눈에 보기 + 클릭하면 상태 필터) */
    function buildSummary() {
      if (!summaryEl) return;
      summaryEl.innerHTML = "";
      var label = document.createElement("span");
      label.className = "summary-label";
      label.textContent = "한눈에 보기";
      summaryEl.appendChild(label);

      var add = function (value, text, count) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "summary-chip" + (state.status === value ? " active" : "");
        b.dataset.value = value;
        b.setAttribute("aria-pressed", state.status === value ? "true" : "false");
        b.appendChild(document.createTextNode(text));
        var c = document.createElement("span");
        c.className = "chip-count";
        c.textContent = count;
        b.appendChild(c);
        summaryEl.appendChild(b);
      };
      add("all", "전체", records.length);
      statuses.forEach(function (s) {
        var n = records.filter(function (r) { return r.status === s; }).length;
        add(s, STATUS_LABEL[s] || s, n);
      });

      summaryEl.addEventListener("click", function (e) {
        var btn = e.target.closest(".summary-chip");
        if (!btn) return;
        state.status = btn.dataset.value;
        syncFilterChips(statusFilter, state.status);
        apply();
      });
    }

    function syncFilterChips(container, value) {
      if (!container) return;
      container.querySelectorAll(".filter-chip").forEach(function (b) {
        var on = b.dataset.value === value;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    }

    function visibleRecords() {
      var q = state.query;
      var filtered = records.filter(function (r) {
        if (state.type !== "all" && r.type !== state.type) return false;
        if (state.status !== "all" && r.status !== state.status) return false;
        if (state.bookmarksOnly && !isBookmarked(r.id)) return false;
        if (q && r.search.indexOf(q) === -1) return false;
        return true;
      });
      filtered.sort(function (a, b) {
        if (state.sort === "title") return a.title.localeCompare(b.title, "ko");
        if (state.sort === "type") {
          var ta = TYPE_ORDER[a.type] === undefined ? 9 : TYPE_ORDER[a.type];
          var tb = TYPE_ORDER[b.type] === undefined ? 9 : TYPE_ORDER[b.type];
          if (ta !== tb) return ta - tb;
          return a.order - b.order;
        }
        /* 최신순: 연도 내림차순 → 원래 순서 */
        if (a.year !== b.year) return b.year - a.year;
        return a.order - b.order;
      });
      return filtered;
    }

    function apply() {
      var visible = visibleRecords();
      var shownIds = {};
      visible.forEach(function (r) { shownIds[r.id] = true; });

      /* 정렬 순서대로 DOM을 다시 배치하고, 보이지 않는 항목은 hidden 처리 */
      records.forEach(function (r) {
        r.el.hidden = !shownIds[r.id];
      });
      visible.forEach(function (r) {
        list.appendChild(r.el);
      });

      if (emptyEl) emptyEl.hidden = visible.length !== 0;
      if (statusEl) {
        var parts = [];
        parts.push(records.length === visible.length
          ? "전체 " + records.length + "건"
          : visible.length + " / " + records.length + "건 표시");
        if (state.query) parts.push("검색어 “" + state.query + "”");
        if (state.type !== "all") parts.push("유형: " + state.type);
        if (state.status !== "all") parts.push("상태: " + (STATUS_LABEL[state.status] || state.status));
        if (state.bookmarksOnly) parts.push("저장됨만");
        statusEl.textContent = parts.join(" · ");
      }
      if (searchClear) searchClear.hidden = state.query.length === 0;

      /* 요약 칩의 활성 상태도 함께 맞춘다 */
      if (summaryEl) {
        summaryEl.querySelectorAll(".summary-chip").forEach(function (b) {
          var on = b.dataset.value === state.status;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }
    }

    function syncBookmarkButtons() {
      records.forEach(function (r) {
        var on = isBookmarked(r.id);
        var btn = r.el.querySelector(".bookmark-btn");
        if (!btn) return;
        btn.textContent = on ? "★" : "☆";
        btn.setAttribute("aria-pressed", on ? "true" : "false");
        btn.setAttribute("aria-label", on ? "저장 취소" : "이 출판물 저장하기");
        btn.title = on ? "저장 취소" : "저장하기";
        btn.classList.toggle("is-bookmarked", on);
        r.el.classList.toggle("is-bookmarked", on);
      });
      if (bookmarkOnly) {
        bookmarkOnly.setAttribute("aria-pressed", state.bookmarksOnly ? "true" : "false");
        bookmarkOnly.classList.toggle("active", state.bookmarksOnly);
        bookmarkOnly.textContent = "★ 저장됨만 (" + state.bookmarks.filter(function (id) {
          return records.some(function (r) { return r.id === id; });
        }).length + ")";
      }
    }

    /* 저장(★) 버튼 */
    items.forEach(function (el) {
      var btn = el.querySelector(".bookmark-btn");
      if (!btn) return;
      btn.addEventListener("click", function () {
        var id = el.getAttribute("data-pub-id");
        var idx = state.bookmarks.indexOf(id);
        if (idx === -1) state.bookmarks.push(id);
        else state.bookmarks.splice(idx, 1);
        saveBookmarks();
        syncBookmarkButtons();
        apply();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        state.query = searchInput.value.trim().toLocaleLowerCase();
        apply();
      });
      /* "/" 키로 검색창으로 바로 이동 */
      document.addEventListener("keydown", function (e) {
        if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
        var t = e.target;
        var tag = t && t.tagName ? t.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return;
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      });
    }
    if (searchClear) {
      searchClear.addEventListener("click", function () {
        searchInput.value = "";
        state.query = "";
        searchInput.focus();
        apply();
      });
    }
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        state.sort = sortSelect.value;
        apply();
      });
    }
    if (bookmarkOnly) {
      bookmarkOnly.addEventListener("click", function () {
        state.bookmarksOnly = !state.bookmarksOnly;
        syncBookmarkButtons();
        apply();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state.query = "";
        state.type = "all";
        state.status = "all";
        state.bookmarksOnly = false;
        state.sort = "newest";
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "newest";
        document.querySelectorAll("#pub-type-filter .filter-chip, #pub-status-filter .filter-chip").forEach(function (b) {
          var on = b.dataset.value === "all";
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        syncBookmarkButtons();
        apply();
      });
    }

    /* CSV 내보내기: 현재 필터·정렬 결과를 그대로 저장 */
    function csvCell(value) {
      var s = String(value == null ? "" : value);
      return '"' + s.replace(/"/g, '""') + '"';
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        var visible = visibleRecords();
        if (!visible.length) {
          if (statusEl) statusEl.textContent = "내보낼 출판물이 없습니다.";
          return;
        }
        var header = ["유형", "연도", "상태", "제목", "초록", "링크"].map(csvCell).join(",");
        var rows = visible.map(function (r) {
          return [
            r.type,
            r.year || "",
            STATUS_LABEL[r.status] || r.status,
            r.title,
            r.abstract,
            r.link,
          ].map(csvCell).join(",");
        });
        var csv = "\uFEFF" + [header].concat(rows).join("\r\n") + "\r\n";
        var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "ai-society-lab-publications.csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        if (statusEl) statusEl.textContent = visible.length + "건을 CSV로 내보냈습니다.";
      });
    }

    /* 도구 모음 표시 + 첫 상태 반영 */
    buildSummary();
    tools.hidden = false;
    syncBookmarkButtons();
    apply();
  }
})();
