# DV_CHECKLIST_10_5_8

日期：2026-12-29｜headless Chromium（非真機）｜桌面1280×800、手機402×874，每場景每檔位2秒，FIELD加怪至80。

|端|場景|高效能FPS/draw avg/P95|高畫質|關底圖緩存|fpsCap30 draw幀數|
|---|---|---|---|---|---|
|desktop|TOWN(0怪)|60.5/2.661ms/4ms|3.5/3.15ms/6.8ms|25.8/6.481ms/7.2ms|60/2s|
|desktop|FIELD(80怪)|49.3/6.517ms/11.7ms|3.5/6.712ms/7.2ms|18.1/12.862ms/29.4ms|61/2s|
|desktop|LABYRINTH(24怪)|47.9/4.013ms/5.5ms|36.6/4.73ms/6.1ms|18.4/11.965ms/16.2ms|60/2s|
|mobile|TOWN(0怪)|60.4/2.04ms/2.7ms|9/2.242ms/2.9ms|59.8/3.88ms/5.2ms|60/2s|
|mobile|FIELD(80怪)|58.9/5.73ms/9.5ms|7.8/7.506ms/18ms|36.4/8.555ms/13.2ms|61/2s|
|mobile|LABYRINTH(24怪)|60.3/2.845ms/3.7ms|60.2/2.636ms/3.5ms|42.4/6.54ms/8.7ms|60/2s|

- fpsCap30：rAF回呼仍約60/s，但draw約60幀/2s＝30fps，證明上限生效。
- 高畫質在TOWN/FIELD headless軟體渲染FPS大幅下降（shadowBlur光柵成本多在draw計時外），LABYRINTH影響較小；真機需複測。
- 面板18顆按鈕、雙端溢位0、pageerror/exception 0；切高畫質後重整偏好保留。
- 自動存檔30/60/180/OFF timer正確；手動觸發徽章顯示、pointer-events:none、完成收合、count+1。
- CRC32向量 cbf43926。合法往返/竄改拒收沿用10-5-7未改存檔碼路徑（本輪未重跑完整往返，標示未宣稱）。
- 莉茲貝特/幸/結衣bust檔與映射存在，艾基爾型保留；A/B槽CSS opacity1/brightness(1)未改。