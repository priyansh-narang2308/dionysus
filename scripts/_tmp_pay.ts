import {who,db,log,mk,clean,fails} from "./_tmp_common"; import Stripe from "stripe";
try{ await mk(who.id); const s=new Stripe(process.env.STRIPE_SECRET_KEY!); const {createCheckoutSession,confirmCheckout}=await import("../src/lib/stripe");
const url=await createCheckoutSession(100); log("checkout url",new URL(url!).host); const ses=(await s.checkout.sessions.list({limit:5})).data.find(x=>x.client_reference_id===who.id)!; log("unpaid confirm",await confirmCheckout(ses.id),"credits",(await db.user.findUnique({where:{id:who.id}}))?.credits);
const obj={...ses,payment_status:"paid"}; const body=JSON.stringify({id:"evt_t",object:"event",type:"checkout.session.completed",data:{object:obj}});
const send=async(sig:string)=>(await fetch("http://localhost:3000/api/webhook/stripe",{method:"POST",body,headers:{"stripe-signature":sig}})).status;
const sig=await s.webhooks.generateTestHeaderStringAsync({payload:body,secret:process.env.STRIPE_WEBHOOK_SECRET!});
log("webhook",await send(sig),"again",await send(sig),"forged",await send("t=1,v1=x")); const u=await db.user.findUnique({where:{id:who.id},include:{stripeTransactions:true}}); log("credits",u?.credits,"(want 250) tx",u?.stripeTransactions.length);
const me=who.id; who.id=me+"_other"; await fails("someone else's session",()=>confirmCheckout(ses.id)); who.id=me; await fails("tiny",()=>createCheckoutSession(5)); await s.checkout.sessions.expire(ses.id);
}catch(e:any){log("ERROR",String(e.stack).slice(0,900))} finally{await clean()} process.exit(0)
