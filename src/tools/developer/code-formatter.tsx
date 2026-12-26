"use client";

import { createTextTool } from "@/components/factories/text-tool";
import { pick } from "@/components/kit";

const languages = { babel: "JavaScript", typescript: "TypeScript", html: "HTML", css: "CSS", scss: "SCSS", markdown: "Markdown", graphql: "GraphQL" };

export default createTextTool({
  input: { label: "Code", sample: "const greet=(name)=>{if(!name){return 'Hi'}return `Hi ${name}`}" },
  options: { parser: pick("Language", "babel", languages), tabWidth: pick("Indent", "2", { "2": "2 spaces", "4": "4 spaces" }) },
  mono: true,
  fileName: "code.txt",
  async transform(text, { parser, tabWidth }) {
    const { format } = await import("prettier/standalone");
    const load = {
      babel: () => [import("prettier/plugins/babel"), import("prettier/plugins/estree")],
      typescript: () => [import("prettier/plugins/typescript"), import("prettier/plugins/estree")],
      html: () => [import("prettier/plugins/html"), import("prettier/plugins/postcss"), import("prettier/plugins/babel"), import("prettier/plugins/estree")],
      css: () => [import("prettier/plugins/postcss")],
      scss: () => [import("prettier/plugins/postcss")],
      markdown: () => [import("prettier/plugins/markdown")],
      graphql: () => [import("prettier/plugins/graphql")],
    }[parser];
    const plugins = (await Promise.all(load() as Promise<object>[])) as never[];
    try {
      return await format(text, { parser, plugins, tabWidth: Number(tabWidth) });
    } catch (error) {
      throw new Error(`This could not be formatted. ${(error as Error).message.split("\n")[0]}`);
    }
  },
});
