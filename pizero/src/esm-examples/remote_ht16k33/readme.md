# リモートマトリクスLED

## 配線図

![配線図](../ht16k33/schematic.png "schematic")

Note: 3.3V電源でも、あまり明るくはなりませんが動作するようです。

> [!WARNING]
> Node.js v20 では `WebSocket` が実験的機能としてデフォルト無効のため、Raspberry Pi Zero 側で `node main.js` を実行すると `nodeWebSocketClass and OriginURL are required.` というエラーで終了します。
> `node --experimental-websocket main.js` のようにフラグを付けて実行してください (v22 以降ではフラグ不要です)。

## 遠隔コントロール(PC/スマホブラウザ)側

[![Open in LiveCodes](https://img.shields.io/badge/Open%20in%20LiveCodes-575757?logo=javascript)](https://livecodes.io/?config=https://chirimen.org/pizero/esm-examples/remote_ht16k33/pc/livecodes.json) [![Edit in CodeSandbox](https://img.shields.io/badge/Edit_in_CodeSandbox-black?logo=codesandbox)](https://codesandbox.io/s/github/chirimen-oh/chirimen.org/tree/master/pizero/src/esm-examples/remote_ht16k33/pc?module=pc.js)

8x8のマス目をクリックしてパターンを作成し「送信」を押すと、Pi Zero側のHT16K33マトリクスLEDに表示されます。スマイル・インベーダー・犬のプリセットパターンもワンクリックで表示できます。
