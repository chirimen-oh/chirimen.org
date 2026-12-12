// 単相フォトインタラプタ + 単一MOSFETによる片方向回転制御（誤差自動補正つき）
// 理想の累計パルス(10, 20, 30...)を追いかけつつ、惰性量も自動で微調整して半周ずつ回します

import { requestGPIOAccess } from "node-web-gpio";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// --- ハードウェア設定 ---
const MOTOR_PORT = 26;        // MOSFETのGateに接続するGPIOピン番号
const SENSOR_PORT = 5;        // フォトインタラプタ
const PULSES_PER_REV = 20;    // 出力軸1回転あたりのスリット数
const DEBOUNCE_MS = 1;        // チャタリング除去時間(ms)

// --- 惰性（オーバーシュート）補正設定 ---
const INITIAL_COAST_OFFSET = 7; // 惰性補正の初期値（パルス数）
const COAST_WAIT_MS = 200;      // 電源OFF後、完全に止まるまで待つ時間(ms)
const COAST_LEARNING_RATE = 0.3; // 惰性量の自動補正の追従度 (0: 固定, 0.2〜0.4: 緩やかに学習)

let motorPort;
let sensorPort;

// --- 状態変数 ---
let currentPulse = 0;         // 実測の累計パルス数
let idealPulse = 0;           // 理想の累計目標パルス数 (10, 20, 30...)
let coastOffset = INITIAL_COAST_OFFSET; // 現在の惰性補正値（小数で保持）
let isCounting = false;       // カウント有効フラグ
let onTargetReached = null;   // 目標到達時に呼び出すコールバック
let stopTriggerPulse = 0;     // モーターをOFFにするパルス位置

async function init() {
  const gpioAccess = await requestGPIOAccess();

  // モーター出力ポート初期化
  motorPort = gpioAccess.ports.get(MOTOR_PORT);
  await motorPort.export("out");
  await motorPort.write(0);

  // フォトインタラプタ入力ポート初期化（bothで受けてコード側でfallingのみ拾う）
  sensorPort = gpioAccess.ports.get(SENSOR_PORT);
  await sensorPort.export("in", { debounce: DEBOUNCE_MS });

  // パルス検知時の割り込み処理
  sensorPort.onchange = (ev) => {
    // console.log("onchange", ev.value); // ※高速回転時はログ出力が遅延原因になるため通常はOFF
    if (ev.value !== 0) return; // 立ち下がり(0)のみカウント
    if (!isCounting) return;    // 完全停止中の微振動ノイズは無視

    currentPulse++;

    // 電源OFFのタイミングに到達したら待機を解除
    if (onTargetReached && currentPulse >= stopTriggerPulse) {
      const resolve = onTargetReached;
      onTargetReached = null;
      resolve();
    }
  };
}

// --- MOSFET基本操作 ---
async function motorOn() {
  isCounting = true;
  await motorPort.write(1);
}

async function motorOff() {
  await motorPort.write(0);
  await sleep(COAST_WAIT_MS); // 惰性停止を待つ（この間もカウント継続）
  isCounting = false;
}

// --- 指定したパルス数ぶん「理想目標」を進めて回転させる ---
async function stepPulses(pulses) {
  if (pulses <= 0) return;

  // 現在の実測値ではなく「理想の累計値」に加算することで、前回のズレを今回で吸収する
  idealPulse += pulses;

  // 万が一、前回大きく行き過ぎてすでに次の目標に達していた場合は動かさない
  if (currentPulse >= idealPulse) {
    console.log(`スキップ: すでに目標(${idealPulse})以上 (現在: ${currentPulse})`);
    return;
  }

  const startPulse = currentPulse;

  // 惰性分を差し引いた「電源を切るパルス位置」を計算（最低1パルスは回す）
  stopTriggerPulse = Math.max(startPulse + 1, Math.round(idealPulse - coastOffset));

  console.log(
    `回転開始: 理想目標=${idealPulse} (現在=${startPulse}, OFF予定=${stopTriggerPulse}, 惰性予測=${coastOffset.toFixed(1)})`
  );

  const reached = new Promise((resolve) => {
    onTargetReached = resolve;
  });

  await motorOn();
  await reached;

  const offPulse = currentPulse; // 電源を切った瞬間のパルス位置を記録
  await motorOff();

  // --- 結果の計測と惰性量の自動補正 ---
  const actualMoved = currentPulse - startPulse;
  const actualCoast = currentPulse - offPulse; // 電源OFF後に惰性で滑った実測パルス数
  const error = currentPulse - idealPulse;     // 理想位置とのズレ (+:行き過ぎ / -:手前)

  // 実測の惰性量に合わせて coastOffset を緩やかに更新（ハンチング防止のため移動平均）
  coastOffset = coastOffset * (1 - COAST_LEARNING_RATE) + actualCoast * COAST_LEARNING_RATE;

  console.log(
    `停止完了: 今回+${actualMoved} (実測惰性=${actualCoast}) | 累計=${currentPulse} / 理想=${idealPulse} (ズレ=${error >= 0 ? "+" : ""}${error})`
  );
}

// --- 指定した回転数（例: 0.5回転）ずつ進めるラッパー ---
async function stepRevolutions(revs) {
  const pulses = Math.round(revs * PULSES_PER_REV);
  await stepPulses(pulses);
}

// --- メイン処理 ---
await init();

while (true) {
  await stepRevolutions(0.5); // 半回転（10パルス）ずつ定位置へ進める
  await sleep(2000);
}