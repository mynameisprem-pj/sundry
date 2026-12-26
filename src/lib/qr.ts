export type QrKind = "text" | "wifi" | "contact" | "phone" | "email" | "upi";

export interface QrFields {
  kind: QrKind;
  text: string;
  ssid: string;
  password: string;
  hidden: boolean;
  name: string;
  phone: string;
  email: string;
  subject: string;
  upi: string;
  amount: string;
}

const wifi = (text: string) => text.replace(/([\\;,:"])/g, "\\$1");
const card = (text: string) => text.replace(/([\\;,])/g, "\\$1").replace(/\n/g, "\\n");

/** Builds the text phones understand for each kind of code. Empty until there is enough to go on. */
export function qrContent(v: QrFields): string {
  switch (v.kind) {
    case "text":
      return v.text.trim();
    case "wifi":
      return v.ssid && `WIFI:T:${v.password ? "WPA" : "nopass"};S:${wifi(v.ssid)};${v.password ? `P:${wifi(v.password)};` : ""}${v.hidden ? "H:true;" : ""};`;
    case "phone":
      return v.phone && `tel:${v.phone.replace(/[^\d+]/g, "")}`;
    case "email":
      return v.email && `mailto:${v.email.trim()}${v.subject ? `?subject=${encodeURIComponent(v.subject)}` : ""}`;
    case "upi": {
      if (!v.upi) return "";
      const fields = { pa: v.upi.trim(), pn: v.name, am: v.amount, cu: "INR" };
      return `upi://pay?${Object.entries(fields).filter(([, value]) => value).map(([key, value]) => `${key}=${encodeURIComponent(value)}`).join("&")}`;
    }
    case "contact":
      return v.name && ["BEGIN:VCARD", "VERSION:3.0", `N:${card(v.name)}`, `FN:${card(v.name)}`, v.phone && `TEL:${card(v.phone)}`, v.email && `EMAIL:${card(v.email)}`, "END:VCARD"].filter(Boolean).join("\n");
  }
}
