import {who,db,log,caller,mk,clean,fails} from "./_tmp_common";
try{ log("users in db before", await db.user.count(), "projects", await db.project.count());
await mk(who.id); const c=await caller();
const chk=await c.project.checkCredits({githubUrl:"https://github.com/octocat/Spoon-Knife.git/"}); log("check",JSON.stringify(chk));
const [p,m]=await Promise.all([c.project.createProject({name:"T",githubUrl:"https://github.com/octocat/Spoon-Knife.git",githubToken:""}),c.project.createProject({name:"M",githubUrl:"https://github.com/octocat/Hello-World"})]);
log("created main+master repos; credits",(await c.project.getUserCredits())?.credits);
const rows=await db.$queryRaw<any[]>`select "fileName","summary","summaryEmbedding" is not null v from "SourceCodeEmbedding" where "projectId" in (${p.id},${m.id})`; for(const r of rows) log(" file",r.fileName,"vector",r.v,"|",r.summary.slice(0,70).replace(/\n/g," "));
const cs=await c.project.getCommits({projectId:p.id}); log("commits",cs.length,cs[0]?.commitSummary.slice(0,90).replace(/\n/g," "));
const {askQuestion}=await import("../src/app/(main)/dashboard/_components/actions"); const r:any=await askQuestion("What does the page show?",p.id); const a=await r.output.done; log("answer from",r.filesReferences.map((f:any)=>f.fileName).join(),":",a.slice(0,140).replace(/\n+/g," "));
await c.project.saveAnswer({projectId:p.id,question:"q",answer:a,filesReferences:r.filesReferences}); log("saved",(await c.project.getQuestions({projectId:p.id})).length,"members",(await c.project.getTeamMembers({projectId:p.id})).length);
const me=who.id; who.id=me+"_other"; await mk(who.id,1);
await fails("other reads commits",()=>c.project.getCommits({projectId:p.id})); await fails("other asks",()=>askQuestion("x",p.id)); await fails("other archives",()=>c.project.archiveProject({projectId:p.id}));
await fails("too few credits",()=>c.project.createProject({name:"x",githubUrl:"https://github.com/octocat/Spoon-Knife"})); log("credits kept",(await c.project.getUserCredits())?.credits);
await fails("bad url",()=>c.project.checkCredits({githubUrl:"https://example.com/a"})); who.id=me;
await c.project.archiveProject({projectId:p.id}); log("after archive",(await c.project.getProjects()).length);
}catch(e:any){log("ERROR",String(e.stack).slice(0,900))} finally{await clean()} process.exit(0)
