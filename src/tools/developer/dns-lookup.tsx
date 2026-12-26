"use client";

import { useState, type FormEvent } from "react";
import { Button, ErrorNote, messageOf, SelectField, TextField } from "@/components/kit";

const types = { A: "A (IPv4)", AAAA: "AAAA (IPv6)", CNAME: "CNAME", MX: "MX (mail)", TXT: "TXT", NS: "NS", SOA: "SOA", CAA: "CAA" };

interface Answer {
  name: string;
  TTL: number;
  data: string;
}

export default function DnsLookup() {
  const [name, setName] = useState("example.com");
  const [type, setType] = useState<keyof typeof types>("A");
  const [answers, setAnswers] = useState<Answer[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function look(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setAnswers(null);
    try {
      const host = name.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      const response = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(host)}&type=${type}`).catch(() => null);
      if (!response?.ok) throw new Error("The lookup service did not answer. Try again in a moment.");
      const body = (await response.json()) as { Status: number; Answer?: Answer[] };
      if (body.Status === 3) throw new Error("That name does not exist.");
      setAnswers(body.Answer ?? []);
    } catch (problem) {
      setError(messageOf(problem));
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="stack narrow">
      <form className="stack" onSubmit={look}>
        <div className="row">
          <TextField label="Domain" value={name} onChange={setName} required className="mono" />
          <SelectField label="Record" value={type} onChange={setType} choices={types} />
        </div>
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? "Looking…" : "Look up"}
        </Button>
      </form>
      {error && <ErrorNote>{error}</ErrorNote>}
      {answers && !answers.length && <p>There are no {type} records for this name.</p>}
      {answers && answers.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Value</th>
                <th>TTL</th>
              </tr>
            </thead>
            <tbody>
              {answers.map((answer, i) => (
                <tr key={i}>
                  <td>{answer.name}</td>
                  <td style={{ overflowWrap: "anywhere" }}>{answer.data}</td>
                  <td>{answer.TTL}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
