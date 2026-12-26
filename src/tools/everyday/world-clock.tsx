"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { Button, SelectField, useNow } from "@/components/kit";
import { useStored } from "@/lib/storage";
import { allZones, localZone, offsetAt, zoneLabel } from "@/lib/zones";

const START = ["Asia/Kolkata", "Europe/London", "America/New_York", "America/Los_Angeles", "Asia/Tokyo"];

export default function WorldClock() {
  const [zones, setZones] = useStored("clocks", START);
  const [adding, setAdding] = useState("Asia/Dubai");
  const now = new Date(useNow(1000));
  const home = offsetAt(now, localZone());
  return (
    <div className="stack">
      <ul className="clocks">
        {zones.map((zone) => {
          const gap = (offsetAt(now, zone) - home) / 60;
          return (
            <li key={zone}>
              <span>{zoneLabel(zone)}</span>
              <strong>{now.toLocaleTimeString(undefined, { timeZone: zone, hour: "2-digit", minute: "2-digit" })}</strong>
              <span className="muted">
                {now.toLocaleDateString(undefined, { timeZone: zone, weekday: "long", day: "numeric", month: "short" })}, {gap === 0 ? "same as you" : `${Math.abs(gap)} h ${gap > 0 ? "ahead" : "behind"}`}
              </span>
              <button type="button" className="icon-button" onClick={() => setZones(zones.filter((item) => item !== zone))} aria-label={`Remove ${zoneLabel(zone)}`}>
                <X aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      <div className="row narrow">
        <SelectField label="Add a place" value={adding} onChange={setAdding} choices={Object.fromEntries(allZones().map((zone) => [zone, zoneLabel(zone)]))} />
        <Button variant="primary" disabled={zones.includes(adding)} onClick={() => setZones([...zones, adding])}>
          Add
        </Button>
      </div>
    </div>
  );
}
