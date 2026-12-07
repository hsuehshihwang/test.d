(function () {
  var openS = [];
  var openW = [];
  var sel = -1;
  var showZh = false;
  var colors = ["#1a3654", "#e07a1f", "#1f7a4d"];

  function tog(arr, x) {
    if (arr.indexOf(x) >= 0) return arr.filter(function (y) { return y !== x; });
    return arr.concat([x]);
  }

  function addSegments(container, segs, interactive) {
    segs.forEach(function (s) {
      if (typeof s === "string") {
        container.appendChild(document.createTextNode(s));
        return;
      }
      var word = V[s[1]];
      if (!interactive) {
        var b = document.createElement("b");
        b.title = word.pos + " " + word.zh;
        b.style.color = "#24507a";
        b.textContent = s[0];
        container.appendChild(b);
        return;
      }
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "story-word";
      btn.title = word.pos + " " + word.zh;
      btn.textContent = s[0];
      btn.setAttribute("data-id", String(s[1]));
      btn.setAttribute("aria-pressed", sel === s[1] ? "true" : "false");
      container.appendChild(btn);
    });
  }

  function renderStory() {
    var root = document.getElementById("story");
    root.textContent = "";
    STORY.forEach(function (para) {
      var block = document.createElement("div");
      block.className = "story-para";
      var p = document.createElement("p");
      p.className = "story-en";
      addSegments(p, para.en, true);
      block.appendChild(p);
      var hit = para.en.some(function (s) { return typeof s !== "string" && s[1] === sel; });
      if (hit && sel >= 0) {
        var gloss = document.createElement("div");
        gloss.className = "gloss";
        gloss.textContent = V[sel].en + "　" + V[sel].pos + "　" + V[sel].zh + "　💡 " + V[sel].cue;
        block.appendChild(gloss);
      }
      var zh = document.createElement("p");
      zh.className = "story-zh";
      zh.textContent = para.zh;
      zh.hidden = !showZh;
      block.appendChild(zh);
      root.appendChild(block);
    });
  }

  function renderMind() {
    var root = document.getElementById("mind");
    root.textContent = "";
    SCENES.forEach(function (sc, k) {
      var color = colors[k % colors.length];
      var opened = openS.indexOf(k) >= 0;
      if (k > 0) {
        var arrow = document.createElement("div");
        arrow.className = "arrow";
        var bar = document.createElement("i");
        var down = document.createElement("span");
        down.textContent = "▼";
        arrow.appendChild(bar);
        arrow.appendChild(down);
        root.appendChild(arrow);
      }
      var title = document.createElement("button");
      title.type = "button";
      title.className = "scene-title" + (opened ? " open" : "");
      title.style.border = "2px solid " + color;
      title.setAttribute("aria-expanded", opened ? "true" : "false");
      var name = document.createElement("span");
      name.textContent = (opened ? "▾ " : "▸ ") + sc.name;
      var count = document.createElement("span");
      count.className = "count";
      count.textContent = "（" + sc.ids.length + " 字）";
      title.appendChild(name);
      title.appendChild(count);
      title.addEventListener("click", function () {
        openS = tog(openS, k);
        renderMind();
      });
      root.appendChild(title);

      var link = document.createElement("div");
      link.className = "scene-link";
      var en = document.createElement("div");
      addSegments(en, SENT[k].en, false);
      var zh = document.createElement("div");
      zh.className = "zhline";
      zh.textContent = SENT[k].zh;
      link.appendChild(en);
      link.appendChild(zh);
      root.appendChild(link);

      if (!opened) return;
      var tree = document.createElement("div");
      tree.className = "tree mm-in";
      tree.style.borderLeft = "3px solid " + color;
      sc.ids.forEach(function (i) {
        var wo = openW.indexOf(i) >= 0;
        var wrap = document.createElement("div");
        var row = document.createElement("div");
        row.className = "word-row";
        var stem = document.createElement("div");
        stem.className = "word-stem";
        stem.style.background = color;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "word-btn" + (wo ? " open" : "");
        btn.setAttribute("aria-expanded", wo ? "true" : "false");
        btn.appendChild(document.createTextNode(wo ? "▾ " : "▸ "));
        var strong = document.createElement("b");
        strong.textContent = V[i].en;
        btn.appendChild(strong);
        btn.appendChild(document.createTextNode(" " + V[i].pos + " " + V[i].zh));
        btn.addEventListener("click", function () {
          openW = tog(openW, i);
          renderMind();
        });
        row.appendChild(stem);
        row.appendChild(btn);
        wrap.appendChild(row);
        if (wo) {
          var detail = document.createElement("div");
          detail.className = "word-detail mm-in";
          var info = ROOT[i];
          if (info) {
            var parts = document.createElement("div");
            info.parts.forEach(function (pair) {
              var chip = document.createElement("span");
              chip.className = "chip";
              chip.style.borderColor = color;
              var bit = document.createElement("b");
              bit.textContent = pair[0];
              var meaning = document.createElement("span");
              meaning.style.color = "#5c6b7a";
              meaning.textContent = " " + pair[1];
              chip.appendChild(bit);
              chip.appendChild(meaning);
              parts.appendChild(chip);
            });
            detail.appendChild(parts);
            var fam = document.createElement("div");
            var label = document.createElement("span");
            label.style.color = "#8a8175";
            label.textContent = "同家族：";
            fam.appendChild(label);
            info.fam.forEach(function (f) {
              var inLesson = LESSON.has(f.split(" ")[0]);
              var pill = document.createElement("span");
              pill.className = "fam" + (inLesson ? " in" : "");
              pill.textContent = (inLesson ? "★ " : "") + f;
              fam.appendChild(pill);
            });
            detail.appendChild(fam);
            if (info.note) {
              var note = document.createElement("div");
              note.style.color = "#8a8175";
              note.textContent = info.note;
              detail.appendChild(note);
            }
          } else {
            var cue = document.createElement("div");
            cue.textContent = "💡 無明確字根，用聯想：" + V[i].cue;
            detail.appendChild(cue);
          }
          wrap.appendChild(detail);
        }
        tree.appendChild(wrap);
      });
      root.appendChild(tree);
    });
  }

  function renderTable() {
    var body = document.getElementById("mem-body");
    V.forEach(function (v, i) {
      var tr = document.createElement("tr");
      [String(i + 1), v.en, v.pos, v.zh, v.root, v.img].forEach(function (cell) {
        var td = document.createElement("td");
        td.textContent = cell;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  }

  document.getElementById("show-zh").addEventListener("change", function (e) {
    showZh = e.target.checked;
    renderStory();
  });
  document.getElementById("story").addEventListener("click", function (e) {
    var btn = e.target.closest(".story-word");
    if (!btn) return;
    var id = Number(btn.getAttribute("data-id"));
    sel = sel === id ? -1 : id;
    renderStory();
  });
  document.getElementById("open-all").addEventListener("click", function () {
    openS = SCENES.map(function (_, k) { return k; });
    openW = V.map(function (_, i) { return i; });
    renderMind();
  });
  document.getElementById("close-all").addEventListener("click", function () {
    openS = [];
    openW = [];
    renderMind();
  });
  renderStory();
  renderMind();
  renderTable();
})();
