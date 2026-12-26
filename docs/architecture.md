# How Sundry works

Sundry is a Next.js app. Every page is built ahead of time. The only code that runs on a server is the video downloader.

## Tools

A tool is one file in `src/tools/<category>/` that exports a React component. The category's `index.ts` describes it: name, summary, icon, search words, and the kinds of file it accepts.

`src/tools/registry.ts` joins the categories. Search, category pages, tool pages, the sitemap and metadata all read from it, so a new tool appears everywhere at once.

The registry holds `load: () => import("./crop-image")`, not the tool. The browser downloads a tool's code only when its page opens.

## Factories

Most tools share a shape, so they are described instead of built by hand:

| Factory | For |
| --- | --- |
| `createTextTool` | Text in, text out, live |
| `createImageTool` | Pictures in, pictures out, live, many at once |
| `createFileTool` | Files in, a button, files out |
| `createCalculator` | Fields in, results out |
| `createUnitConverter` | One family of units |
| `createTrimTool` | Cutting video or sound |
| `PictureGate` | One picture, then your own interface |

Options such as `range("Quality", 80, 1, 100)` give both the form and its types.

## Passing things between pages

`src/lib/handoff.ts` keeps a pasted or dropped file in memory while the visitor moves from search to a tool. Nothing is written to disk or sent away.

## Engines

`scripts/copy-vendor.mjs` copies the FFmpeg, PDF.js, Tesseract and MediaPipe files from `node_modules` to `public/vendor` before each build. The app serves them itself, so no third party sees who uses which tool.

## The video downloader

`/api/media` looks for media at a link. `/api/media/file` passes one file through. Because a visitor chooses the address, `src/lib/server/safe-request.ts` guards both:

- Only `http` and `https`, with no passwords in the link.
- Only public addresses. The check runs on the address the socket connects to, so a DNS name cannot change between the check and the request.
- Every redirect is checked again, up to six.
- Only this site's own pages may call the routes.
- Only video and audio pass through, up to 500 MB, always as a download.

There is no rate limit in the code. If your site gets busy, add one in Vercel's Firewall for `/api/media`.

## Styles

`src/styles/tokens.css` holds the colours and type for light and dark themes. Each category has one hue. The other files are plain CSS.
