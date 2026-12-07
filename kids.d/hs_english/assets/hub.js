(function () {
  var KEY = "hsenglish.watch.v1";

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

  var data = load();
  paint(data);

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
