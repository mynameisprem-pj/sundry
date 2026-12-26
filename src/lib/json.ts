/** Parses JSON and explains mistakes with a line number. */
export function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch (error) {
    const message = (error as Error).message;
    const position = /position (\d+)/.exec(message);
    const line = /line (\d+)/.exec(message)?.[1] ?? (position ? text.slice(0, Number(position[1])).split("\n").length : null);
    throw new Error(`This is not valid JSON${line ? `. Look at line ${line}` : ""}. Common causes are a missing comma, a comma too many, or single quotes.`);
  }
}

export function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([key, item]) => [key, sortKeys(item)]));
  return value;
}

const pascal = (text: string) => text.replace(/(^|[^a-zA-Z0-9]+)([a-zA-Z0-9])/g, (_, __, c: string) => c.toUpperCase()).replace(/^(\d)/, "_$1") || "Item";

/** Writes TypeScript interfaces that describe a JSON value. */
export function jsonToTypes(value: unknown, root = "Root"): string {
  const interfaces: string[] = [];
  const names = new Set<string>();
  const unique = (wanted: string) => {
    let name = wanted;
    for (let i = 2; names.has(name); i++) name = `${wanted}${i}`;
    names.add(name);
    return name;
  };
  const describe = (item: unknown, name: string): string => {
    if (item === null) return "null";
    if (Array.isArray(item)) {
      const objects = item.filter((entry) => entry && typeof entry === "object" && !Array.isArray(entry)) as Record<string, unknown>[];
      const others = [...new Set(item.filter((entry) => !objects.includes(entry as never)).map((entry) => describe(entry, name)))];
      if (objects.length) others.unshift(build(objects, name.length > 3 && name.endsWith("s") ? name.slice(0, -1) : `${name}Item`));
      if (!others.length) return "unknown[]";
      return others.length > 1 ? `(${others.join(" | ")})[]` : `${others[0]}[]`;
    }
    return typeof item === "object" ? build([item as Record<string, unknown>], name) : typeof item;
  };
  // Merges every object in a list, so a key missing from some becomes optional.
  const build = (samples: Record<string, unknown>[], wanted: string): string => {
    const name = unique(wanted);
    const slot = interfaces.push("") - 1;
    const keys = [...new Set(samples.flatMap(Object.keys))];
    const lines = keys.map((key) => {
      const present = samples.filter((sample) => Object.hasOwn(sample, key)).map((sample) => sample[key]);
      const objects = present.filter((entry) => entry && typeof entry === "object" && !Array.isArray(entry)) as Record<string, unknown>[];
      const lists = present.filter(Array.isArray);
      const types = new Set(present.filter((entry) => entry === null || typeof entry !== "object").map((entry) => describe(entry, key)));
      if (objects.length) types.add(build(objects, pascal(key)));
      if (lists.length) types.add(describe(lists.flat(), pascal(key)));
      return `  ${/^[a-z_$][\w$]*$/i.test(key) ? key : JSON.stringify(key)}${present.length < samples.length ? "?" : ""}: ${[...types].join(" | ")};`;
    });
    interfaces[slot] = `export interface ${name} {\n${lines.join("\n")}\n}`;
    return name;
  };
  const type = describe(value, root);
  return type === root ? interfaces.join("\n\n") : [...interfaces, `export type ${unique(root)} = ${type};`].join("\n\n");
}
