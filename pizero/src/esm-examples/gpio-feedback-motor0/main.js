// gpio-feedback-motor Level 0: 単相フォトインタラプタ + 単一MOSFETによる最小構成の片方向回転制御
// 半周ごとにカウントを0から数え直し、固定のオーバーシュート補正値で停止します

import { requestGPIOAccess } from "node-web-gpio";
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// --- 設定 ---
const MOTOR_PORT = 26;      // MOSFETのGateに接続するGPIOピン番号
const SENSOR_PORT = 5;      // フォトインタラプタ
const PULSES_PER_REV = 20;  // 出力軸1回転あたりのスリット数
const COAST_OFFSET = 2;     // 目標の何パルス手前で電源を切るか（固定値）

let motorPort;
let sensorPort;
let pulseCount = 0;         // 今回の回転で数えたパルス数
let stopTrigger = 0;        // モーターをOFFにするパルス数
let onTargetReached = null; // 目標到達時に呼び出すコールバック

async function init() {
  const gpioAccess = await requestGPIOAccess();

  motorPort = gpioAccess.ports.get(MOTOR_PORT);
  await motorPort.export("out");
  await motorPort.write(0);

  sensorPort = gpioAccess.ports.get(SENSOR_PORT);
  await sensorPort.export("in");

  sensorPort.onchange = (ev) => {
    if (ev.value !== 0) return; // 立ち下がり(0)のみカウント
    pulseCount++;

    if (onTargetReached && pulseCount >= stopTrigger) {
      const resolve = onTargetReached;
      onTargetReached = null;
      resolve();
    }
  };
}

// --- 指定したパルス数だけ回転させる ---
async function rotatePulses(targetPulses) {
  pulseCount = 0;
  stopTrigger = Math.max(1, targetPulses - COAST_OFFSET);

  const reached = new Promise((resolve) => {
    onTargetReached = resolve;
  });

  await motorPort.write(1); // モーターON
  await reached;            // 予定パルスまで待機
  await motorPort.write(0); // モーターOFF
}

// --- メイン処理 ---
await init();

const halfTurnPulses = Math.round(PULSES_PER_REV * 0.5); // 半周 = 10パルス

while (true) {
  await rotatePulses(halfTurnPulses);
  await sleep(2000); // 惰性停止を待ちつつ2秒休憩
  console.log(`停止: 実測 ${pulseCount} パルス / 目標 ${halfTurnPulses} パルス`);
}