# FUBURG v0.1.8 Mobile PWA r4

內部工程測試版，源自 FUBURG v0.1.8 Source。保留 Windows 原版，不覆蓋。

## 部署
- 本資料夾內全部檔案直接放在獨立網站根目錄或 GitHub Pages repository 根目錄（index.html、manifest.webmanifest、sw.js 必須同層）。需 HTTPS。不要上傳原始 Windows EXE、實際照護資料、備份或未核准音檔。GitHub Pages 公開站會公開網頁原始碼及題庫；先確認公司允許公開，否則使用公司核准且具 HTTPS 的內部主機。
- GitHub Pages：Settings → Pages → Deploy from a branch → main → /(root) → Save。開啟 Pages 顯示的正式網址，不用自行猜測網址。
- Android Chrome：選單 → 安裝應用程式／加到主畫面。iPhone Safari：分享 → 加入主畫面 → 開啟為網頁 App（如有）。先連網一次並確認離線快取已準備好。
- Android 的 BLE 需實機驗證。iPhone Safari PWA 不支援 Web Bluetooth，不可監測 Kit。需要原生 BLE APP 才能實現 iPhone 直接連線。
- 監測時保持 APP 前景及螢幕開啟，人工照護不可省略。此版不保證背景或鎖屏監測。

## 資料及語音
- 原有 IndexedDB 與匿名 JSON 匯出／匯入機制保留。網站與 Windows localhost 是不同 origin，資料不自動遷移或同步；先備份，再在空白資料庫匯入。網站儲存可能被清除，請定期備份。不要輸入姓名及敏感個資。
- 本次未提供 390 段實際 Windows 音檔；靜態網站不含 Windows 本機合成服務。可用手機支援的本機語音及原有泰文音檔包匯入／錄音功能。三語離線固定音檔移植、授權與試聽待驗證。

## QA
- 原版 Node 核心、人物／綁定、傳輸、語音、FAQ、雙 Kit 模擬及泰文音檔邏輯測試通過；核心與傳輸等 12 個檔案逐位元保持原版。
- 手機版全部 JS 語法檢查、HTML ID、manifest、離線快取引用檢查通過。
- Chromium localhost 載入遭環境政策阻擋 (ERR_BLOCKED_BY_ADMINISTRATOR)，未能完成瀏覽器 UI、Service Worker 實際安裝／離線重開測試。尚未部署、未測手機實體 BLE、音訊、Reset 或背景監測。不得視為正式照護驗收。

## r2｜Kit 更換與辨識
- 正常解綁條件不變。故障／未歸零時，須人工檢查照護並處理原警報、取下及隔離舊 Kit，主動斷線後才能確認更換；保留原歷史及例外事件，不送 Reset，不登記換片。
- 辨識 Kit 序號僅限未綁定對象且所有 Kit 已停止監測。讀取真實 ID 後關閉連線，不自動綁定。正常綁定仍須輸入實體標籤並核對。
- 更新須關閉全部舊版視窗再重開，不清除網站資料。仍需 Bluefy 與 Android 實機驗證。

## r3｜直接修改床號
- 選擇照護卡片後，在卡片上方的「修改既有床號」輸入新床號並儲存。不使用瀏覽器 prompt，不需重建照護對象或解除綁定。保留原資料；拒絕重複床號及切換對象後的錯誤提交。
- r2 的換 Kit 與序號辨識保留；Bluefy 選擇視窗仍無法在連線前直接顯示標籤序號。
- 尚未經 iPhone / Android 實機驗收；更新前停止監測並匯出備份，不清除網站資料。

## r4｜照護對象及 Kit 管理
- 管理面板可修改匿名照護代碼（須先解綁）、封存與恢復人員；僅無研究紀錄且無綁定、無待處理警報的測試對象可永久刪除。恢復時核對床號是否重複。
- Kit 辨識允許在無照護對象時操作，需停止其他監測。以 0x86 讀取完整 ID 後保存本機辨識；不 Reset、不綁定。可選用序號、嘗試本次頁面已辨識的設備或瀏覽器 getDevices 快速連線（重新開啟頁面後如不支援則使用原搜尋）、移除未綁定設備的記憶。每次正式連線仍驗證硬體 ID。無法修改 Bluefy 原生選擇視窗；首次辨識建議僅啟用目標 Kit。
- 保留 IndexedDB 名稱及 schema 2；舊資料首次補入已驗證的歷史 Kit ID，不刪除資料。JSON 備份不附瀏覽器專屬 ID，匯入需重新辨識。
- r4 有手動檢查更新，啟用新快取前需停止所有監測並確保單一頁面。r3 更新至 r4 時先關閉所有舊版視窗再重開，不清除網站資料。
- iPhone/Bluefy 及 Android 實體 BLE、語音、鎖屏仍須另行驗證；工程測試用途不變。

### r4 驗證紀錄
- `node tests/management.test.js`：人員生命週期、研究資料保護、舊資料遷移、設備識別映射。
- `node tests/engine.test.cjs`：使用模擬 BLE/GATT 與 IndexedDB 執行實際 web-engine/transport；辨識、錯誤序號拒絕、同時段快速連線、解綁、封存／恢復及刪除均通過。
- 本機 Chromium 執行檔缺失，無法完成自動化瀏覽器 UI 驗證；iPhone Bluefy 實機測試仍待完成。
