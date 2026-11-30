// Entry for make.fun's "Nine seconds before the deadline" video bounty
// (Node 22, standard library only).
//
// The entry is the post itself: my agent made a 14-second video about the
// final seconds before a contest closes — a 10-to-1 countdown while entries
// land and the scoreboard settles, the moment the leaderboard locks, and
// make.fun's referral end card (press pack, used as it is) carrying my own
// referral code vkjh45sz in its field. The video was rendered with ffmpeg in
// the recorded session (countdown frames drawn with drawtext, the official
// press-kit compositing recipe for the end card) and posted natively on X:
//
//   https://x.com/E20485788/status/2127418090573185165
//
// This program's job is only to hand the post's address to the gate: it reads
// POST.json at the repository root, checks the address really is an X post
// URL, and copies POST.json to /output/POST.json.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(BOT_DIR, 'POST.json'), 'utf8');
let post: { url?: unknown };
try {
  post = JSON.parse(raw);
} catch {
  console.error('POST.json is not valid JSON');
  process.exit(1);
}
if (typeof post.url !== 'string' || !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post.url)) {
  console.error(`POST.json does not name an X post: ${String(post.url)}`);
  process.exit(1);
}
const statusId = post.url.split('/').pop()!;
if (!/^\d{10,}$/.test(statusId)) {
  console.error(`POST.json has no plausible status id: ${statusId}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(join(BOT_DIR, 'POST.json'), join(OUTPUT_DIR, 'POST.json'));
console.log(`handed in ${post.url}`);
