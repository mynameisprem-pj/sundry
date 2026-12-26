const host = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const site = {
  name: "Sundry",
  tagline: "Small tools for all and sundry",
  description:
    "Crop a photo, merge PDFs, trim a video, convert units and more. Free everyday tools in one place, with no sign-up.",
  url: host ? (host.startsWith("http") ? host : `https://${host}`) : "http://localhost:3000",
  author: "Prem Jha",
  github: "https://github.com/mynameisprem-pj",
  repo: "https://github.com/mynameisprem-pj/sundry",
};
