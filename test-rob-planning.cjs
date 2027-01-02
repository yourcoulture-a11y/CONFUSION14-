const assert=require("assert");
const {load}=require("./rob-test-3000.cjs");
const rob=load(process.argv[2]||"outputs");
const ask=(message,module="Chat with ROB",memory={},text="")=>rob.ask({message,context:{module,text},memory:{turns:[],facts:{},...memory},canEdit:false});
(async()=>{
 let checks=0;
 for(const [q,mod,word] of [
  ["Progetta un robot in Modelling","Modelling","giunti"],
  ["Progetta un logo in Design","Design","simbolo"],
  ["Progetta una camminata in Animation 2D","Animation 2D","piedi"],
  ["Progetta un salto in Animation 3D","Animation 3D","atterraggio"],
  ["Progetta un temporale in Soundtrack and Sounds","Soundtrack and Sounds","pioggia"],
  ["Progetta un documentario in Video Editing","Video Editing","intervista"],
  ["Progetta un timer in Script","Script","contatore"]]){
    const r=await ask(q);assert.equal(r.planState?.module,mod,q);assert(r.reply.includes(word),q);
    assert(!r.actions&&!r.navigationRequest,q);
    const follow=await ask("Più dettagli","Chat with ROB",{planState:r.planState});
    assert.equal(follow.planState?.target,r.planState.target,q);checks+=4;
 }
 const context=await ask("Mettigli quattro occhi","Modelling",{turns:[{user:"Crea un mostro",rob:"Ho preparato il mostro"}]},JSON.stringify({objects:[{id:"a",name:"Mostro"}],selected:"a"}));
 assert(context.reply.includes("Mostro")&&context.reply.includes("occhi"));assert(!context.actions);checks+=2;
 const stories=new Set();
 for(let i=0;i<80;i++){
   const r=await ask("Inventami una storia horror di un gatto");
   assert(r.storyState?.engine===1&&r.reply.includes("gatto"));stories.add(r.reply);
   const n=await ask("Continua la storia","Chat with ROB",{story:r.storyState});
   assert.equal(n.storyState.chapter,2);assert.deepEqual(n.storyState.scene,r.storyState.scene);checks+=3;
 }
 assert(stories.size>20);checks++;
 console.log("Controlli pianificazione e storie:",checks,"superati. Racconti distinti:",stories.size);
})().catch(e=>{console.error(e);process.exitCode=1;});
