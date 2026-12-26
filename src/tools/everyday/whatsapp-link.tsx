"use client";

import { useState } from "react";
import { Actions, AreaField, CopyButton, ErrorNote, Note, TextField } from "@/components/kit";

export default function WhatsappLink() {
  const [code, setCode] = useState("91");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  const number = phone.trim().startsWith("+") ? phone.replace(/\D/g, "") : code.replace(/\D/g, "") + digits;
  const valid = digits.length >= 6 && number.length <= 15;
  const link = valid ? `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}` : "";
  return (
    <div className="stack narrow">
      <div className="row">
        <div style={{ width: "6.5rem" }}>
          <TextField label="Country" value={code} onChange={setCode} inputMode="tel" />
        </div>
        <TextField label="Phone number" value={phone} onChange={setPhone} type="tel" placeholder="98765 43210" />
      </div>
      <AreaField label="Message, if you like" value={message} onChange={setMessage} rows={3} spellCheck />
      {phone && !valid && <ErrorNote>That number does not look complete.</ErrorNote>}
      {link && (
        <>
          <p className="diff">{link}</p>
          <Actions>
            <a className="button primary" href={link} target="_blank" rel="noreferrer">
              Open chat
            </a>
            <CopyButton text={link} label="Copy link" />
          </Actions>
        </>
      )}
      <Note>Chat with a number without saving it, or share the link so that others can message you.</Note>
    </div>
  );
}
