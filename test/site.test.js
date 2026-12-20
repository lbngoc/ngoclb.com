import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import site from "../src/_data/site.js";

test("pagination.size của index.njk bằng site.postsPerPage (= 12)", () => {
  const fm = readFileSync("src/sites/blog/index.njk", "utf8");
  const size = Number(/pagination:[\s\S]*?size:\s*(\d+)/.exec(fm)?.[1]);
  assert.equal(site.postsPerPage, 12);
  assert.equal(size, site.postsPerPage);
});

test("Disqus đã gỡ khỏi mã nguồn", () => {
  assert.equal(site.disqus, undefined);
  assert.ok(!existsSync("src/_includes/partials/disqus.njk"));
  assert.ok(!/disqus/i.test(readFileSync("src/assets/js/main.js", "utf8")));
});

test("commentsEnabled chỉ bật khi có đủ provider, repoId, categoryId", () => {
  assert.equal(typeof site.commentsEnabled, "boolean");
  assert.equal(site.commentsEnabled, !!site.comments.categoryId);
});

// ---- Spec 007: lối về hub (FR-029, FR-030) ----
async function siteFor(key) {
  const prev = process.env.SITE;
  process.env.SITE = key;
  try {
    return (await import(`../src/_data/site.js?site=${key}`)).default;
  } finally {
    process.env.SITE = prev;
  }
}

test("blog / work: logo về origin site, mục hub trong menu", async () => {
  for (const [key, name, origin] of [["blog", "Blog", "https://blog.ngoclb.com"], ["work", "Work", "https://work.ngoclb.com"]]) {
    const s = await siteFor(key);
    assert.equal(s.logoHref, `${origin}/`, key);
    assert.equal(s.logoLabel, `ngoclb — ${name} home`, key);
    assert.equal(s.hubInMenu, true, key);
    assert.equal(s.hub.url, "https://ngoclb.com/");
    assert.equal(s.hub.label, "ngoclb.com");
    assert.equal(s.menu.length, 3);
  }
});

test("about: logo về hub, không có mục hub trong menu", async () => {
  const s = await siteFor("about");
  assert.equal(s.logoHref, "https://ngoclb.com/");
  assert.equal(s.logoLabel, "ngoclb.com home");
  assert.equal(s.hubInMenu, false);
  assert.equal(s.menu.length, 3);
});
