# Third-party notices

Sundry's own code is under the MIT License. These engines are separate works. A build copies them from npm into `public/vendor`, or bundles them unchanged in the case of Mediabunny. The browser loads them only when a tool needs them.

| Engine | Used for | Licence |
| --- | --- | --- |
| [@ffmpeg/core](https://github.com/ffmpegwasm/ffmpeg.wasm) (FFmpeg, x264 and others) | Video and audio tools | GPL-2.0-or-later |
| [@ffmpeg/ffmpeg](https://github.com/ffmpegwasm/ffmpeg.wasm) | Running FFmpeg in a worker | MIT |
| [Mediabunny](https://github.com/Vanilagy/mediabunny) | Fast video tools | MPL-2.0 |
| [PDF.js](https://github.com/mozilla/pdf.js) | Showing PDF pages | Apache-2.0 |
| [Tesseract.js](https://github.com/naptha/tesseract.js) and its English data | Reading text in pictures | Apache-2.0 |
| [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe) and the selfie segmenter model in `public/models` | Removing backgrounds | Apache-2.0 |

The FFmpeg build is GPL software. If you host Sundry yourself, you are distributing that file, so keep this notice and the link to its source. To avoid GPL code, remove `@ffmpeg/core` and the tools that import `src/lib/ffmpeg.ts`.

Every other dependency is listed in `package.json` and carries its licence in its npm package. The fonts, Gabarito and Golos Text, are under the SIL Open Font License 1.1. Icons are from Lucide, under the ISC License.
