// Ponte locale in sola lettura. Avviare con Node.js.
const http=require("node:http"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),crypto=require("node:crypto");
const sandbox={};sandbox.window=sandbox;vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","dev-rob-files.js"),"utf8"),sandbox);
const files=sandbox.C14.RobFiles,token=crypto.randomBytes(24).toString("hex");
function authorized(value){
  if(typeof value!=="string"||!/^[a-f0-9]{48}$/.test(value))return false;
  return crypto.timingSafeEqual(Buffer.from(value),Buffer.from(token));
}
http.createServer((req,res)=>{
  const reply=(status,data)=>{res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));};
  if(req.method!=="POST"||req.url!=="/analyze")return reply(404,{error:"Endpoint sconosciuto"});
  if(!authorized(req.headers["x-rob-token"]))return reply(403,{error:"Token non valido"});
  const chunks=[];let size=0;
  req.on("data",chunk=>{size+=chunk.length;if(size>1100000){req.destroy();return;}chunks.push(chunk);});
  req.on("end",()=>{try{
    const data=JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if(typeof data.source!=="string"||data.source.length>1000000||typeof data.question!=="string"||data.question.length>500)return reply(400,{error:"Dati non validi"});
    const errors=files.lint(data.source);
    const answer=files.answer(data.question)||{reply:"Posso controllare delimitatori e stringhe o spiegare tipi, eventi, tabelle, cicli e funzioni Luau."};
    reply(200,{reply:answer.reply,diagnostics:errors});
  }catch{reply(400,{error:"Richiesta non valida"});}});
}).listen(38741,"127.0.0.1",()=>console.log("ROB locale su 127.0.0.1:38741\nToken per il plugin: "+token+"\nCtrl+C per fermare."));
