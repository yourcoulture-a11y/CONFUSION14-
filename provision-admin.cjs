// Eseguire solo sul computer del gestore con credenziali Admin SDK.
const admin=require("firebase-admin");
const {createHash}=require("node:crypto");
admin.initializeApp({credential:admin.credential.applicationDefault(),projectId:"confusion14"});
const emailFor=uid=>"c14-"+createHash("sha256").update(uid).digest("hex").slice(0,48)+"@confusion14.invalid";
async function main(){
  const db=admin.firestore(),auth=admin.auth();
  const users=await db.collection("users").where("role","==","admin").get();
  for(const doc of users.docs){
    const code=doc.data().accessCode;
    if(typeof code!=="string"||!code.trim()){console.log(doc.id,"codice mancante, saltato");continue;}
    const email=emailFor(doc.id),password="C14:"+code.trim();
    let existing;
    try{existing=await auth.getUser(doc.id);}catch(e){if(e.code!=="auth/user-not-found")throw e;}
    if(existing){
      if(existing.email!==email)throw Error("UID già utilizzato da un altro account: "+doc.id);
      if(process.argv.includes("--reset"))await auth.updateUser(doc.id,{password});
      console.log(doc.id,"già associato");continue;
    }
    await auth.createUser({uid:doc.id,email,password});
    console.log(doc.id,"associato");
  }
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
