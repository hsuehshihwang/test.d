# test.d

靜態學習頁。目前有一份給台灣五年級、準備劍橋 **A1 Movers**（考試日 2026-12-20）的練習站。

開啟 [kids.d/a1_movers/](kids.d/a1_movers/)。畫面是繁體中文，影片、考題和答案裡的英文是給孩子用的。

## 裡面有什麼

- 聽力課 18 堂（6 個單元 × 3 課）。Unit 1、Unit 2 共 6 堂可以播放，其餘標示製作中。
- 聽力示範課。
- 圖畫書單字：第 1 章 A favourite toy shop 可以看，第 2–8 章製作中。
- 第 1 章全英文「解釋單字」問答（23 題，有英文字幕）。
- 兩份網頁測驗：10 分鐘 22 題迷你模擬考、第 1 章 22 題聽力＋寫作單字測驗。
- 口說模擬考 PDF（第 1–5 頁給孩子，第 6–10 頁是家長用的主考講稿）。

每部影片播完會用這台瀏覽器的 `localStorage` 記下觀看次數，也可以勾「已看完」。答案預設收起來，按「顯示答案」才看得到。

模擬考聽力會播放 `audio/mock_listening_part1.mp3` … `part5.mp3`。每一段最多 2 次。MP3 播不了時，改用 `speechSynthesis`、語言 `en-GB`。單字測驗的聽力只有瀏覽器朗讀。

這些是自編的 Movers 風格練習，不是劍橋官方試題。

## 檔案

```
index.html
.nojekyll
kids.d/a1_movers/
  index.html
  assets/          樣式與觀看紀錄
  videos/          課程、示範、單字、英文字幕 .vtt
  audio/           模擬考聽力 part 1–5
  pdf/             口說模擬考
  tests/           mock_test.html、ch1_vocab_quiz.html
  scripts/         逐字稿與問答清單
```

連結都是相對路徑，不需要建置。

## GitHub Pages

在倉庫 Settings → Pages，Source 選部署分支（這個倉庫的預設分支是 `master`）的根目錄 `/`。根目錄有空白的 `.nojekyll`，Pages 不會用 Jekyll 處理檔案。

啟用後的網址：

https://hsuehshihwang.github.io/test.d/kids.d/a1_movers/

若 Pages 還沒打開，上面的網址還不會通。影片檔較大，手機請用 Wi‑Fi。
