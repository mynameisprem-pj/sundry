"use client";

import { useState } from "react";
import { color, defaultsOf, ErrorNote, flag, OptionsForm, Outputs, pick, secret, Split, str, area, useIncomingText, useJob } from "@/components/kit";
import { qrContent, type QrKind } from "@/lib/qr";

const is = (...kinds: QrKind[]) => ({ when: (v: Record<string, unknown>) => kinds.includes(v.kind as QrKind) });
const options = {
  kind: pick("What should it do?", "text", { text: "Open a link or show text", wifi: "Join my Wi-Fi", contact: "Save my contact", phone: "Call a number", email: "Write an email", upi: "Pay me by UPI" }),
  text: area("Link or text", "https://example.com", is("text")),
  ssid: str("Network name", "", is("wifi")),
  password: secret("Wi-Fi password", "", is("wifi")),
  hidden: flag("The network is hidden", false, is("wifi")),
  name: str("Name", "", is("contact", "upi")),
  phone: str("Phone", "", is("contact", "phone")),
  email: str("Email", "", is("contact", "email")),
  subject: str("Subject", "", is("email")),
  upi: str("UPI ID", "", { ...is("upi"), placeholder: "name@bank" }),
  amount: str("Amount, if fixed", "", is("upi")),
  dark: color("Colour", "#1b1710"),
  light: color("Background", "#ffffff"),
  level: pick("Damage resistance", "M", { L: "Low", M: "Normal", H: "High" }),
};

export default function QrCodeGenerator() {
  const [incoming] = useIncomingText();
  const [values, setValues] = useState(() => ({ ...defaultsOf(options), ...(incoming && { text: incoming }) }));
  const { data, error } = useJob(
    async () => {
      const content = qrContent(values);
      if (!content) return [];
      const { default: QRCode } = await import("qrcode");
      const settings = { errorCorrectionLevel: values.level, margin: 3, color: { dark: values.dark, light: values.light } };
      try {
        const canvas = document.createElement("canvas");
        await QRCode.toCanvas(canvas, content, { ...settings, width: 1024 });
        const png = await new Promise<Blob>((resolve) => canvas.toBlob((blob) => resolve(blob!)));
        const svg = await QRCode.toString(content, { ...settings, type: "svg" });
        return [
          { name: "qr.png", blob: png },
          { name: "qr.svg", blob: new Blob([svg], { type: "image/svg+xml" }) },
        ];
      } catch {
        throw new Error("That is too much for one QR code. Shorten it, or lower the damage resistance.");
      }
    },
    [values],
    100,
  );
  return (
    <Split>
      <OptionsForm options={options} values={values} onChange={setValues} />
      <div className="stack">
        {error && <ErrorNote>{error}</ErrorNote>}
        <Outputs outputs={data ?? []} zipName="qr-code.zip" />
      </div>
    </Split>
  );
}
