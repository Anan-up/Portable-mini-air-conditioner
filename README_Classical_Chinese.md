[English](README.md) · [简体中文](README_Simplified_Chinese.md) · [繁體中文](README_Classical_Chinese.md)

# 便攜小空調記

冷暖隨心，電費為零。贈友一臺掌中空調，風聲亦隨之而至。

<p align="center">
  <img src="all-files/Air-conditioner.png" width="420" alt="便攜小空調開啟製冷，設定為 22°C，中檔風速">
</p>

取根目錄之 [index.html](index.html)，以瀏覽器啟之，離線亦可玩。圖形、數字字型及三段聲響皆內嵌其中，無須另裝套件或架設伺服器。

## 遙控器

| 按鍵 | 功用 | 快捷鍵 |
| --- | --- | --- |
| 紅色電源鍵 | 開關機，導風板隨之開合 | P |
| 製冷、製熱 | 更易冷暖，顯示與風色隨之而變 | — |
| ＋、－ | 每次調整 1°C，範圍為 16–31°C | ↑、↓ |
| 風速 | 低、中、高三檔循環，風聲與送風快慢相應 | — |
| 音效 | 一鍵開關諸聲，待機時亦可靜音 | M |

每啟網頁，機皆待命。以 Tab 鍵移焦點，空白鍵或 Enter 鍵操作。頁面明暗與「減少動態效果」皆隨系統設定。

## 設定與聲響

- 十一月至次年二月，預設製熱 28°C，餘月則製冷 22°C。每次調整後，瀏覽器記其模式、溫度、風速與靜音設定三十日。若禁用本機儲存，當次仍可操作。
- 開機時依原速完整播放約 9.2 秒的[室外機啟動原音](all-files/power.mp3)，第 7.5 秒起漸入運轉風聲。其間調溫、換模式或切換風速皆不打斷啟動聲。
- 初次有聲操作時始載入音檔。風聲首尾交疊淡化，換檔則漸變，關機則漸息。運轉風聲改編自專案原有錄音，原檔標記為 InspectorJ《28.9.17》。

## 專案檔案

根目錄之 `index.html` 與 [all-files/index-single.html](all-files/index-single.html) 同為離線版，內容相同。根目錄亦可用作靜態網站入口。

分檔版自 [all-files/index.html](all-files/index.html) 啟動。若更動同目錄下的 HTML、CSS、JS 或素材，可執行 `node all-files/build.mjs` 同步兩份離線版。發布包已備妥，直接使用即可。

## 授權

[MIT](LICENSE)
