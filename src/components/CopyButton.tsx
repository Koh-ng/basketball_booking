"use client";

import { useState } from "react";
import { Icon } from "./Icon";
import { btnPrimary, btnSmall } from "./ui";

export function CopyButton({
  text,
  label,
  primary,
  className = "",
}: {
  text: string;
  label: string;
  /** Nút cam, dùng khi copy là việc chính của màn hình. */
  primary?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback cho trình duyệt không hỗ trợ clipboard API
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button type="button" onClick={copy} className={`${primary ? btnPrimary : btnSmall} ${className}`}>
      <Icon name={copied ? "check" : "copy"} size={18} />
      <span aria-live="polite">{copied ? "Đã copy" : label}</span>
    </button>
  );
}
