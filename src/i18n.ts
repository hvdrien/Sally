// Sally speaks the computer's language. Nothing to set: the first language of the
// system that Sally knows wins, English otherwise. The typography, the word count,
// the fonts for Japanese and Chinese and the exported manuscript follow it too.
//
// To add a language: copy src/lang/en.ts, translate it, and add it to LANGS below.

import type { Strings } from "./lang/fr";
import { fr } from "./lang/fr";
import { en } from "./lang/en";
import { es } from "./lang/es";
import { de } from "./lang/de";
import { it } from "./lang/it";
import { pt } from "./lang/pt";
import { ja } from "./lang/ja";
import { zh } from "./lang/zh";

const LANGS = { fr, en, es, de, it, pt, ja, zh } satisfies Record<string, Strings>;
export type Lang = keyof typeof LANGS;

// When the system says just "de", the usual country.
const DEFAULT_REGION: Record<Lang, string> = {
  fr: "FR", en: "US", es: "ES", de: "DE", it: "IT", pt: "BR", ja: "JP", zh: "CN",
};

function pick(): { lang: Lang; locale: string } {
  // In the browser preview, ?lang=de (or ?lang=pt-PT) tries another language.
  const asked = import.meta.env.DEV ? new URLSearchParams(location.search).get("lang") : null;
  const wanted = asked ? [asked] : navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const tag of wanted) {
    const [base, ...rest] = tag.split("-");
    const lang = base.toLowerCase() as Lang;
    if (!(lang in LANGS)) continue;
    // zh-Hant-TW → TW; zh-Hans → CN; pt → BR
    const region = rest.find((p) => /^[A-Za-z]{2}$/.test(p))?.toUpperCase();
    const hant = rest.some((p) => p.toLowerCase() === "hant");
    return { lang, locale: `${lang}-${region ?? (hant ? "TW" : DEFAULT_REGION[lang])}` };
  }
  return { lang: "en", locale: "en-US" };
}

export const { lang, locale } = pick();
export const t: Strings = LANGS[lang];

/** Chinese written in Taiwan, Hong Kong or Macao: traditional characters and fonts. */
const traditional = lang === "zh" && /-(TW|HK|MO)$/.test(locale);

/** Fonts for Japanese and Chinese characters, slotted in before the generic family
 *  (sans, serif, mono). The Latin fonts have no such characters. */
export const cjkFonts: [string, string, string] | null =
  lang === "ja"
    ? [
        '"Yu Gothic UI", "Yu Gothic", "Hiragino Sans", "Noto Sans JP", "Noto Sans CJK JP"',
        '"Yu Mincho", "Hiragino Mincho ProN", "Noto Serif JP", "Noto Serif CJK JP"',
        '"Yu Gothic UI", "Yu Gothic", "Hiragino Sans", "Noto Sans JP", "Noto Sans CJK JP"',
      ]
    : lang === "zh" && traditional
      ? [
          '"Microsoft JhengHei UI", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", "Noto Sans CJK TC"',
          '"MingLiU", "Songti TC", "Noto Serif TC", "Noto Serif CJK TC"',
          '"Microsoft JhengHei UI", "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", "Noto Sans CJK TC"',
        ]
      : lang === "zh"
        ? [
            '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Noto Sans CJK SC"',
            '"SimSun", "Songti SC", "Noto Serif SC", "Noto Serif CJK SC"',
            '"Microsoft YaHei UI", "Microsoft YaHei", "PingFang SC", "Noto Sans SC", "Noto Sans CJK SC"',
          ]
        : null;

/** The few words written in index.html itself. */
export function translatePage() {
  // The full tag, so Chinese and Japanese characters get the right shapes.
  document.documentElement.lang = locale;
  const set = (id: string, attr: string, value: string) => document.getElementById(id)?.setAttribute(attr, value);
  set("title", "title", t.fileMenu);
  set("win-min", "aria-label", t.minimize);
  set("win-max", "aria-label", t.maximize);
  set("win-close", "aria-label", t.close);
  set("outline", "aria-label", t.chapters);
}
