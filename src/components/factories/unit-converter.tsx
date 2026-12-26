"use client";

import { ArrowLeftRight } from "lucide-react";
import { useState } from "react";
import { Button, NumberField, Results, SelectField, Split, type Row } from "@/components/kit";
import { formatNumber } from "@/lib/format";
import { convertUnit, unitFamilies, type Unit, type UnitFamily } from "@/lib/units";

export function createUnitConverter(family: UnitFamily, from: string, to: string) {
  const units: Unit[] = unitFamilies[family];
  const choices = Object.fromEntries(units.map((unit) => [unit.symbol, `${unit.name} (${unit.symbol})`]));
  const find = (symbol: string) => units.find((unit) => unit.symbol === symbol) ?? units[0];

  return function UnitConverter() {
    const [value, setValue] = useState(1);
    const [source, setSource] = useState(from);
    const [target, setTarget] = useState(to);
    const show = (unit: Unit) => `${formatNumber(convertUnit(value, find(source), unit))} ${unit.symbol}`;
    const rows: Row[] = Number.isNaN(value)
      ? []
      : [
          [`${formatNumber(value)} ${source} is`, show(find(target)), "main"],
          ...units.filter((unit) => unit.symbol !== source && unit.symbol !== target).map((unit): Row => [unit.name, show(unit)]),
        ];
    return (
      <Split>
        <div className="stack">
          <NumberField label="Amount" value={value} onChange={setValue} />
          <SelectField label="From" value={source} onChange={setSource} choices={choices} />
          <Button
            onClick={() => {
              setSource(target);
              setTarget(source);
            }}
          >
            <ArrowLeftRight aria-hidden />
            Swap
          </Button>
          <SelectField label="To" value={target} onChange={setTarget} choices={choices} />
        </div>
        <Results rows={rows} />
      </Split>
    );
  };
}
