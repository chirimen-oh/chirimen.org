# リモート有機ELディスプレイ(SSD1308)

## 配線図

![配線図](../ssd1308/schematic.png "schematic")

> [!WARNING]
> Node.js v20 では `WebSocket` が実験的機能としてデフォルト無効のため、Raspberry Pi Zero 側で `node main.js` を実行すると `nodeWebSocketClass and OriginURL are required.` というエラーで終了します。
> `node --experimental-websocket main.js` のようにフラグを付けて実行してください (v22 以降ではフラグ不要です)。

## 遠隔コントロール(PC/スマホブラウザ)側

[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757?logo=javascript)](https://livecodes.io/?config=https://chirimen.org/pizero/esm-examples/remote_ssd1308/pc/livecodes.json) [![Edit in CodeSandbox](https://img.shields.io/badge/Edit_in_CodeSandbox-black?logo=codesandbox)](https://codesandbox.io/s/github/chirimen-oh/chirimen.org/tree/master/pizero/src/esm-examples/remote_ssd1308/pc?module=pc.js)

テキストエリアに文字列を入力して送信すると、Pi Zero側のOLED(有機EL 128x64px)SSD1308(Grove-OledDisplay)ディスプレイに表示されます。改行区切りで最大8行まで表示できます。
