"use client";

import { Plus, Printer, X } from "lucide-react";
import { Actions, AreaField, Button, NumberField, Results, SelectField, TextField } from "@/components/kit";
import { formatMoney, isoDate } from "@/lib/format";
import { escapeHtml, printHtml } from "@/lib/print";
import { useStored } from "@/lib/storage";

interface Item {
  id: number;
  name: string;
  count: number;
  price: number;
}
const START = {
  title: "Invoice",
  number: "INV-001",
  date: isoDate(),
  from: "",
  to: "",
  currency: "₹",
  tax: 0,
  discount: 0,
  notes: "",
  items: [{ id: 1, name: "", count: 1, price: 0 }] as Item[],
};

export default function InvoiceMaker() {
  const [bill, setBill] = useStored("invoice", START);
  const set = (change: Partial<typeof START>) => setBill({ ...bill, ...change });
  const edit = (id: number, change: Partial<Item>) => set({ items: bill.items.map((item) => (item.id === id ? { ...item, ...change } : item)) });
  const money = (value: number) => `${bill.currency}${formatMoney(value)}`;
  const line = (item: Item) => (item.count || 0) * (item.price || 0);
  const subtotal = bill.items.reduce((sum, item) => sum + line(item), 0);
  const reduced = subtotal * (1 - (bill.discount || 0) / 100);
  const tax = (reduced * (bill.tax || 0)) / 100;

  function print() {
    const e = escapeHtml;
    const text = (value: string) => e(value).replace(/\n/g, "<br>");
    const row = (label: string, value: string) => `<tr><td colspan="3" style="text-align:right">${label}</td><td>${value}</td></tr>`;
    printHtml(
      `<header><div><h1>${e(bill.title)}</h1><p>${e(bill.number)}<br>${e(bill.date)}</p></div><p>${text(bill.from)}</p></header><p><b>To</b><br>${text(bill.to)}</p>
      <table><tr><th>Item</th><th>Quantity</th><th>Price</th><th>Amount</th></tr>${bill.items.map((item) => `<tr><td>${text(item.name)}</td><td>${item.count || 0}</td><td>${e(money(item.price || 0))}</td><td>${e(money(line(item)))}</td></tr>`).join("")}
      ${row("Subtotal", e(money(subtotal)))}${bill.discount ? row(`Discount ${bill.discount}%`, `-${e(money(subtotal - reduced))}`) : ""}${bill.tax ? row(`Tax ${bill.tax}%`, e(money(tax))) : ""}${row("<b>Total</b>", `<b>${e(money(reduced + tax))}</b>`)}</table><p>${text(bill.notes)}</p>`,
      "header{display:flex;justify-content:space-between;margin-bottom:24px}header>p{text-align:right}table{margin:24px 0}",
    );
  }
  return (
    <div className="stack">
      <div className="options">
        <SelectField label="Document" value={bill.title} onChange={(title) => set({ title })} choices={{ Invoice: "Invoice", Receipt: "Receipt", Quotation: "Quote" }} />
        <TextField label="Number" value={bill.number} onChange={(number) => set({ number })} />
        <TextField label="Date" type="date" value={bill.date} onChange={(date) => set({ date })} />
        <SelectField label="Currency" value={bill.currency} onChange={(currency) => set({ currency })} choices={{ "₹": "₹", $: "$", "€": "€", "£": "£" }} />
      </div>
      <div className="split">
        <AreaField label="From" value={bill.from} onChange={(from) => set({ from })} rows={3} placeholder="Your name, address, tax number" />
        <AreaField label="To" value={bill.to} onChange={(to) => set({ to })} rows={3} placeholder="Customer name and address" />
      </div>
      {bill.items.map((item, index) => (
        <div key={item.id} className="row invoice-row">
          <TextField label={`Item ${index + 1}`} value={item.name} onChange={(name) => edit(item.id, { name })} />
          <NumberField label="Quantity" value={item.count ?? NaN} min={0} onChange={(count) => edit(item.id, { count })} />
          <NumberField label="Price" value={item.price ?? NaN} min={0} onChange={(price) => edit(item.id, { price })} />
          <button type="button" className="icon-button" disabled={bill.items.length === 1} aria-label={`Remove item ${index + 1}`} onClick={() => set({ items: bill.items.filter(({ id }) => id !== item.id) })}>
            <X aria-hidden />
          </button>
        </div>
      ))}
      <Actions>
        <Button onClick={() => set({ items: [...bill.items, { id: Math.max(...bill.items.map(({ id }) => id)) + 1, name: "", count: 1, price: 0 }] })}>
          <Plus aria-hidden />
          Add item
        </Button>
      </Actions>
      <div className="options">
        <NumberField label="Discount" unit="%" value={bill.discount ?? NaN} min={0} max={100} onChange={(discount) => set({ discount })} />
        <NumberField label="Tax" unit="%" value={bill.tax ?? NaN} min={0} onChange={(value) => set({ tax: value })} />
        <TextField label="Notes" value={bill.notes} onChange={(notes) => set({ notes })} placeholder="Payment details, thank you" />
      </div>
      <Results rows={[["Total", money(reduced + tax), "main"]]} />
      <Actions>
        <Button variant="primary" onClick={print}>
          <Printer aria-hidden />
          Print or save as PDF
        </Button>
        <Button
          onClick={() => {
            if (confirm("Clear this and start a new one?")) setBill({ ...START, from: bill.from, currency: bill.currency });
          }}
        >
          Start a new one
        </Button>
      </Actions>
    </div>
  );
}
