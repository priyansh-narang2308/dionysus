import { mock } from "bun:test";
// Only the browser streaming wrapper is stubbed; search and Gemini are real.
mock.module("@ai-sdk/rsc", () => ({ createStreamableValue: () => { let t="",ok:any; const done=new Promise<string>(r=>ok=r); return { value:{done}, update:(d:string)=>{t+=d}, done:()=>ok(t) } } }));
if (!process.env.DATABASE_URL?.includes("127.0.0.1:55432")) throw new Error("not the test db");
const { db } = await import("../src/server/db");
const { askQuestion } = await import("../src/app/(main)/dashboard/_components/actions");
const p = await db.project.findFirstOrThrow();
for (const q of ["How do users buy credits?","What happens after a meeting is uploaded?","Where is the mobile menu?"]) {
  const r:any = await askQuestion(q,p.id);
  console.log("\nQ:",q); for (const f of r.filesReferences) console.log("  ",f.similarity.toFixed(3),f.fileName);
  if (q.startsWith("How")) console.log("  A:",(await Promise.race([r.output.done,new Promise(r=>setTimeout(()=>r("(nothing within 35s)"),35000))]) as string).slice(0,500).replace(/\n+/g," "));
}
process.exit(0);
