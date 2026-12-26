"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";
import { parseJson } from "@/lib/json";

export default createTextTool({
  input: { sample: '<order id="7"><item qty="2">Tea</item><item>Cake</item></order>', placeholder: "Paste XML or JSON" },
  options: { to: pick("Make", "pretty", { pretty: "Tidy XML", json: "JSON", xml: "XML from JSON" }) },
  mono: true,
  fileName: "data.txt",
  async transform(text, { to }) {
    const { XMLParser, XMLBuilder, XMLValidator } = await import("fast-xml-parser");
    const names = { ignoreAttributes: false, attributeNamePrefix: "@" };
    if (to === "xml") return new XMLBuilder({ ...names, format: true }).build(parseJson(text));
    const valid = XMLValidator.validate(text);
    if (valid !== true) throw new Error(`This is not valid XML. Line ${valid.err.line}: ${valid.err.msg}`);
    if (to === "json") return JSON.stringify(new XMLParser(names).parse(text), null, 2);
    const ordered = { ...names, preserveOrder: true, parseTagValue: false, commentPropName: "#comment" };
    return new XMLBuilder({ ...ordered, format: true }).build(new XMLParser(ordered).parse(text)).trim();
  },
});
