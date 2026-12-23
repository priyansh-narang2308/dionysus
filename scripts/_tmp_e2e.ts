import { mock } from "bun:test";
import { readFileSync } from "fs";
if (!process.env.DATABASE_URL?.includes("127.0.0.1:55432")) throw new Error("not the test db");
const files = ["src/lib/stripe.ts","src/lib/assembly.ts","src/lib/gemini-integration.ts","src/app/api/process-meeting/route.ts","src/app/api/webhook/stripe/route.ts","src/components/landing/navbar.tsx","src/server/db.ts","src/app/sync-user/page.tsx"].filter(f=>{try{readFileSync(f);return true}catch{return false}});
mock.module("@langchain/community/document_loaders/web/github", () => ({ GithubRepoLoader: class { async load(){ return [...files.map(f=>({pageContent:readFileSync(f,"utf8"),metadata:{source:f}})),{pageContent:"  ",metadata:{source:"empty.txt"}}] } } }));
const { db } = await import("../src/server/db");
const { indexGithubRepo, backfillMissingEmbeddings } = await import("../src/lib/github-loader-files");
const log=console.log; console.log=()=>{};
const p = await db.project.create({data:{name:"t",githubUrl:"x"}});
const old = await db.$executeRawUnsafe(`UPDATE "SourceCodeEmbedding" SET "summaryEmbedding"='[${Array(3072).fill(0.1)}]'::vector`).then(()=>"accepted",(e:any)=>String(e.message).match(/expected \d+ dimensions, not \d+/)?.[0]??String(e.message).slice(0,200));
await db.sourceCodeEmbedding.create({data:{projectId:p.id,fileName:"probe",sourceCode:"x",summary:"x"}});
const old2 = await db.$executeRawUnsafe(`UPDATE "SourceCodeEmbedding" SET "summaryEmbedding"='[${Array(3072).fill(0.1)}]'::vector`).then(()=>"accepted",(e:any)=>String(e.message).match(/expected \d+ dimensions, not \d+/)?.[0]??String(e.message).slice(0,200));
log("old 3072 vectors:",old2);
await db.sourceCodeEmbedding.deleteMany();
await indexGithubRepo(p.id,"x");
const count=()=>db.$queryRawUnsafe(`select count(*)::int files, count("summaryEmbedding")::int searchable, count(*) filter (where summary like 'No summary%')::int nosummary from "SourceCodeEmbedding"`);
log("source files",files.length,"stored",await count());
await db.$executeRawUnsafe(`update "SourceCodeEmbedding" set "summaryEmbedding"=null where "fileName" like '%stripe%'`);
log("backfill",await backfillMissingEmbeddings(),await count());
const { askQuestion } = await import("../src/app/(main)/dashboard/_components/actions");
const { readStreamableValue } = await import("@ai-sdk/rsc");
for (const q of ["How do users buy credits?","What happens after a meeting is uploaded?","Where is the mobile menu?"]) {
  const r:any = await askQuestion(q,p.id);
  log("\nQ:",q); for (const f of r.filesReferences.slice(0,4)) log("  ",f.similarity.toFixed(3),f.fileName); log("   total",r.filesReferences.length);
  let a=""; try{ for await (const d of readStreamableValue(r.output)) a+=d??""; }catch(e){a="stream unreadable here: "+String(e).slice(0,150)}
  log("  A:",a.slice(0,260).replace(/\n+/g," "));
}
process.exit(0);
