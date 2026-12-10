// esm-examples/<name>/pc/ を LiveCodes の設定ファイル <out>/<name>/pc/livecodes.json に書き出す
// https://livecodes.io/?config=<URL> で、アカウント登録なしに編集・実行できる
// mdbook build は出力先を空にするので、その後に実行すること
import { access, readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const root = join(import.meta.dirname, "../..");
const [
  src = join(root, "pizero/src/esm-examples"),
  out = join(root, "_site/pizero/esm-examples"),
  site = "https://chirimen.org/pizero/esm-examples/",
] = process.argv.slice(2);

let count = 0;

for (const { name } of await readdir(src, { withFileTypes: true })) {
  const dir = join(src, name, "pc");
  const exists = await access(join(dir, "index.html")).then(
    () => true,
    () => false,
  );
  if (!exists) continue;

  const read = async (file) =>
    (await readFile(join(dir, file), "utf8")).replaceAll("\r\n", "\n");
  const html = await read("index.html");

  // スタイルは CSS エディター、pc.js は JavaScript エディターに入れる
  const styles = [...html.matchAll(/<style[^>]*>\n?(.*?)<\/style>/gs)];
  const head = html.match(/<head>(.*?)<\/head>/s)[1];
  const body = html.match(/<body>\n?(.*?)<\/body>/s)[1];
  const withoutStyle = (text) =>
    text.replace(/<style[^>]*>.*?<\/style>\s*/gs, "");

  const config = {
    title: name,
    // 相対パスは公開サイトのものとして解決する
    head: `<base href="${site}${name}/pc/">\n${withoutStyle(head).trim()}`,
    activeEditor: "script",
    markup: { language: "html", content: withoutStyle(body) },
    style: { language: "css", content: styles.map((m) => m[1]).join("\n") },
    script: { language: "javascript", content: await read("pc.js") },
  };

  await writeFile(
    join(out, name, "pc/livecodes.json"),
    JSON.stringify(config),
  );
  count++;
}

console.log(`livecodes.json: ${count} 件`);
