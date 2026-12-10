# リモートモータ（MX1508 + PCA9685）

PCA9685 と MX1508 を使って、PC/スマホブラウザからワイヤレスで DC モーターを制御します。
インターネット経由でモーターの正転・逆転・速度制御が可能です。

## システム構成

![PCA9685とMX1508とモーター](mx1508_pca9685_motor.jpg "PCA9685+MX1508+タイヤホイール付きモーター")

**システムの特徴：**

- Raspberry Pi Zero に PCA9685 と MX1508 を接続
- WebSocket を使用してリアルタイム通信
- PC/スマホのブラウザから直感的な操作
- PWM による滑らかな速度制御
- インターネット経由での遠隔制御

## 配線図

![配線図](mx1508_pca9685_wiring.jpg "PCA9685+MX1508配線図")

**接続方法：**

- PCA9685 の SDA を GPIO2（SDA）に接続
- PCA9685 の SCL を GPIO3（SCL）に接続
- PCA9685 のチャンネル 0 を MX1508 の IN1 に接続
- PCA9685 のチャンネル 1 を MX1508 の IN2 に接続
- MX1508 の VCC を外部電源（モーター電源）に接続
- 全ての GND を共通接続

> [!WARNING]
> Node.js v20 では `WebSocket` が実験的機能としてデフォルト無効のため、Raspberry Pi Zero 側で `node main.js` を実行すると `nodeWebSocketClass and OriginURL are required.` というエラーで終了します。
> `node --experimental-websocket main.js` のようにフラグを付けて実行してください (v22 以降ではフラグ不要です)。

## 遠隔コントローラ(PC/スマホブラウザ)側

[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757?logo=javascript)](https://livecodes.io/?config=https://chirimen.org/pizero/esm-examples/remote_hbridge_pca9685/pc/livecodes.json) [![Edit in CodeSandbox](https://img.shields.io/badge/Edit_in_CodeSandbox-black?logo=codesandbox)](https://codesandbox.io/s/github/chirimen-oh/chirimen.org/tree/master/pizero/src/esm-examples/remote_hbridge_pca9685/pc?module=pc.js)

**操作方法：**

- スライダーでモーター速度を調整
- 方向ボタンで正転・逆転を切り替え
- リアルタイムでモーターの動作を確認

## L298N での接続について（参考）

![L298N配線図](../hbridge2-pca9685pwm/l298n_pca9685_wiring.png "L298N+PCA9685配線図")

元の配線図は L298N と PCA9685 の組み合わせを示しています。リモート制御においても L298N を使用することが可能です：

**L298N 接続方法：**

- PCA9685 と L298N の接続は前述と同様
- Web インターフェースは同じものが使用可能
- モーター電源として 6V〜12V を使用

**リモート制御での選択指針：**

- **L298N**：屋外ロボット、大型車輪、長距離移動
- **MX1508**：室内小型ロボット、デモンストレーション、学習用

どちらのドライバーを使用しても Web インターフェースからの制御方法は変わりません。プロジェクトの規模と要件に応じて適切なドライバーを選択してください。
