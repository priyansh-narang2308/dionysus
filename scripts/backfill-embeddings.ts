// Makes projects indexed before the embedding size fix searchable again.
// Run with: bun scripts/backfill-embeddings.ts
import { backfillMissingEmbeddings } from "../src/lib/github-loader-files";
import { db } from "../src/server/db";

const { found, updated } = await backfillMissingEmbeddings();
console.log(`Added embeddings to ${updated} of ${found} files.`);
await db.$disconnect();
