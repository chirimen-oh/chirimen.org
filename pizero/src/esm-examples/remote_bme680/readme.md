# リモート温湿度気圧ガスセンサー(BME680)

## 配線図

VCC(3.3V)・GND・SDA・SCL の4本をRaspberry PiのI2Cピンに接続します。スレーブアドレスが `0x76` のものと `0x77` のものがあるので注意してください（このサンプルでは `0x77` を使用しています）。

> [!WARNING]
> Node.js v20 では `WebSocket` が実験的機能としてデフォルト無効のため、Raspberry Pi Zero 側で `node main.js` を実行すると `nodeWebSocketClass and OriginURL are required.` というエラーで終了します。
> `node --experimental-websocket main.js` のようにフラグを付けて実行してください (v22 以降ではフラグ不要です)。

## 遠隔モニタ(PC/スマホブラウザ)側

[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757?logo=javascript)](https://livecodes.io/?config=https://chirimen.org/pizero/esm-examples/remote_bme680/pc/livecodes.json) [![Edit in CodeSandbox](https://img.shields.io/badge/Edit_in_CodeSandbox-black?logo=codesandbox)](https://codesandbox.io/s/github/chirimen-oh/chirimen.org/tree/master/pizero/src/esm-examples/remote_bme680/pc?module=pc.js)
