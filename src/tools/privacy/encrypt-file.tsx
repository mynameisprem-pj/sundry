"use client";

import { createFileTool } from "@/components/factories/file-tool";
import { pick, secret } from "@/components/kit";
import { decryptBytes, encryptBytes, isEncrypted } from "@/lib/crypto";

export default createFileTool({
  dropLabel: "Choose a file",
  action: "Continue",
  options: { mode: pick("I want to", "lock", { lock: "Lock it", open: "Open a locked file" }), password: secret("Password") },
  note: "Uses AES-256 on your device. Locked files end in .locked and open only here, with the same password. A forgotten password cannot be recovered.",
  async run([file], { mode, password }) {
    if (!password) throw new Error("Type the password first.");
    if (file.size > 500 * 1024 * 1024) throw new Error("Choose a file under 500 MB.");
    const data = new Uint8Array(await file.arrayBuffer());
    if (mode === "lock" && isEncrypted(data)) throw new Error("This file is already locked. Choose “Open a locked file” instead.");
    if (mode === "lock") return [{ name: `${file.name}.locked`, blob: new Blob([await encryptBytes(data, password)]) }];
    return [{ name: file.name.replace(/\.locked$/, "") || "file", blob: new Blob([await decryptBytes(data, password)]) }];
  },
});
