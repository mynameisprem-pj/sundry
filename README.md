# Sundry

Small tools for all and sundry. Type what you need, get the tool, do the job. Free, with no login and no sign-up.

![Sundry's home page: a search box above a shelf of popular tools](docs/images/home.png)

There are 236 tools for pictures, PDFs, video, sound, text, files, sums, units, everyday jobs, privacy and code. See [all of them](docs/tools.md).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fmynameisprem-pj%2Fsundry)

## What makes it quick

- **One search box.** It forgives typos and understands plain words, such as "make photo smaller".
- **Instant answers.** Type `5 kg to lb` or `15% of 240`.
- **Paste or drop first, choose later.** Add a picture, a PDF, a link or some text to the search box, and it offers the tools that can use it.
- **Pins.** Keep the tools you use most on the home page.

## Your files stay with you

Nearly every tool runs inside the browser. Video editing, reading text from pictures, removing backgrounds and PDF work all happen on the visitor's device.

A few tools need the internet. Each one says so on its page:

| Tool | Contacts |
| --- | --- |
| Video downloader | This app's own server, which passes the file through and stores nothing |
| Currency converter | open.er-api.com |
| Weather | open-meteo.com |
| Internet speed test | speed.cloudflare.com |
| My IP address | ipify.org |
| DNS lookup | dns.google |
| Password checker, only if asked | api.pwnedpasswords.com, with the first five characters of a hash |
| YouTube thumbnail | i.ytimg.com |
| Speech to text | The browser maker's speech service, in some browsers |

The video downloader works with direct file links and with pages that share their video openly. It does not work with YouTube, Instagram, Netflix and other sites that block downloads.

## Run it

You need Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Start for development |
| `npm run build` and `npm start` | Build and serve for real |
| `npm run lint` and `npm run typecheck` | Check the code |
| `npm test` | Unit tests |
| `npm run test:e2e` | Open every tool in a real browser. Build first |
| `npm run docs:tools` | Rebuild the list of tools |

## Deploy it

Import the repository in Vercel and press Deploy. There is nothing to configure. If you use your own domain, set `NEXT_PUBLIC_SITE_URL` to it, such as `https://example.com`, so that shared links and the sitemap are right.

## How it is laid out

```
src/
  app/          Pages, metadata and the two API routes
  components/
    factories/  Whole tools from a short description
    kit/        Fields, buttons, file drop, previews
    site/       Header, search, shelf, pins
  lib/          Logic with no interface, covered by unit tests
  styles/       Design tokens and plain CSS
  tools/        One folder per category, one file per tool
tests/          Unit and browser tests
docs/           Architecture and guides
```

Read [how it works](docs/architecture.md), or [add a tool](docs/adding-a-tool.md) in a few minutes.

## Licence

[MIT](LICENSE). The video engine is a separate GPL work. See the [third-party notices](THIRD_PARTY_NOTICES.md).

Made by [Prem Jha](https://github.com/mynameisprem-pj).
