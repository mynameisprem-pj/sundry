"use client";

import { Check, Copy, Download } from "lucide-react";
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { saveText } from "@/lib/files";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "plain" | "quiet" };

export function Button({ variant = "plain", className = "", ...rest }: ButtonProps) {
  return <button type="button" {...rest} className={`button ${variant} ${className}`} />;
}

export function CopyButton({ text, label = "Copy", variant }: { text: string | (() => string); label?: string; variant?: ButtonProps["variant"] }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 1800);
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <Button
      variant={variant}
      disabled={text === ""}
      onClick={() =>
        navigator.clipboard.writeText(typeof text === "string" ? text : text()).then(
          () => setState("copied"),
          () => setState("failed"),
        )
      }
    >
      {state === "copied" ? <Check aria-hidden /> : <Copy aria-hidden />}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Copy was blocked" : label}</span>
    </Button>
  );
}

export function SaveTextButton({ text, name, type }: { text: string; name: string; type?: string }) {
  return (
    <Button disabled={!text} onClick={() => saveText(text, name, type)}>
      <Download aria-hidden />
      Download
    </Button>
  );
}

export const Actions = ({ children }: { children: ReactNode }) => <div className="actions">{children}</div>;
