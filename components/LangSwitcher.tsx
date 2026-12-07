"use client";
import { useState } from "react";
import { LANGS, type Lang } from "@/lib/i18n";

export default function LangSwitcher() {
  const [lang, setLang] = useState<Lang>("en");
  return (
    <select
      value={lang}
      onChange={(e) => setLang(e.target.value as Lang)}
      className="bg-blue-800 text-white text-sm rounded px-2 py-1 border border-blue-700"
    >
      {LANGS.map((l) => (
        <option key={l} value={l}>{l.toUpperCase()}</option>
      ))}
    </select>
  );
}
