// Run only against a fresh, dedicated test project. No real learner data.
import {strict as assert} from "node:assert";
import {createClient} from "@supabase/supabase-js";
import {load} from "./settings";
import {samples} from "../lib/diagnostics/samples";
import {report} from "../lib/diagnostics/engine";

load();
async function verify(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL!, key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;
 if(!url||process.env.TEST_PROJECT_URL!==url||!process.env.SUPABASE_SECRET_KEY)throw Error("test setup");
 const auth={persistSession:false,autoRefreshToken:false,detectSessionInUrl:false};
 const db=()=>createClient(url,key,{auth});
 const server=createClient(url,process.env.SUPABASE_SECRET_KEY,{auth});
 const teacher=db(),other=db(),alice=db(),bob=db();
 async function signIn(client:ReturnType<typeof db>,prefix:string){
  const {data,error}=await client.auth.signInWithPassword({email:process.env[prefix+"_EMAIL"]!,password:process.env[prefix+"_PASSWORD"]!});
  assert(!error&&data.user&&!data.user.is_anonymous);return data.user.id
 }
 const owner=await signIn(teacher,"TEST_OWNER"),second=await signIn(other,"TEST_OTHER");
 assert.notEqual(owner,second);
 const learner=async(client:ReturnType<typeof db>)=>{
 const {data,error}=await client.auth.signInAnonymously();assert(!error&&data.user?.is_anonymous);return data.user.id};
 async function write(actor:string,op:string,target:string|null,payload:object){
 const {data,error}=await server.rpc("lab_write",{actor,op,target,payload});assert(!error);return data;
 }
 const room=await write(owner,"create",null,{item:"D01"});assert(room.id);
 const disposable:string[]=[];
 try{
 const a=await learner(alice);disposable.push(a);
 const b=await learner(bob);disposable.push(b);
 const first=await write(a,"join",room.code,{alias:"Synthetic A"}),next=await write(b,"join",room.code,{alias:"Synthetic B"});
 assert(first.id&&next.id);
 async function visible(client:ReturnType<typeof db>,table:string,id:string){
 const {data,error}=await client.from(table).select("id").eq("id",id);assert(!error);return data?.length}
 assert.equal(await visible(other,"rooms",room.id),0);
 assert.equal(await visible(alice,"rooms",room.id),0);
 assert.equal(await visible(teacher,"attempts",first.id),0);
 assert.equal(await visible(bob,"attempts",first.id),0);
 assert.equal(await visible(alice,"attempts",first.id),1);
 assert((await alice.from("attempts").update({final:{passed:true}}).eq("id",first.id)).error);
 assert((await alice.rpc("lab_write",{actor:owner,op:"close",target:room.id,payload:{}})).error);
 const budget={kind:"ai",daily:1,window:1};
 const claims=await Promise.all([write(a,"reserve",first.id,budget),write(a,"reserve",first.id,budget),write(b,"reserve",next.id,budget)]);
 assert.equal(claims.filter(Boolean).length,1);
 const result=report(samples[0].session);
 const body={session:result.session,passed:result.result.passed,correct:result.correct,signal:result.signal};
 assert.equal(await write(b,"submit",first.id,body),null);
 const pair=await Promise.all([write(a,"submit",first.id,body),write(a,"submit",first.id,body)]);
 assert.equal(pair.filter(Boolean).length,1);
 assert.equal(await visible(teacher,"attempts",first.id),1);
 assert.equal(await visible(other,"attempts",first.id),0);
 assert.equal(await visible(bob,"attempts",first.id),0);
 console.log("Passed dedicated Auth, concurrent reservation, submission and cross-user tests");
 }finally{
 await write(owner,"delete",room.id,{});
 for(const id of disposable)await server.auth.admin.deleteUser(id);
 }
}
verify().catch(()=>{console.error("Isolation check failed. Keep classroom and providers disabled.");process.exitCode=1});
