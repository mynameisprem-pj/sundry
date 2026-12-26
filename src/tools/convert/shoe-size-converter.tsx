"use client";

import { useState } from "react";
import { SelectField } from "@/components/kit";

/** Typical brand charts: foot length in cm, UK/India, US, EU. */
const charts = {
  men: [
    [24, 5, 6, 38.5], [24.5, 5.5, 6.5, 39], [25, 6, 7, 40], [25.5, 7, 8, 41], [26, 7.5, 8.5, 42], [26.5, 8, 9, 42.5], [27, 8.5, 9.5, 43], [27.5, 9, 10, 44], [28, 9.5, 10.5, 44.5], [28.5, 10, 11, 45], [29, 10.5, 11.5, 45.5], [29.5, 11, 12, 46], [30, 12, 13, 47.5],
  ],
  women: [
    [22, 2.5, 5, 35.5], [22.5, 3, 5.5, 36], [23, 3.5, 6, 36.5], [23.5, 4, 6.5, 37.5], [24, 4.5, 7, 38], [24.5, 5, 7.5, 38.5], [25, 5.5, 8, 39], [25.5, 6, 8.5, 40], [26, 6.5, 9, 40.5], [26.5, 7, 9.5, 41], [27, 7.5, 10, 42],
  ],
};

export default function ShoeSizeConverter() {
  const [who, setWho] = useState<keyof typeof charts>("men");
  const [length, setLength] = useState("27");
  const chart = charts[who];
  return (
    <div className="stack narrow">
      <SelectField label="Shoes for" value={who} onChange={setWho} choices={{ men: "Men", women: "Women" }} />
      <SelectField label="Foot length" value={chart.some(([cm]) => String(cm) === length) ? length : String(chart[0][0])} onChange={setLength} choices={Object.fromEntries(chart.map(([cm]) => [`${cm}`, `${cm} cm`]))} hint="Stand on paper and mark your heel and longest toe." />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Foot</th>
              <th>UK and India</th>
              <th>US</th>
              <th>Europe</th>
            </tr>
          </thead>
          <tbody>
            {chart.map(([cm, uk, us, eu]) => (
              <tr key={cm} className={String(cm) === length ? "chosen" : ""}>
                <td>{cm} cm</td>
                <td>{uk}</td>
                <td>{us}</td>
                <td>{eu}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted">Brands differ by up to a size, so check their own chart before you buy.</p>
    </div>
  );
}
