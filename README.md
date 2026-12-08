# test.d

靜態學習頁。有兩份練習站，畫面都是繁體中文，影片、考題和答案裡的英文是給孩子用的。

- [kids.d/a1_movers/](kids.d/a1_movers/)：台灣五年級，劍橋 **A1 Movers**（考試日 2026-12-20）。
- [kids.d/hs_english/](kids.d/hs_english/)：泰山高中高一英文，第 4、5、8、9 課。

## 裡面有什麼

- 聽力課 18 堂（6 個單元 × 3 課）。Unit 1、Unit 2 共 6 堂可以播放，其餘標示製作中。
- 聽力示範課。
- 圖畫書單字：第 1 章 A favourite toy shop 可以看，第 2–8 章製作中。
- 第 1 章全英文「解釋單字」問答（23 題，有英文字幕）。
- 兩份網頁測驗：10 分鐘 22 題迷你模擬考、第 1 章 22 題聽力＋寫作單字測驗。
- 口說模擬考 PDF（第 1–5 頁給孩子，第 6–10 頁是家長用的主考講稿）。
- [abplayer/](abplayer/)：可安裝的 AB 複讀播放器（Movers AB Player）。和第 1 章玩具店音檔、中英字幕在一起。它和 eng.d 的播放器分開安裝，`localStorage` 前綴是 `moversab:`。

每部影片播完會用這台瀏覽器的 `localStorage` 記下觀看次數，也可以勾「已看完」。答案預設收起來，按「顯示答案」才看得到。

模擬考聽力會播放 `audio/mock_listening_part1.mp3` … `part5.mp3`。每一段最多 2 次。MP3 播不了時，改用 `speechSynthesis`、語言 `en-GB`。單字測驗的聽力只有瀏覽器朗讀。

這些是自編的 Movers 風格練習，不是劍橋官方試題。

## 高中英文

開啟 [kids.d/hs_english/](kids.d/hs_english/)。

- 第 4 課 Sniffing Out More Than Just Bones：六支影片（概覽＋單字、片語、課文上下、文法、全英文複習），每支有字幕，並附 YouTube 連結。播放清單：https://www.youtube.com/playlist?list=PLR9y0IjFrr2Y
- 第 5 課 The Life of a Plastic Bag：單字聽寫（基本測試 #1–37、認識字彙 #38–53）和可展開的故事心智圖。聽寫先播 `audio/l5-tts/` 的 MP3，播不了才用 `speechSynthesis`。
- 第 8 課 Convenience Stores：10 分鐘限時測驗（27 題，含 9 題聽力，其中 3 題是 A1 英英解釋）、A1 英英解釋單字問答（含純音檔）和文法影片。聽力用 `speechSynthesis`、語言 `en-US`，每題最多 2 次。時間到會自動交卷。
- 第 9 課 Fighting for or against Graffiti：兩支預習影片。

每部影片播完會用這台瀏覽器的 `localStorage`（鍵 `hsenglish.watch.v1`）記下觀看次數，也可以勾「已看完」。

## 檔案

```
index.html
.nojekyll
abplayer/
  index.html
  sw.js
  manifest.webmanifest
  icons/
  media/           manifest.json、build_manifest.py、a1-movers/
.github/workflows/abplayer-media.yml
kids.d/a1_movers/
  index.html
  assets/          樣式與觀看紀錄
  videos/          課程、示範、單字、英文字幕 .vtt
  audio/           模擬考聽力 part 1–5
  pdf/             口說模擬考
  tests/           mock_test.html、ch1_vocab_quiz.html
  scripts/         逐字稿與問答清單
kids.d/hs_english/
  index.html
  assets/          樣式與觀看紀錄
  videos/          第 4、8、9 課影片與 .vtt
  audio/           第 8 課純音檔、第 5 課預錄 MP3
  tests/           第 5 課聽寫與心智圖、第 8 課限時測驗
  scripts/         影片清單與逐字稿
  sources/         測驗與心智圖的原始稿
```

連結都是相對路徑，不需要建置。

## GitHub Pages

在倉庫 Settings → Pages，Source 選部署分支（這個倉庫的預設分支是 `master`）的根目錄 `/`。根目錄有空白的 `.nojekyll`，Pages 不會用 Jekyll 處理檔案。

啟用後的網址：

- https://hsuehshihwang.github.io/test.d/kids.d/a1_movers/
- https://hsuehshihwang.github.io/test.d/kids.d/hs_english/
- https://hsuehshihwang.github.io/test.d/abplayer/

Pages 目前是從 `master` 分支的根目錄發布，不是用 GitHub Actions 部署。`.github/workflows/abplayer-media.yml` 只在媒體檔變更時重寫 `abplayer/media/manifest.json` 並請 Pages 再建一次，不會改掉這個發布方式，`kids.d/` 和 `.nojekyll` 仍會一起上去。

若 Pages 還沒打開，上面的網址還不會通。影片檔較大，手機請用 Wi‑Fi。
