import {who,db,log,caller,mk,clean,fails} from "./_tmp_common"; import {AssemblyAI} from "assemblyai";
try{ await mk(who.id); const c=await caller(); const p=await db.project.create({data:{name:"T",githubUrl:"https://github.com/octocat/Spoon-Knife",userToProjects:{create:{userId:who.id}}}});
const url=await new AssemblyAI({apiKey:process.env.ASSEMBLYAI_API_KEY!}).files.upload("/private/tmp/claude-501/s/986753901639/scratchpad/aai/m.wav");
const m=await c.project.uploadMeeting({projectId:p.id,meetingUrl:url,name:"m.wav"}); const {POST}=await import("../src/app/api/process-meeting/route");
const post=(id:string)=>POST(new Request("http://x",{method:"POST",body:JSON.stringify({meetingId:id})}) as any);
const me=who.id; who.id=me+"_other"; log("stranger",(await post(m.id)).status); who.id=me;
log("process",(await post(m.id)).status); const g=await c.project.getMeetingById({meetingId:m.id}); log(g?.status,g?.name); for(const i of g!.issues) log(" ",i.start,i.end,i.gist,"|",i.summary.slice(0,90));
const bad=await c.project.uploadMeeting({projectId:p.id,meetingUrl:"https://example.com/none.mp3",name:"b"}); log("bad audio",(await post(bad.id)).status,(await c.project.getMeetingById({meetingId:bad.id}))?.status);
await c.project.deleteMeeting({meetingId:m.id}); log("deleted; left",(await c.project.getMeetings({projectId:p.id})).length);
}catch(e:any){log("ERROR",String(e.stack).slice(0,900))} finally{await clean()} process.exit(0)
