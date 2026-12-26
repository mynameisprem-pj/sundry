export interface ClosedSite {
  name: string;
  /** Official ways to keep a video, by whose video it is. */
  ways: [whose: string, how: string][];
}

const sites: [hosts: RegExp, site: ClosedSite][] = [
  [
    /(^|\.)(youtube\.com|youtube-nocookie\.com|youtu\.be)$/,
    {
      name: "YouTube",
      ways: [
        ["Your own video", "On a computer, open YouTube Studio, choose Content, open the ⋮ menu beside the video and choose Download."],
        ["Someone else's video", "Use the Download button under the video in the YouTube app, where it is offered. It often needs YouTube Premium, and the video plays only inside YouTube."],
      ],
    },
  ],
  [
    /(^|\.)(instagram\.com|instagr\.am)$/,
    {
      name: "Instagram",
      ways: [
        ["Your own posts", "In the app, open Settings, then Accounts Centre, then Your information and permissions, and ask for a copy of your information."],
        ["Someone else's reel", "Tap Share, then Download. It appears only on public reels whose maker allows it."],
      ],
    },
  ],
  [
    /(^|\.)(facebook\.com|fb\.watch|fb\.com)$/,
    {
      name: "Facebook",
      ways: [
        ["Your own video", "Open Settings, then Accounts Centre, then Your information and permissions, and ask for a copy of your information."],
        ["Someone else's video", "Choose Save to watch it later inside Facebook, or ask the person to send you the file."],
      ],
    },
  ],
  [
    /(^|\.)tiktok\.com$/,
    { name: "TikTok", ways: [["Any video", "Tap Share, then Save video. It appears only when the maker allows it."]] },
  ],
  [/(^|\.)netflix\.com$/, { name: "Netflix", ways: [["Films and shows", "Use Download in the Netflix app. It plays only inside the app."]] }],
  [/(^|\.)primevideo\.com$/, { name: "Prime Video", ways: [["Films and shows", "Use Download in the Prime Video app. It plays only inside the app."]] }],
  [/(^|\.)hotstar\.com$/, { name: "Hotstar", ways: [["Films and shows", "Use Download in the Hotstar app. It plays only inside the app."]] }],
  [/(^|\.)spotify\.com$/, { name: "Spotify", ways: [["Music and podcasts", "Use Download in the Spotify app. It plays only inside the app."]] }],
];

/** Recognises sites that do not let other tools save their videos. Accepts links without https:// too. */
export function closedSite(link: string): ClosedSite | null {
  const text = link.trim();
  try {
    const { hostname } = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
    return sites.find(([hosts]) => hosts.test(hostname))?.[1] ?? null;
  } catch {
    return null;
  }
}
