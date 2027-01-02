/* Read-only view of the publication list. No network calls or stored data. */
(function () {
  "use strict";
  var statusOrder = ["published", "review", "preprint", "prep", "other"];
  var labels = {published:"발행 완료", review:"심사 중", preprint:"프리프린트", prep:"투고 준비", other:"기타"};
  function summarize(cards) {
    var groups = new Map();
    var count = 0;
    cards.forEach(function (card) {
      if (card.hidden) return;
      var year = card.getAttribute("data-pub-year");
      if (!/^\d{4}$/.test(year || "")) year = "미상";
      var status = card.getAttribute("data-status");
      if (statusOrder.indexOf(status) < 0) status = "other";
      if (!groups.has(year)) groups.set(year, { year:year, count:0, published:0, review:0, preprint:0, prep:0, other:0 });
      var group = groups.get(year);
      group[status]++;
      group.count++;
      count++;
    });
    var rows = Array.from(groups.values()).sort(function (a,b) {
      return a.year === "미상" ? 1 : b.year === "미상" ? -1 : Number(b.year)-Number(a.year);
    });
    return {count:count, max:rows.reduce(function (max,g) {return Math.max(max,g.count);},0), rows:rows};
  }
  if (typeof module !== "undefined" && module.exports) module.exports = summarize;
  if (typeof document === "undefined") return;

  function init() {
    var list = document.getElementById("pub-list");
    var panel = document.getElementById("archive-year-viz");
    var output = document.getElementById("archive-year-list");
    var context = document.getElementById("archive-year-context");
    if (!list || !panel || !output || !context) return;
    function element(tag, className, text) {
      var node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.textContent = text;
      return node;
    }
    function render() {
      var cards = Array.prototype.slice.call(list.querySelectorAll(".pub-item"));
      var snapshot = summarize(cards);
      context.textContent = "현재 표시 " + snapshot.count + " / 전체 " + cards.length + "건 · 연도별 상태 구성";
      var fragment = document.createDocumentFragment();
      if (!snapshot.count) fragment.appendChild(element("li","ev-context","현재 조건에 맞는 항목이 없습니다."));
      snapshot.rows.forEach(function (group) {
        var row = element("li","ev-year-row");
        row.appendChild(element("strong","ev-years-label",group.year));
        var track = element("div","ev-years-track");
        track.setAttribute("aria-hidden","true");
        var details = [];
        statusOrder.forEach(function (status) {
          if (!group[status]) return;
          var segment = element("span","ev-"+status);
          segment.style.width = (100*group[status]/snapshot.max) + "%";
          track.appendChild(segment);
          details.push(labels[status] + " " + group[status]);
        });
        row.appendChild(track);
        row.appendChild(element("span","ev-years-count",group.count+"건"));
        row.appendChild(element("span","ev-years-detail",details.join(" · ")));
        fragment.appendChild(row);
      });
      output.replaceChildren(fragment);
      panel.hidden = false;
    }
    var queued = false;
    function schedule() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(function () {queued = false; render();});
    }
    render();
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(schedule).observe(list,{subtree:true,attributes:true,attributeFilter:["hidden"],childList:true});
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
