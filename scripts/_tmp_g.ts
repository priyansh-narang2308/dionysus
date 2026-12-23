import { genAI, model } from "../src/lib/gemini-integration";
const t=Date.now(); 
try { const r=await genAI.models.generateContent({model,contents:"Say hi"}); console.log("gemini",Date.now()-t,"ms",r.modelVersion,r.usageMetadata?.thoughtsTokenCount,r.text?.slice(0,40)); } catch(e:any){ console.log("gemini error",Date.now()-t,String(e.message).slice(0,300)); }
process.exit(0)
