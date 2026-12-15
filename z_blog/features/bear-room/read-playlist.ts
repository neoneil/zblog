import "server-only";

import { bearPlaylistId, bearPlaylistUrl, type BearEpisode } from "./playlist";

const revalidate = 300;
const videoId = /^[A-Za-z0-9_-]{11}$/;

// Keep the verified directory available if YouTube's public page is temporarily unavailable.
const initialEpisodes: BearEpisode[] = [
  { id: "6nU-w8YaRu8", title: "塔罗占星 宝剑7集小故事 06" },
  { id: "t8NDPnhnCXE", title: "塔罗占星 宝剑7集小故事 07" },
  { id: "Qd0tSKFntuA", title: "塔罗占星 宝剑7集小故事 05" },
  { id: "71kvbSCeykk", title: "塔罗占星 宝剑7集小故事 04" },
  { id: "WdtXqvB0b4A", title: "塔罗占星 宝剑7集小故事 03" },
  { id: "C-rPzbuaLxw", title: "塔罗占星 宝剑7集小故事 02" },
  { id: "mYRts3bofBo", title: "塔罗占星 宝剑7集小故事 01" },
  { id: "G9Plsji2h-U", title: "塔罗占星 教皇7集小故事 06" },
  { id: "0kY5Y8Sd_Ns", title: "塔罗占星 教皇7集小故事 02" },
  { id: "4y4-859usW4", title: "塔罗占星 教皇7集小故事 03" },
  { id: "SA0IRlm1iHI", title: "塔罗占星 教皇7集小故事 04" },
  { id: "hz-S7U19rLI", title: "塔罗占星 教皇7集小故事 05" },
  { id: "sNhWgxF8EKE", title: "塔罗占星 教皇7集小故事 07" },
  { id: "LA6NtbBqQPg", title: "塔罗占星 教皇7集小故事 01" },
];

type YouTubePlaylistPage = {
  contents?: {
    twoColumnBrowseResultsRenderer?: {
      tabs?: {
        tabRenderer?: {
          content?: {
            sectionListRenderer?: { contents?: unknown[] };
          };
        };
      }[];
    };
  };
};

function parsePublicPlaylist(html: string): BearEpisode[] {
  const match = /(?:var )?ytInitialData\s*=\s*(\{[^]*?\});\s*<\/script>/.exec(html);
  if (!match) return [];
  const data = JSON.parse(match[1]) as YouTubePlaylistPage;
  const root = data.contents?.twoColumnBrowseResultsRenderer?.tabs;
  const episodes = new Map<string, BearEpisode>();

  function add(id: unknown, title: unknown) {
    if (typeof id === "string" && videoId.test(id) && typeof title === "string" && title.trim()) {
      episodes.set(id, { id, title: title.trim() });
    }
  }

  function visit(node: unknown) {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }
    if (!node || typeof node !== "object") return;
    const record = node as Record<string, unknown>;
    const current = record.lockupViewModel as {
      contentId?: string; contentType?: string;
      metadata?: { lockupMetadataViewModel?: { title?: { content?: string } } };
    } | undefined;
    const legacy = record.playlistVideoRenderer as {
      videoId?: string; title?: { simpleText?: string; runs?: { text: string }[] };
    } | undefined;
    if (current?.contentType === "LOCKUP_CONTENT_TYPE_VIDEO") {
      add(current.contentId, current.metadata?.lockupMetadataViewModel?.title?.content);
    }
    if (legacy) add(legacy.videoId, legacy.title?.simpleText ?? legacy.title?.runs?.map(({ text }) => text).join(""));
    for (const [key, child] of Object.entries(record)) {
      if (["itemSectionRenderer", "playlistVideoListRenderer", "contents"].includes(key)) visit(child);
    }
  }

  root?.forEach(({ tabRenderer }) => visit(tabRenderer?.content?.sectionListRenderer?.contents));
  return [...episodes.values()];
}

async function readDataApi(key: string): Promise<BearEpisode[]> {
  const episodes = new Map<string, BearEpisode>();
  let pageToken: string | undefined;
  do {
    const url = new URL("https://www.googleapis.com/youtube/v3/playlistItems");
    url.search = new URLSearchParams({ key, part: "snippet", playlistId: bearPlaylistId, maxResults: "50" }).toString();
    if (pageToken) url.searchParams.set("pageToken", pageToken);
    const response = await fetch(url, { next: { revalidate }, signal: AbortSignal.timeout(5000) });
    if (!response.ok) throw new Error("YouTube playlist request failed");
    const data = await response.json() as {
      nextPageToken?: string;
      items?: { snippet?: { title?: string; resourceId?: { videoId?: string } } }[];
    };
    for (const { snippet } of data.items ?? []) {
      const id = snippet?.resourceId?.videoId;
      const title = snippet?.title?.trim();
      if (id && videoId.test(id) && title && !/^(private|deleted) video$/i.test(title)) episodes.set(id, { id, title });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return [...episodes.values()];
}

export async function readBearPlaylist(): Promise<BearEpisode[]> {
  const key = process.env.YOUTUBE_DATA_API_KEY ?? process.env.YOUTUBE_API_KEY;
  if (key) {
    const episodes = await readDataApi(key).catch(() => []);
    if (episodes.length) return episodes;
  }
  try {
    const page = await fetch(bearPlaylistUrl, {
      headers: { "Accept-Language": "en-US,en;q=0.9" },
      next: { revalidate },
      signal: AbortSignal.timeout(5000),
    });
    if (page.ok) {
      const episodes = parsePublicPlaylist(await page.text());
      if (episodes.length) return episodes;
    }
  } catch {
    // The local directory still links to the original videos during upstream failures.
  }
  return initialEpisodes;
}
