(function () {
  var mode = "zh";
  var scope = "all";
  var queue = [];
  var pos = 0;
  var ans = "";
  var res = null;
  var wrong = [];
  var right = 0;
  var done = false;
  var player = new Audio();
  var playToken = 0;
  var lastStatus = "";

  var sections = [S1, S2, S3, S4, S5];

  function norm(s) {
    return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/\.\.\.|…/g, " ").replace(/\s+/g, " ").trim();
  }

  function shuffle(list) {
    var b = list.slice();
    for (var i = b.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = b[i];
      b[i] = b[j];
      b[j] = tmp;
    }
    return b;
  }

  function speak(text, lang) {
    if (!("speechSynthesis" in window)) {
      lastStatus = "此瀏覽器不支援語音（speechSynthesis 不存在）";
      return false;
    }
    var ss = window.speechSynthesis;
    try { player.pause(); } catch (e) { /* already idle */ }
    ss.cancel();
    try { ss.resume(); } catch (e2) { /* some browsers throw if not paused */ }
    lastStatus = "語音數量：" + ss.getVoices().length;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = lang.indexOf("en") === 0 ? 0.8 : 0.9;
    var voices = ss.getVoices();
    var v = null;
    var i;
    for (i = 0; i < voices.length; i++) {
      if (voices[i].lang.replace("_", "-") === lang) { v = voices[i]; break; }
    }
    if (!v) {
      for (i = 0; i < voices.length; i++) {
        if (voices[i].lang.indexOf(lang.slice(0, 2)) === 0) { v = voices[i]; break; }
      }
    }
    if (v) u.voice = v;
    ss.speak(u);
    return true;
  }

  // audio.json stores the same clips as files: zh[i] is z{i}.mp3 (0-based),
  // and the en object key order is e0.mp3, e1.mp3, ... Duplicate spellings share one file.
  var EN_FILE = {
    "plastic": "e0.mp3",
    "convenience": "e1.mp3",
    "eagerly": "e2.mp3",
    "surround": "e3.mp3",
    "drift": "e4.mp3",
    "envy": "e5.mp3",
    "crowded": "e6.mp3",
    "obviously": "e7.mp3",
    "product": "e8.mp3",
    "consume": "e9.mp3",
    "poisonous": "e10.mp3",
    "substance": "e11.mp3",
    "recycling": "e12.mp3",
    "harm": "e13.mp3",
    "environment": "e14.mp3",
    "properly": "e15.mp3",
    "eager": "e16.mp3",
    "surroundings": "e17.mp3",
    "crowd": "e18.mp3",
    "obvious": "e19.mp3",
    "produce": "e20.mp3",
    "production": "e21.mp3",
    "consumer": "e22.mp3",
    "poison": "e23.mp3",
    "recycle": "e24.mp3",
    "harmful": "e25.mp3",
    "environmental": "e26.mp3",
    "proper": "e27.mp3",
    "come along": "e28.mp3",
    "pack up": "e29.mp3",
    "on one's own": "e30.mp3",
    "for a while": "e31.mp3",
    "end up": "e32.mp3",
    "howl": "e33.mp3",
    "current": "e34.mp3",
    "tunnel": "e35.mp3",
    "chamber": "e36.mp3",
    "swallow": "e37.mp3",
    "nutritious": "e38.mp3",
    "decompose": "e39.mp3",
    "tongs": "e40.mp3",
    "pinch": "e41.mp3",
    "littering": "e42.mp3",
    "recycling plant": "e43.mp3",
    "misuse": "e44.mp3",
    "credit card": "e45.mp3",
    "photographer": "e46.mp3",
    "documentary": "e47.mp3",
    "premiere": "e48.mp3"
  };

  function clipFor(zeroIndex, which) {
    if (which === "zh") return "../audio/l5-tts/z" + zeroIndex + ".mp3";
    var file = EN_FILE[WORDS[zeroIndex].en];
    return file ? "../audio/l5-tts/" + file : null;
  }

  function playUrl(url, onFail, onOk) {
    var token = ++playToken;
    var settled = false;
    function fail() {
      if (token !== playToken || settled) return;
      settled = true;
      onFail();
    }
    function ok() {
      if (token !== playToken || settled) return;
      settled = true;
      if (onOk) onOk();
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    }
    player.pause();
    player.onerror = function () { fail(); };
    player.onplaying = function () { ok(); };
    player.src = url;
    var pending = player.play();
    if (pending && pending.catch) pending.catch(function () { fail(); });
  }

  function promptText(w, which) {
    if (which === "zh") return (POSZH[w.pos] || "") + "，" + w.zh;
    return w.en;
  }

  function promptLang(which) {
    return which === "zh" ? "zh-TW" : "en-US";
  }

  function setAudioNote(text) {
    var el = document.getElementById("audio-note");
    if (el) el.textContent = text || "";
  }

  function promptWord(index, which) {
    var w = WORDS[index];
    var url = clipFor(index, which);
    var text = promptText(w, which);
    var lang = promptLang(which);
    if (!url) {
      speak(text, lang);
      return;
    }
    playUrl(url, function () {
      speak(text, lang);
      setAudioNote("預錄聲音無法播放，改用瀏覽器語音。");
    }, function () {
      setAudioNote("");
    });
  }

  function currentWord() {
    if (!queue.length || pos < 0 || pos >= queue.length) return null;
    return WORDS[queue[pos]];
  }

  function spellingOf(w) {
    return w.note === "pack...up" ? "pack...up" : w.en;
  }

  function pool() {
    var idx = WORDS.map(function (_, i) { return i; });
    if (scope === "all") return idx;
    if (scope === "range") {
      var a = Math.max(1, parseInt(document.getElementById("from").value, 10) || 1);
      var b = Math.min(WORDS.length, parseInt(document.getElementById("to").value, 10) || WORDS.length);
      return idx.filter(function (i) { return i + 1 >= a && i + 1 <= b; });
    }
    return idx.filter(function (i) { return WORDS[i].sec === scope; });
  }

  function paintMode() {
    document.querySelectorAll("#mode button").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-mode") === mode ? "true" : "false");
    });
  }

  function paintStartLabel() {
    document.getElementById("start").textContent = "開始測驗（" + pool().length + " 題）";
    document.getElementById("range").classList.toggle("hidden", scope !== "range");
  }

  function paintQuestion() {
    var w = currentWord();
    document.getElementById("play").classList.remove("hidden");
    document.getElementById("setup").classList.add("hidden");
    document.getElementById("qhead").textContent = "第 " + (pos + 1) + " / " + queue.length + " 題　答對 " + right + "　答錯 " + wrong.length;
    document.getElementById("bar").style.width = ((pos / queue.length) * 100) + "%";
    var showText = document.getElementById("show-text").checked;
    var qtext = document.getElementById("qtext");
    if (!showText) qtext.textContent = "🎧 請聽題目";
    else if (mode === "zh") qtext.textContent = w.zh + "（" + w.pos + "）";
    else qtext.textContent = "🎧 請聽英文拼出單字";
    document.getElementById("feedback").textContent = "";
    document.getElementById("submit").textContent = "送出";
    var input = document.getElementById("ans");
    input.value = "";
    ans = "";
    res = null;
    input.focus();
  }

  function paintIdle() {
    document.getElementById("play").classList.add("hidden");
    document.getElementById("setup").classList.remove("hidden");
    paintStartLabel();
    var box = document.getElementById("done");
    if (!done || !queue.length) {
      box.classList.add("hidden");
      box.textContent = "";
      return;
    }
    box.classList.remove("hidden");
    box.textContent = "";
    var score = document.createElement("p");
    score.className = "bigscore";
    score.textContent = "完成！得分 " + right + " / " + queue.length + "（" + Math.round((right / queue.length) * 100) + "%）";
    box.appendChild(score);
    if (!wrong.length) {
      var ok = document.createElement("p");
      ok.textContent = "全對，太棒了！";
      ok.style.color = "#1f7a4d";
      ok.style.fontWeight = "700";
      box.appendChild(ok);
      return;
    }
    var title = document.createElement("p");
    title.textContent = "錯誤單字（" + wrong.length + "）";
    title.style.color = "#9d2c2c";
    title.style.fontWeight = "700";
    box.appendChild(title);
    wrong.forEach(function (i) {
      var row = document.createElement("div");
      row.className = "btnrow";
      var name = document.createElement("b");
      name.textContent = spellingOf(WORDS[i]);
      var gloss = document.createElement("span");
      gloss.textContent = WORDS[i].pos + " " + WORDS[i].zh;
      gloss.style.color = "#5c6b7a";
      var hear = document.createElement("button");
      hear.type = "button";
      hear.className = "btn quiet";
      hear.textContent = "🔊";
      hear.addEventListener("click", function () { promptWord(i, "en"); });
      row.appendChild(name);
      row.appendChild(gloss);
      row.appendChild(hear);
      box.appendChild(row);
    });
    var retry = document.createElement("button");
    retry.type = "button";
    retry.className = "btn";
    retry.textContent = "只重考錯的";
    retry.addEventListener("click", function () { start(wrong.slice()); });
    box.appendChild(retry);
  }

  function start(list) {
    if (!list.length) return;
    var random = document.getElementById("rand").checked;
    queue = random ? shuffle(list) : list.slice();
    pos = 0;
    ans = "";
    res = null;
    wrong = [];
    right = 0;
    done = false;
    paintQuestion();
    promptWord(queue[0], mode);
    document.getElementById("play").scrollIntoView({ block: "start" });
  }

  function showMark() {
    var w = currentWord();
    var box = document.getElementById("feedback");
    box.textContent = "";
    var line = document.createElement("p");
    line.className = "bigscore";
    line.style.fontSize = "1.35rem";
    line.style.color = res ? "#1f7a4d" : "#9d2c2c";
    line.textContent = (res ? "✔ 正確！" : "✘ 錯了") + "　正確拼法：" + spellingOf(w);
    var gloss = document.createElement("span");
    gloss.style.display = "block";
    gloss.style.fontSize = "1rem";
    gloss.style.fontWeight = "500";
    gloss.style.color = "#5c6b7a";
    gloss.textContent = w.pos + " " + w.zh;
    line.appendChild(gloss);
    box.appendChild(line);
    document.getElementById("qhead").textContent = "第 " + (pos + 1) + " / " + queue.length + " 題　答對 " + right + "　答錯 " + wrong.length;
    document.getElementById("submit").textContent = "下一題（Enter）";
  }

  function submit() {
    var w = currentWord();
    if (!w) return;
    if (res !== null) { next(); return; }
    ans = document.getElementById("ans").value;
    if (!ans.trim()) return;
    var ok = norm(ans) === norm(w.en) || (w.note === "pack...up" && norm(ans) === "pack...up");
    res = ok;
    if (ok) right += 1;
    else wrong.push(queue[pos]);
    showMark();
  }

  function next() {
    ans = "";
    res = null;
    if (pos + 1 >= queue.length) {
      done = true;
      paintIdle();
      return;
    }
    pos += 1;
    paintQuestion();
    promptWord(queue[pos], mode);
  }

  function fillScope() {
    var select = document.getElementById("scope");
    var options = [{ value: "all", label: "全部（" + WORDS.length + "）" }];
    sections.forEach(function (sec) {
      var n = WORDS.filter(function (w) { return w.sec === sec; }).length;
      options.push({ value: sec, label: sec + "（" + n + "）" });
    });
    options.push({ value: "range", label: "自訂題號範圍" });
    options.forEach(function (opt) {
      var el = document.createElement("option");
      el.value = opt.value;
      el.textContent = opt.label;
      select.appendChild(el);
    });
  }

  function fillTable() {
    var body = document.getElementById("word-body");
    WORDS.forEach(function (w, i) {
      var tr = document.createElement("tr");
      var en = w.note === "pack...up" ? "pack...up" : w.en;
      var zh = w.zh + (w.note && w.note !== "pack...up" ? "＊" : "");
      [String(i + 1), en, w.pos, zh, w.sec].forEach(function (cell) {
        var td = document.createElement("td");
        td.textContent = cell;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  }

  function voiceNote() {
    var count = ("speechSynthesis" in window) ? window.speechSynthesis.getVoices().length : 0;
    var text = "語音數量：" + count;
    if (count === 0) text += "（若為 0，表示此環境沒有可用語音）";
    return text;
  }

  document.getElementById("summary").textContent = "Lesson 5 The Life of a Plastic Bag 全部單字共 " + WORDS.length + " 個。聽中文打英文，或聽英文拼字。";
  document.getElementById("to").value = String(WORDS.length);
  document.getElementById("to").max = String(WORDS.length);
  document.getElementById("from").max = String(WORDS.length);
  fillScope();
  fillTable();
  paintMode();
  paintStartLabel();

  if ("speechSynthesis" in window) {
    window.speechSynthesis.addEventListener("voiceschanged", function () {
      window.speechSynthesis.getVoices();
    });
    window.speechSynthesis.getVoices();
  }

  document.getElementById("mode").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-mode]");
    if (!btn) return;
    mode = btn.getAttribute("data-mode");
    paintMode();
  });
  document.getElementById("scope").addEventListener("change", function (e) {
    scope = e.target.value;
    paintStartLabel();
  });
  document.getElementById("from").addEventListener("input", paintStartLabel);
  document.getElementById("to").addEventListener("input", paintStartLabel);
  document.getElementById("start").addEventListener("click", function () { start(pool()); });
  document.getElementById("basic").addEventListener("click", function () {
    start(WORDS.map(function (_, i) { return i; }).filter(function (i) { return i < 37; }));
  });
  document.getElementById("recog").addEventListener("click", function () {
    start(WORDS.map(function (_, i) { return i; }).filter(function (i) { return i >= 37; }));
  });
  document.getElementById("submit").addEventListener("click", submit);
  document.getElementById("ans").addEventListener("input", function (e) { ans = e.target.value; });
  document.getElementById("ans").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      submit();
    }
  });
  document.getElementById("replay").addEventListener("click", function () {
    if (queue.length) promptWord(queue[pos], mode);
  });
  document.getElementById("hear-en").addEventListener("click", function () {
    if (queue.length) promptWord(queue[pos], "en");
  });
  document.getElementById("end").addEventListener("click", function () {
    done = true;
    paintIdle();
  });
  document.getElementById("test-sound").addEventListener("click", function () {
    var url = "../audio/l5-tts/test.mp3";
    var diag = document.getElementById("diag");
    if (url) {
      playUrl(url, function () {
        speak("聲音測試，聽得到嗎？", "zh-TW");
        setTimeout(function () { diag.textContent = "預錄聲音無法播放，改用瀏覽器語音。" + lastStatus + (lastStatus.indexOf("：0") >= 0 ? "（若為 0，表示此環境沒有可用語音）" : ""); }, 300);
      }, function () {
        diag.textContent = "預錄中文聲音可以播放。" + voiceNote();
      });
      return;
    }
    speak("聲音測試，聽得到嗎？", "zh-TW");
    setTimeout(function () {
      diag.textContent = lastStatus + (lastStatus.indexOf("：0") >= 0 ? "（若為 0，表示此環境沒有可用語音）" : "");
    }, 300);
  });
})();
