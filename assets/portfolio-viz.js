/* Derive overview bars from the same public page cards they summarize.
 * Keep the server-rendered numbers as a no-script fallback.
 * No requests, storage, or publication/status mutations. */
(function () {
  "use strict";
  function share(count, total) { return total ? 100 * count / total : 0; }
  function counts(values) {
    return values.reduce(function (out, value) {
      out[value] = (out[value] || 0) + 1;
      return out;
    }, Object.create(null));
  }
  function updateRow(row, count, total, suffix) {
    var label = row.querySelector(".ev-bar-label span");
    var bar = row.querySelector(".ev-bar span");
    if (label) label.textContent = count + suffix + " / " + total + suffix;
    if (bar) bar.style.width = share(count, total) + "%";
  }
  function updateText(nodes, value) {
    nodes.forEach(function (node) { node.textContent = String(value); });
  }
  function render(doc) {
    var projectRows = Array.from(doc.querySelectorAll("[data-project-group]"));
    if (projectRows.length) {
      var projectCounts = projectRows.map(function (row) {
        var group = row.getAttribute("data-project-group");
        var section = doc.getElementById("group-" + group);
        return section ? section.querySelectorAll(".project-card").length : 0;
      });
      var projectTotal = projectCounts.reduce(function (sum, n) { return sum + n; }, 0);
      updateText(doc.querySelectorAll("[data-project-total]"), projectTotal);
      projectRows.forEach(function (row, i) {
        updateRow(row, projectCounts[i], projectTotal, "");
        var group = row.getAttribute("data-project-group");
        updateText(doc.querySelectorAll('[data-project-group-count="' + group + '"]'), projectCounts[i]);
      });
    }
    var list = doc.getElementById("pub-list");
    var panel = doc.getElementById("archive-status-viz");
    if (list && panel) {
      var cards = Array.from(list.querySelectorAll(".pub-item"));
      var rows = Array.from(panel.querySelectorAll("[data-archive-status]"));
      var known = rows.map(function (row) { return row.getAttribute("data-archive-status"); });
      var statusCounts = counts(cards.map(function (card) {
        var status = card.getAttribute("data-status") || "other";
        return known.indexOf(status) !== -1 ? status : "other";
      }));
      // If a new status is introduced, don't silently drop its entries.
      if ((statusCounts.other || 0) > 0 && known.indexOf("other") === -1) {
        var row = doc.createElement("li"); row.setAttribute("data-archive-status", "other");
        var label = doc.createElement("div"); label.className = "ev-bar-label";
        var title = doc.createElement("strong"); title.textContent = "기타 상태";
        label.appendChild(title); label.appendChild(doc.createElement("span"));
        var track = doc.createElement("div"); track.className = "ev-bar"; track.setAttribute("aria-hidden", "true");
        track.appendChild(doc.createElement("span")); row.appendChild(label); row.appendChild(track);
        panel.querySelector(".ev-bars").appendChild(row); rows.push(row);
      }
      updateText(doc.querySelectorAll("[data-publication-total]"), cards.length);
      rows.forEach(function (row) {
        updateRow(row, statusCounts[row.getAttribute("data-archive-status")] || 0, cards.length, "개");
      });
    }
  }
  if (typeof module !== "undefined" && module.exports) module.exports = {share:share, counts:counts, render:render};
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { render(document); }, {once:true});
    else render(document);
  }
})();
