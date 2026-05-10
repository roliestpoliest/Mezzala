import { test, expect, type Response } from "@playwright/test";

const PAGES = ["/", "/city/los-angeles", "/match/1"];
const IGNORE_HOSTS = [
  "tile.openstreetmap.org",
  "www.google-analytics.com",
  "www.googletagmanager.com",
];

function isOurOrigin(url: string, base: string) {
  try {
    return new URL(url).origin === new URL(base).origin;
  } catch {
    return false;
  }
}

for (const path of PAGES) {
  test(`no 4xx/5xx assets on ${path}`, async ({ page, baseURL }) => {
    const failures: { url: string; status: number }[] = [];

    page.on("response", (res: Response) => {
      const url = res.url();
      if (IGNORE_HOSTS.some((h) => url.includes(h))) return;
      if (!isOurOrigin(url, baseURL!)) return;
      const s = res.status();
      if (s >= 400) failures.push({ url, status: s });
    });

    const response = await page.goto(path, { waitUntil: "networkidle" });
    expect(response?.status(), `top-level ${path}`).toBeLessThan(400);

    expect(failures, `failed asset requests:\n${JSON.stringify(failures, null, 2)}`).toEqual([]);
  });
}
