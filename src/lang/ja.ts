// 日本語.

import type { Strings } from "./fr";

export const ja: Strings = {
  untitled: "無題",
  placeholder: "なんでも書いて。Sally は口出ししない。",
  words: (n: number) => `${n.toLocaleString("ja-JP")} 文字`,

  newFile: "新規",
  open: "開く",
  exportAs: "書き出し",
  focus: "フォーカス",
  typewriter: "センター",
  sounds: "打鍵音",
  elf: "Hemingway",
  spelling: "スペルチェック",
  themes: { system: "自動", light: "ライト", dark: "ダーク" },
  fonts: ["ゴシック", "明朝", "等幅"],
  sizes: ["小", "中", "大"],
  widths: ["狭い", "普通", "広い"],

  elfBlocked: "Hemingway：F9 で解除",
  cantSave: (e: unknown) => `保存できませんでした：${e}`,
  closeUnsaved: (backedUp: boolean) =>
    backedUp
      ? "テキストを保存できませんでしたが、バックアップは作成しました。もう一度閉じると終了します。"
      : "テキストを保存もバックアップもできませんでした。別の場所にコピーするか、もう一度閉じて保存せずに終了してください。",
  cantOpen: (e: unknown) => `開けませんでした：${e}`,
  gone: "このファイルはもう存在しません。",
  reloaded: "再読み込みしました：別の場所で変更されています。",
  conflict: "別の場所でも変更されました：あなたの版を残し、もう一方はバックアップにあります。",
  startError: (e: unknown) => `起動エラー：${e}`,
  cantExport: (e: unknown) => `書き出せませんでした：${e}`,

  textFiles: "テキスト",
  formats: { docx: "Word", txt: "プレーンテキスト", md: "Markdown" },
  minimize: "最小化",
  maximize: "最大化",
  close: "閉じる",
  chapters: "章",
  text: "本文",

  find: "検索",
  replaceWith: "置換後",
  prev: "前へ (Shift+Enter)",
  next: "次へ (Enter)",
  closeSearch: "閉じる (Esc)",
  replaceOneTitle: "これを置換 (Enter)",
  replaceOne: "置換",
  replaceAllTitle: "すべて置換 (Ctrl+Enter)",
  replaceAll: "すべて",
  none: "なし",
  replaced: (n: number) => `${n} 件置換`,
};
