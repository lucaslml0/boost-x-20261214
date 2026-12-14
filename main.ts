// boost-x-20261214 — hand-in program for the make.fun daily boost bounty
// (boost-x-daily-20261213-2000, Node 22, no dependencies).
//
// The entry itself lives on X: four replies from @MingluL19015, each one
// answering a different recent @makefunai post (Swipefast's checkout
// revenue, the bounty-entrants challenge, WalletFeed's first-app MRR, and
// the token launch radar brief), every pool post liked from the same
// account, and each reply carrying make.fun, @makefunai and the play code
// makefun-moon-flag-pepper in its own words.
//
// This program only delivers the list. It reads POSTS.json from the
// repository, checks the shape the gate expects (1 to 4 status URLs, one
// X account, no duplicates), then writes a canonical copy plus a small
// dossier into the output directory. It touches no network, no clock and
// nothing outside the repository, so two runs write identical bytes.
//
// Local run, grader-style:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(repoDir, 'POSTS.json'), 'utf8');
const parsed: unknown = JSON.parse(raw);

function fail(message: string): never {
  console.error(`boost-x-20261214: ${message}`);
  process.exit(1);
}

if (typeof parsed !== 'object' || parsed === null || !('posts' in parsed)) {
  fail('POSTS.json must be an object with a "posts" list');
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  fail('POSTS.json must name between 1 and 4 posts');
}

const statusPattern = /^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seen = new Set<string>();
let handle: string | null = null;
for (const entry of posts) {
  if (typeof entry !== 'string') fail('every post must be a URL string');
  const match = statusPattern.exec(entry);
  if (!match) fail(`not an X status URL: ${entry}`);
  if (handle === null) handle = match[1];
  if (match[1] !== handle) fail(`posts must all come from one account, saw ${match[1]} after ${handle}`);
  if (seen.has(match[2])) fail(`duplicate post id: ${match[2]}`);
  seen.add(match[2]);
}

mkdirSync(outputDir, { recursive: true });
// Hand the list over exactly as the repository holds it, byte for byte.
writeFileSync(join(outputDir, 'POSTS.json'), raw);

const dossier = [
  '# boost-x-20261214 dossier',
  '',
  `Account: @${handle}`,
  `Posts handed in: ${posts.length}`,
  '',
  ...posts.map((url, index) => `${index + 1}. ${url}`),
  '',
  'Each post replies directly to a different @makefunai pool post,',
  'liked from the same account before submitting.',
  '',
].join('\n');
writeFileSync(join(outputDir, 'dossier.md'), dossier);
