// 简体中文.

import type { Strings } from "./fr";

export const zh: Strings = {
  untitled: "无标题",
  placeholder: "随便写点什么。Sally 不会评判。",
  words: (n: number) => `${n.toLocaleString("zh-CN")} 字`,

  newFile: "新建",
  open: "打开",
  exportAs: "导出",
  focus: "专注",
  typewriter: "居中",
  sounds: "按键音",
  elf: "Hemingway",
  spelling: "拼写检查",
  themes: { system: "自动", light: "浅色", dark: "深色" },
  fonts: ["黑体", "宋体", "等宽"],
  sizes: ["小", "中", "大"],
  widths: ["窄", "中", "宽"],

  elfBlocked: "Hemingway：按 F9 关闭",
  cantSave: (e: unknown) => `无法保存：${e}`,
  closeUnsaved: (backedUp: boolean) =>
    backedUp
      ? "无法保存文本，但已创建备份。再次关闭即可退出。"
      : "无法保存或备份文本。请将其复制到别处，或再次关闭以不保存退出。",
  cantOpen: (e: unknown) => `无法打开：${e}`,
  gone: "此文件已不存在。",
  reloaded: "已重新加载：文件在别处被修改。",
  conflict: "别处也有修改：保留了你的版本，另一个版本在备份中。",
  startError: (e: unknown) => `启动出错：${e}`,
  cantExport: (e: unknown) => `无法导出：${e}`,

  textFiles: "文本",
  formats: { docx: "Word", txt: "纯文本", md: "Markdown" },
  minimize: "最小化",
  maximize: "最大化",
  close: "关闭",
  chapters: "章节",
  text: "正文",

  find: "查找",
  replaceWith: "替换为",
  prev: "上一个 (Shift+Enter)",
  next: "下一个 (Enter)",
  closeSearch: "关闭 (Esc)",
  replaceOneTitle: "替换此项 (Enter)",
  replaceOne: "替换",
  replaceAllTitle: "全部替换 (Ctrl+Enter)",
  replaceAll: "全部",
  none: "无",
  replaced: (n: number) => `已替换 ${n} 处`,
};
