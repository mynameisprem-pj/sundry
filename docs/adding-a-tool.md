# Add a tool

This example adds a tool that puts every line in quotes.

1. Create `src/tools/text/quote-lines.tsx`:

   ```tsx
   "use client";

   import { createTextTool } from "@/components/factories/text-tool";
   import { pick } from "@/components/kit";

   export default createTextTool({
     input: { sample: "tea\ncake" },
     options: { mark: pick("Quotes", '"', { '"': "Double", "'": "Single" }) },
     transform: (text, { mark }) =>
       text
         .split("\n")
         .map((line) => mark + line + mark)
         .join("\n"),
   });
   ```

2. Describe it in `src/tools/text/index.ts`. The first seven tools in a category show on the home page, so put it further down unless many people need it.

   ```ts
   {
     slug: "quote-lines",
     name: "Quote lines",
     summary: "Put every line in quotes.",
     icon: Quote,
     keywords: "wrap speech marks list sql",
     accepts: ["text"],
     load: () => import("./quote-lines"),
   },
   ```

3. Run `npm run docs:tools`, then `npm run dev`, and search for it.

The browser tests find the new file by themselves. They open it, give it a sample file if it takes one, and check for errors and sideways scrolling.

## Guidelines

- Do the work on the visitor's device. If a tool must contact a server, set `network` to a sentence that says which one and what is sent.
- Put logic in `src/lib` when it is worth a unit test.
- Load heavy libraries with `await import()` inside the function that needs them.
- Throw `new Error("…")` with a sentence that tells the person what to do. The factories show it.
- Use names people would say. Put other words in `keywords`.
