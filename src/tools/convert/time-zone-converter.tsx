"use client";

import { Plus, X } from "lucide-react";
import { useState } from "react";
import { Button, Results, SelectField, Split, TextField, type Row } from "@/components/kit";
import { isoDate } from "@/lib/format";
import { useStored } from "@/lib/storage";
import { allZones, instantIn, localZone, zoneLabel } from "@/lib/zones";

const START = ["America/New_York", "Europe/London", "Asia/Dubai", "Asia/Singapore", "Australia/Sydney"];

export default function TimeZoneConverter() {
  const [when, setWhen] = useState(() => `${isoDate()}T${new Date().toTimeString().slice(0, 5)}`);
  const [from, setFrom] = useState(localZone);
  const [zones, setZones] = useStored("zones", START);
  const [adding, setAdding] = useState("Asia/Tokyo");
  const choices = Object.fromEntries(allZones().map((zone) => [zone, zoneLabel(zone)]));
  const instant = when ? instantIn(when, from) : null;
  const show = (zone: string) => instant!.toLocaleString(undefined, { timeZone: zone, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const rows: Row[] = instant
    ? zones.map((zone) => [
        zoneLabel(zone),
        <span key={zone} className="zone">
          {show(zone)}
          <button type="button" className="icon-button" onClick={() => setZones(zones.filter((item) => item !== zone))} aria-label={`Remove ${zoneLabel(zone)}`}>
            <X aria-hidden />
          </button>
        </span>,
      ])
    : [];
  return (
    <Split>
      <div className="stack">
        <TextField label="Date and time" type="datetime-local" value={when} onChange={setWhen} />
        <SelectField label="In" value={from} onChange={setFrom} choices={choices} />
        <SelectField label="Add a place" value={adding} onChange={setAdding} choices={choices} />
        <Button disabled={zones.includes(adding)} onClick={() => setZones([...zones, adding])}>
          <Plus aria-hidden />
          Add
        </Button>
      </div>
      <Results rows={rows} />
    </Split>
  );
}
