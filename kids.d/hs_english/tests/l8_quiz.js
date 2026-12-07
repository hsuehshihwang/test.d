(function () {
  var TOTAL_SECONDS = 600;
  var SECTION_LABEL = {
    listening: "聽力",
    vocab: "單字",
    phrase: "片語",
    grammar: "文法",
    reading: "Reading Comprehension"
  };
  var state = {
    phase: "setup",
    onListening: true,
    onVocab: true,
    onPhrase: true,
    onGrammar: true,
    onReading: true,
    perQOn: false,
    perQSec: "45",
    slow: false,
    speechReady: false,
    soundMsg: "",
    questions: [],
    index: 0,
    answers: {},
    skippedListening: false,
    remaining: TOTAL_SECONDS,
    qLeft: 0,
    usedSec: 0,
    timedOut: false,
    played: false,
    plays: {},
    retryWrong: false
  };
  var endAt = 0;
  var qEndAt = 0;
  var submitted = false;
  var timerId = null;

  function hasSpeech() {
    return "speechSynthesis" in window;
  }

  function shuffle(items) {
    var arr = items.slice();
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pick(items, n) {
    return shuffle(items).slice(0, Math.min(n, items.length));
  }

  function withShuffledOptions(q) {
    var copy = {};
    Object.keys(q).forEach(function (key) { copy[key] = q[key]; });
    if (q.options) copy.options = shuffle(q.options);
    return copy;
  }

  function norm(s) {
    return String(s)
      .trim()
      .toLowerCase()
      .replace(/[’]/g, "'")
      .replace(/　/g, " ")
      .replace(/\s+/g, " ")
      .replace(/[.,!?;:]+$/g, "");
  }

  function isCorrect(q, raw) {
    if (q.kind === "mc") return raw === q.answer;
    var got = norm(raw);
    if (!got) return false;
    var answers = [q.answer].concat(q.accept || []).map(norm);
    return answers.indexOf(got) !== -1;
  }

  function fmtTime(sec) {
    var s = Math.max(0, sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + String(r);
  }

  function fmtUsed(sec) {
    var s = Math.max(0, sec);
    var m = Math.floor(s / 60);
    var r = s % 60;
    if (m <= 0) return r + " 秒";
    return m + " 分 " + r + " 秒";
  }

  function pickVoice() {
    if (!hasSpeech()) return null;
    var voices = window.speechSynthesis.getVoices();
    var i;
    for (i = 0; i < voices.length; i++) {
      if (voices[i].lang.toLowerCase().indexOf("en-us") !== -1) return voices[i];
    }
    for (i = 0; i < voices.length; i++) {
      if (voices[i].lang.toLowerCase().indexOf("en") === 0) return voices[i];
    }
    return null;
  }

  function speakEnglish(text, slow) {
    if (!hasSpeech()) return false;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    u.rate = slow ? 0.7 : 1;
    u.volume = 1;
    var voice = pickVoice();
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
    return true;
  }

  function stopSpeech() {
    if (hasSpeech()) window.speechSynthesis.cancel();
  }

  function current() {
    return state.questions[state.index] || null;
  }

  function anyReady() {
    return (state.onListening && state.speechReady) || state.onVocab || state.onPhrase || state.onGrammar || state.onReading;
  }

  function reviewList() {
    return state.questions.filter(function (q) {
      return !(state.skippedListening && q.section === "listening");
    });
  }

  function wrongList() {
    return reviewList().filter(function (q) {
      return !isCorrect(q, state.answers[q.id] || "");
    });
  }

  function stopTimer() {
    if (timerId) clearInterval(timerId);
    timerId = null;
  }

  function paintTimer() {
    var time = document.getElementById("time-left");
    time.textContent = "剩餘 " + fmtTime(state.remaining);
    time.classList.toggle("low", state.remaining <= 60);
    var qText = "第 " + (state.index + 1) + " / " + state.questions.length + " 題";
    if (state.perQOn) qText += " · 本題 " + fmtTime(state.qLeft);
    document.getElementById("time-q").textContent = qText;
    document.getElementById("time-bar").style.width = ((state.remaining / TOTAL_SECONDS) * 100) + "%";
    document.getElementById("time-bar").style.background = state.remaining <= 60 ? "#ffb4b4" : "#7eb6e0";
  }

  function paintSetup() {
    document.getElementById("on-listening").checked = state.onListening && state.speechReady;
    document.getElementById("on-listening").disabled = !state.speechReady;
    document.getElementById("listening-label").textContent = state.speechReady ? "聽力（9 題）" : "聽力（這個瀏覽器無法播放，將自動略過）";
    document.getElementById("on-vocab").checked = state.onVocab;
    document.getElementById("on-phrase").checked = state.onPhrase;
    document.getElementById("on-grammar").checked = state.onGrammar;
    document.getElementById("on-reading").checked = state.onReading;
    document.getElementById("slow").checked = state.slow;
    document.getElementById("perq").checked = state.perQOn;
    document.getElementById("perq-sec").value = state.perQSec;
    document.getElementById("perq-field").classList.toggle("hidden", !state.perQOn);
    document.getElementById("sound-msg").textContent = state.soundMsg;
    document.getElementById("start").disabled = !anyReady();
  }

  function paintQuestion() {
    var q = current();
    if (!q) return;
    var heading = SECTION_LABEL[q.section];
    if (q.group) heading += "　" + q.group;
    document.getElementById("q-heading").textContent = heading + "　第 " + (state.index + 1) + " 題，共 " + state.questions.length + " 題";
    document.getElementById("q-callout").classList.toggle("hidden", q.section !== "listening");
    document.getElementById("q-prompt").textContent = q.prompt;
    var listen = document.getElementById("q-listen");
    listen.classList.toggle("hidden", !q.speak);
    document.getElementById("slow-q").checked = state.slow;
    var used = state.plays[q.id] || 0;
    var playBtn = document.getElementById("play");
    playBtn.disabled = used >= 2;
    playBtn.textContent = used >= 2 ? "已播放 2 次" : (used === 1 ? "再聽一次" : "播放");
    document.getElementById("skip-listening").classList.toggle("hidden", q.section !== "listening");
    document.getElementById("quiz-sound-msg").textContent = state.soundMsg;
    var options = document.getElementById("options");
    var spellField = document.getElementById("spell-field");
    options.textContent = "";
    if (q.kind === "mc") {
      spellField.classList.add("hidden");
      (q.options || []).forEach(function (opt) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "opt";
        btn.setAttribute("data-opt", opt.id);
        btn.setAttribute("aria-pressed", (state.answers[q.id] || "") === opt.id ? "true" : "false");
        btn.textContent = opt.text;
        options.appendChild(btn);
      });
    } else {
      spellField.classList.remove("hidden");
      document.getElementById("spell").value = state.answers[q.id] || "";
    }
    var last = state.index >= state.questions.length - 1;
    document.getElementById("prev").disabled = state.index <= 0;
    document.getElementById("next").textContent = last ? "交卷" : "下一題";
    document.getElementById("submit-early").classList.toggle("hidden", last);
    paintTimer();
  }

  function optionText(q, id) {
    var found = (q.options || []).filter(function (opt) { return opt.id === id; })[0];
    if (found) return found.text;
    return id ? id : "（未作答）";
  }

  function paintResult() {
    var flags = document.getElementById("result-flags");
    flags.textContent = "";
    if (state.timedOut) {
      var warn = document.createElement("div");
      warn.className = "callout warn";
      var lead = document.createElement("strong");
      lead.textContent = "時間到";
      warn.appendChild(lead);
      warn.appendChild(document.createTextNode("已自動交卷。"));
      flags.appendChild(warn);
    }
    if (state.skippedListening) {
      var skip = document.createElement("p");
      skip.textContent = "本次已略過聽力，計分不包含聽力題。";
      flags.appendChild(skip);
    }
    if (state.retryWrong) {
      var retryNote = document.createElement("p");
      retryNote.textContent = "這是錯題重考的成績。";
      flags.appendChild(retryNote);
    }
    var reviewed = reviewList();
    var wrong = wrongList();
    var correctCount = reviewed.length - wrong.length;
    var score = "總分：" + correctCount + " / " + reviewed.length;
    if (reviewed.length > 0) score += "（" + Math.round((correctCount / reviewed.length) * 100) + "%）";
    score += "。作答時間 " + fmtUsed(state.usedSec) + "，剩餘 " + fmtTime(state.remaining) + "。";
    document.getElementById("result-score").textContent = score;
    var body = document.getElementById("result-body");
    body.textContent = "";
    var rows = 0;
    Object.keys(SECTION_LABEL).forEach(function (sec) {
      var qs = reviewed.filter(function (q) { return q.section === sec; });
      if (!qs.length) return;
      rows += 1;
      var ok = qs.filter(function (q) { return isCorrect(q, state.answers[q.id] || ""); }).length;
      var tr = document.createElement("tr");
      [SECTION_LABEL[sec], String(ok), String(qs.length)].forEach(function (cell) {
        var td = document.createElement("td");
        td.textContent = cell;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    document.getElementById("result-table").classList.toggle("hidden", rows === 0);
    document.getElementById("result-empty").classList.toggle("hidden", rows !== 0);
    document.getElementById("retry").disabled = wrong.length === 0;
    var review = document.getElementById("review");
    review.textContent = "";
    if (!wrong.length) {
      var all = document.createElement("p");
      all.textContent = "全部答對了，太棒了！";
      review.appendChild(all);
      return;
    }
    wrong.forEach(function (q, i) {
      var given = (state.answers[q.id] || "").trim();
      var givenLabel = q.kind === "mc" ? optionText(q, given) : (given ? given : "（未作答）");
      var correctLabel = q.kind === "mc"
        ? optionText(q, q.answer)
        : q.answer + (q.accept && q.accept.length ? "（也可以算：" + q.accept.join("、") + "）" : "");
      var block = document.createElement("div");
      block.className = "qblock";
      function line(text) {
        var p = document.createElement("p");
        p.textContent = text;
        block.appendChild(p);
      }
      line(SECTION_LABEL[q.section] + " · " + q.prompt);
      if (q.speak) line((q.group ? "英文解釋：" : "朗讀內容：") + q.speak);
      line("你的答案：" + givenLabel);
      line("正確答案：" + correctLabel);
      line(q.explain);
      if (i > 0) block.style.borderTop = "1px solid #e4dccf";
      review.appendChild(block);
    });
  }

  function paint() {
    document.getElementById("setup").classList.toggle("hidden", state.phase !== "setup");
    document.getElementById("quiz").classList.toggle("hidden", state.phase !== "quiz");
    document.getElementById("result").classList.toggle("hidden", state.phase !== "result");
    document.getElementById("timerbar").classList.toggle("hidden", state.phase !== "quiz");
    if (state.phase === "setup") paintSetup();
    if (state.phase === "quiz") paintQuestion();
    if (state.phase === "result") paintResult();
  }

  function captureSpell() {
    var q = current();
    var wrap = document.getElementById("spell-field");
    if (!q || q.kind !== "spell" || !wrap || wrap.classList.contains("hidden")) return;
    state.answers[q.id] = document.getElementById("spell").value;
  }

  function finish(auto) {
    if (submitted) return;
    captureSpell();
    submitted = true;
    stopSpeech();
    stopTimer();
    var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    state.remaining = left;
    state.usedSec = Math.min(TOTAL_SECONDS, TOTAL_SECONDS - left);
    state.timedOut = !!auto;
    state.phase = "result";
    paint();
  }

  function tick() {
    var left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    state.remaining = left;
    if (state.perQOn) {
      var ql = Math.max(0, Math.ceil((qEndAt - Date.now()) / 1000));
      state.qLeft = ql;
      if (ql <= 0) {
        if (state.index < state.questions.length - 1) {
          state.index += 1;
          state.played = false;
          var limit = Number(state.perQSec) || 45;
          var overall = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
          qEndAt = Date.now() + Math.min(limit, Math.max(1, overall)) * 1000;
          state.qLeft = Math.min(limit, Math.max(1, overall));
          stopSpeech();
          paintQuestion();
        } else {
          finish(true);
        }
      }
    }
    if (left <= 0) finish(true);
    else if (state.phase === "quiz") paintTimer();
  }

  function startTimer() {
    stopTimer();
    timerId = setInterval(tick, 250);
  }

  function armQuestionTimer() {
    if (!state.perQOn) return;
    var limit = Number(state.perQSec) || 45;
    var overall = Math.max(1, Math.ceil((endAt - Date.now()) / 1000));
    var use = Math.min(limit, overall);
    qEndAt = Date.now() + use * 1000;
    state.qLeft = use;
  }

  function buildFull(includeListening) {
    var list = [];
    function add(items) {
      items.forEach(function (q) { list.push(withShuffledOptions(q)); });
    }
    if (includeListening) {
      add(pick(LISTENING_WORDS, 3));
      add(pick(LISTENING_SENTS, 3));
      add(pick(LISTENING_A1, 3));
    }
    if (state.onVocab) add(pick(VOCAB, 6));
    if (state.onPhrase) add(pick(PHRASES, 4));
    if (state.onGrammar) add(pick(GRAMMAR, 4));
    if (state.onReading) add(pick(READING, 4));
    return list;
  }

  function startWith(list, wrongOnly) {
    stopSpeech();
    submitted = false;
    state.questions = list;
    state.index = 0;
    state.answers = {};
    state.played = false;
    state.plays = {};
    state.retryWrong = wrongOnly;
    state.timedOut = false;
    state.usedSec = 0;
    state.remaining = TOTAL_SECONDS;
    state.soundMsg = "";
    endAt = Date.now() + TOTAL_SECONDS * 1000;
    var limit = Number(state.perQSec) || 45;
    qEndAt = Date.now() + (state.perQOn ? limit : TOTAL_SECONDS) * 1000;
    state.qLeft = state.perQOn ? limit : 0;
    state.phase = "quiz";
    paint();
    startTimer();
    window.scrollTo(0, 0);
  }

  function startQuiz() {
    if (state.onListening && !state.speechReady) state.skippedListening = true;
    var includeListening = state.onListening && state.speechReady && !state.skippedListening;
    var list = buildFull(includeListening);
    if (!list.length) return;
    startWith(list, false);
  }

  function restart() {
    state.skippedListening = false;
    var includeListening = state.onListening && state.speechReady;
    var list = buildFull(includeListening);
    if (!list.length) {
      state.phase = "setup";
      stopTimer();
      paint();
      return;
    }
    startWith(list, false);
  }

  function skipListeningNow() {
    captureSpell();
    stopSpeech();
    state.skippedListening = true;
    var questions = state.questions;
    var index = state.index;
    var kept = questions.filter(function (q) { return q.section !== "listening"; });
    var q = questions[index];
    if (!kept.length) {
      state.questions = [];
      finish(false);
      return;
    }
    var nextIndex = 0;
    if (q && q.section !== "listening") {
      var found = -1;
      kept.forEach(function (item, i) { if (item.id === q.id) found = i; });
      nextIndex = found >= 0 ? found : 0;
    } else {
      var after = null;
      for (var i = index + 1; i < questions.length; i++) {
        if (questions[i].section !== "listening") { after = questions[i]; break; }
      }
      if (after) {
        var foundAfter = -1;
        kept.forEach(function (item, n) { if (item.id === after.id) foundAfter = n; });
        nextIndex = foundAfter >= 0 ? foundAfter : 0;
      }
    }
    state.questions = kept;
    state.index = nextIndex;
    state.played = false;
    paintQuestion();
  }

  function goNext() {
    captureSpell();
    stopSpeech();
    if (state.index >= state.questions.length - 1) {
      finish(false);
      return;
    }
    state.index += 1;
    state.played = false;
    state.soundMsg = "";
    armQuestionTimer();
    paintQuestion();
  }

  function goPrev() {
    if (state.index <= 0) return;
    captureSpell();
    stopSpeech();
    state.index -= 1;
    state.played = false;
    state.soundMsg = "";
    armQuestionTimer();
    paintQuestion();
  }

  function setSlow(value) {
    state.slow = value;
    document.getElementById("slow").checked = value;
    document.getElementById("slow-q").checked = value;
  }

  if (hasSpeech()) {
    state.speechReady = true;
    window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", function () {
      window.speechSynthesis.getVoices();
    });
  }
  window.addEventListener("pagehide", stopSpeech);

  document.getElementById("test-sound").addEventListener("click", function () {
    var ok = speakEnglish("This is a sound test. Welcome to the convenience store.", state.slow);
    state.soundMsg = ok
      ? "若聽不到聲音，請改用 Chrome 開啟，並確認設備沒有靜音。"
      : "這個瀏覽器無法播放語音。可以略過聽力，其他題目的 10 分鐘計時不受影響。";
    paintSetup();
  });
  document.getElementById("slow").addEventListener("change", function (e) { setSlow(e.target.checked); });
  document.getElementById("slow-q").addEventListener("change", function (e) { setSlow(e.target.checked); });
  document.getElementById("on-listening").addEventListener("change", function (e) {
    state.onListening = e.target.checked;
    if (e.target.checked) state.skippedListening = false;
    paintSetup();
  });
  document.getElementById("on-vocab").addEventListener("change", function (e) { state.onVocab = e.target.checked; paintSetup(); });
  document.getElementById("on-phrase").addEventListener("change", function (e) { state.onPhrase = e.target.checked; paintSetup(); });
  document.getElementById("on-grammar").addEventListener("change", function (e) { state.onGrammar = e.target.checked; paintSetup(); });
  document.getElementById("on-reading").addEventListener("change", function (e) { state.onReading = e.target.checked; paintSetup(); });
  document.getElementById("perq").addEventListener("change", function (e) {
    state.perQOn = e.target.checked;
    paintSetup();
  });
  document.getElementById("perq-sec").addEventListener("change", function (e) { state.perQSec = e.target.value; });
  document.getElementById("start").addEventListener("click", startQuiz);
  document.getElementById("play").addEventListener("click", function () {
    var q = current();
    if (!q || !q.speak) return;
    if ((state.plays[q.id] || 0) >= 2) return;
    var ok = speakEnglish(q.speak, state.slow);
    if (!ok) {
      state.soundMsg = "無法播放語音。可以略過聽力，計時仍會繼續。";
      paintQuestion();
      return;
    }
    state.plays[q.id] = (state.plays[q.id] || 0) + 1;
    state.played = true;
    state.soundMsg = "";
    paintQuestion();
  });
  document.getElementById("skip-listening").addEventListener("click", skipListeningNow);
  document.getElementById("options").addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-opt]");
    var q = current();
    if (!btn || !q) return;
    state.answers[q.id] = btn.getAttribute("data-opt");
    paintQuestion();
  });
  document.getElementById("spell").addEventListener("input", function (e) {
    var q = current();
    if (!q) return;
    state.answers[q.id] = e.target.value;
  });
  document.getElementById("spell").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      goNext();
    }
  });
  document.getElementById("prev").addEventListener("click", goPrev);
  document.getElementById("next").addEventListener("click", goNext);
  document.getElementById("submit-early").addEventListener("click", function () { finish(false); });
  document.getElementById("again").addEventListener("click", restart);
  document.getElementById("retry").addEventListener("click", function () {
    var wrong = wrongList();
    if (!wrong.length) return;
    startWith(wrong.map(withShuffledOptions), true);
  });
  document.getElementById("back-setup").addEventListener("click", function () {
    stopSpeech();
    stopTimer();
    state.phase = "setup";
    paint();
  });
  paint();
})();
