import { readFile, writeFile } from 'node:fs/promises';
import { groupSites } from '../public/catalog.mjs';
import { readPageMedia } from '../media.mjs';

const [output, seedFile] = process.argv.slice(2);
if (!output) throw new Error('用法：node scripts/research-sites.mjs <输出 JSON> [公开种子 JSON]');
const seed = JSON.parse(await readFile(seedFile || new URL('../public/seed.json', import.meta.url), 'utf8'));
const sites = groupSites(seed);
const records = new Array(sites.length);
let next = 0;
await Promise.all(Array.from({ length: 8 }, async () => {
  while (next < sites.length) {
    const index = next++;
    const site = sites[index];
    const url = ['showheyohtaki.github.io', 'lemomo-ai.github.io', 'x.com'].includes(site.domain) ? site.members[0].url : site.url;
    const record = { domain: site.domain, url, checkedAt: new Date().toISOString() };
    try {
      Object.assign(record, await readPageMedia(url, { includeText: true }));
    } catch (error) {
      record.error = error.message;
    }
    records[index] = record;
    console.log(site.domain, record.error || record.title);
  }
}));
await writeFile(output, JSON.stringify(records, null, 2) + '\n');
