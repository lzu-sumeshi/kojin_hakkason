// DOM要素の取得
const qrScanScreen = document.getElementById('qr-scan-screen');
const stationRegisterScreen = document.getElementById('station-register-screen');
const usageDisplayScreen = document.getElementById('usage-display-screen');
const nextToRegisterBtn = document.getElementById('next-to-register');
const stationForm = document.getElementById('station-form');
const elapsedTimeEl = document.getElementById('elapsed-time');
const currentFareEl = document.getElementById('current-fare');

// 料金設定
const FARE_RATE_PER_30_MIN = 150; // 30分あたりの料金 (円)
const FARE_INTERVAL_MS = 30 * 60 * 1000; // 30分をミリ秒に変換

let startTime = null;
let timerInterval = null;

// --- 画面遷移関数 ---

/**
 * 指定した画面に切り替えます。
 * @param {HTMLElement} activeScreen 表示する画面要素
 */
function switchScreen(activeScreen) {
    // 全ての画面からactiveクラスを削除
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    // 指定された画面にactiveクラスを追加して表示
    activeScreen.classList.add('active');
}

// --- イベントリスナー ---

// 1. QRコード画面 -> 降車駅登録画面への遷移
nextToRegisterBtn.addEventListener('click', () => {
    switchScreen(stationRegisterScreen);
});

// 2. 降車駅登録画面 -> 利用状況表示画面への遷移とカウント開始
stationForm.addEventListener('submit', (event) => {
    event.preventDefault(); // フォームのデフォルトの送信を防ぐ

    // 降車駅名の登録（ここでは特に保存はしないが、登録が完了したとみなす）
    const stationName = document.getElementById('station-name').value;
    console.log(`降車駅が登録されました: ${stationName}`);

    // 画面遷移
    switchScreen(usageDisplayScreen);

    // 時間計測開始
    startUsageTimer();
});


// --- タイマー・料金計算ロジック ---

/**
 * 利用時間のカウントアップを開始し、料金を更新します。
 */
function startUsageTimer() {
    if (timerInterval) {
        clearInterval(timerInterval); // 既存のタイマーがあればクリア
    }

    startTime = Date.now(); // 現在時刻を利用開始時間として記録
    
    // 1秒ごとに更新処理を実行
    timerInterval = setInterval(updateUsageDisplay, 1000); 
    
    // 初回の表示を即座に更新
    updateUsageDisplay();
}

/**
 * 経過時間の表示を更新します。
 */
function updateUsageDisplay() {
    if (!startTime) return;

    // 経過時間をミリ秒で計算
    const elapsedTimeMs = Date.now() - startTime;

    // 経過時間を時:分:秒の形式に変換
    const totalSeconds = Math.floor(elapsedTimeMs / 1000);
    const seconds = totalSeconds % 60;
    const totalMinutes = Math.floor(totalSeconds / 60);
    const minutes = totalMinutes % 60;
    const hours = Math.floor(totalMinutes / 60);

    // ゼロ埋めしてHH:MM:SS形式に整形
    const formattedTime = 
        `${String(hours).padStart(2, '0')}:` +
        `${String(minutes).padStart(2, '0')}:` +
        `${String(seconds).padStart(2, '0')}`;

    elapsedTimeEl.textContent = formattedTime;

    // 料金を計算
    calculateFare(elapsedTimeMs);
}

/**
 * 経過時間に基づいて料金を計算し、表示を更新します。
 * @param {number} elapsedTimeMs 経過時間 (ミリ秒)
 */
function calculateFare(elapsedTimeMs) {
    // 経過時間が30分の単位でいくつあるかを計算 (例: 1時間35分なら 4回 * 30分 = 4単位)
    // Math.ceil() で切り上げることで、30分を超えたら次の30分単位の料金が発生する
    const fareUnits = Math.ceil(elapsedTimeMs / FARE_INTERVAL_MS);

    // 料金 = 単位数 × 30分あたりの料金
    const currentFare = fareUnits * FARE_RATE_PER_30_MIN;

    currentFareEl.textContent = `${currentFare.toLocaleString()}円`;
}