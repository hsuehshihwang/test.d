(function () {
  var KEY = "a1movers.watch.v1";

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var data = raw ? JSON.parse(raw) : {};
      return data && typeof data === "object" ? data : {};
    } catch (err) {
      return {};
    }
  }

  function save(data) {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch (err) {
      /* private mode or full storage: the videos still play */
    }
  }

  function entry(data, id) {
    var row = data[id];
    if (!row || typeof row !== "object") row = { count: 0, done: false };
    row.count = Number(row.count) || 0;
    row.done = !!row.done;
    data[id] = row;
    return row;
  }

  function paint(data) {
    document.querySelectorAll("[data-watch-count]").forEach(function (el) {
      var row = entry(data, el.getAttribute("data-watch-count"));
      el.textContent = "觀看次數：" + row.count;
    });
    document.querySelectorAll("[data-watch-check]").forEach(function (el) {
      var row = entry(data, el.getAttribute("data-watch-check"));
      el.checked = row.done;
    });
    var total = document.querySelectorAll("video[data-watch]").length;
    var done = 0;
    document.querySelectorAll("video[data-watch]").forEach(function (video) {
      if (entry(data, video.getAttribute("data-watch")).done) done += 1;
    });
    var summary = document.getElementById("watch-summary");
    if (summary) summary.textContent = done + " / " + total;
  }

  function daysUntilExam() {
    var el = document.getElementById("exam-days");
    if (!el) return;
    var exam = new Date("2026-12-20T00:00:00+08:00");
    var days = Math.ceil((exam.getTime() - Date.now()) / 86400000);
    if (days > 1) el.textContent = "距離考試還有 " + days + " 天";
    else if (days === 1) el.textContent = "明天就要考試了";
    else if (days === 0) el.textContent = "今天是考試日";
    else el.textContent = "考試日已過";
  }

  var data = load();
  paint(data);
  daysUntilExam();

  document.querySelectorAll("video[data-watch]").forEach(function (video) {
    video.addEventListener("ended", function () {
      var id = video.getAttribute("data-watch");
      var row = entry(data, id);
      row.count += 1;
      row.done = true;
      save(data);
      paint(data);
    });
  });

  document.querySelectorAll("[data-watch-check]").forEach(function (box) {
    box.addEventListener("change", function () {
      var id = box.getAttribute("data-watch-check");
      var row = entry(data, id);
      row.done = box.checked;
      save(data);
      paint(data);
    });
  });
})();
