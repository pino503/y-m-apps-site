// The URLs use lower case. Keep the game's BCP 47 tags in the document and play links.
import { copy as ja } from "./copy.js";
import { copy as en } from "./copy.en.js";
import { copy as ko } from "./copy.ko.js";
import { copy as cn } from "./copy.zh-cn.js";
import { copy as tw } from "./copy.zh-tw.js";

export const editions = [
  { lang: "ja", name: "日本語", locale: "ja_JP", copy: ja },
  { lang: "en", name: "English", locale: "en_US", copy: en },
  { lang: "ko", name: "한국어", locale: "ko_KR", copy: ko },
  { lang: "zh-CN", name: "简体中文", locale: "zh_CN", copy: cn },
  { lang: "zh-TW", name: "繁體中文", locale: "zh_TW", copy: tw },
].map((edition) => {
  const slug = edition.lang === "ja" ? "" : edition.lang.toLowerCase();
  return {
    ...edition,
    href: "/works/netafuri" + (slug ? "/" + slug : ""),
    tail: slug ? "-" + slug : "",
    joint: ["en", "ko"].includes(edition.lang) ? " " : "",
  };
});
