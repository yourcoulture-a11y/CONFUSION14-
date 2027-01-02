/* Creature originali costruite con primitive 3D o disegno vettoriale su canvas. */
window.C14 = window.C14 || {};
C14.RobCreativity = (() => {
  let serial=0;
  const uid=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2,12);
  const monster=/\b(mostro|creatura|alieno|mostriciattolo)\b/i;
  const create=/\b(crea|disegna|costruisci|inventa|realizza|fammi|vorrei|voglio|genera|aggiungi|anima)\b/i;
  const colors={
    rosso:"#db4250",blu:"#387fcf",verde:"#48a868",viola:"#8751bd",rosa:"#e77fa7",
    giallo:"#f3bd38",nero:"#343044",bianco:"#e4e6ed",arancione:"#e88a39",grigio:"#788395"
  };
  const themes=[
    [/ghiaccio|gelido|ice/,["#65b9dc","#c8f2ff","#4266a7"],"glaciale"],
    [/fuoco|lava|fire/,["#c94b34","#ffbd50","#702c56"],"vulcanico"],
    [/foresta|bosco|forest/,["#559b55","#c0d96b","#39644b"],"silvestre"],
    [/cosmic|spazial|galass|cosmic/,["#7548ba","#76e0e0","#30235e"],"cosmico"],
    [/ombra|horror|spavent|scur|shadow/,["#58436d","#bd79ce","#29233d"],"notturno"],
    [/acqua|marin|ocean|water/,["#287da9","#72dccb","#344e94"],"marino"]
  ];
  function number(s,word,def,min,max){
    const m=s.match(new RegExp("(uno|una|due|tre|quattro|cinque|sei|one|two|three|four|five|six|[1-9])\\s+(?:"+word+")","i"));
    const n={uno:1,una:1,due:2,tre:3,quattro:4,cinque:5,sei:6,one:1,two:2,three:3,four:4,five:5,six:6}[m?.[1]]||Number(m?.[1])||def;
    return Math.max(min,Math.min(max,n));
  }
  function spec(message){
    const s=message.toLowerCase(),theme=themes.find(([r])=>r.test(s));
    const palette=theme?.[1]||[["#63a76c","#e7ae54","#4277b4","#9869c2"][serial%4],"#eeb75c","#514676"];
    const color=Object.entries(colors).find(([name])=>s.includes(name))?.[1]||palette[0];
    return {color,accent:palette[1],dark:palette[2],theme:theme?.[2]||"fantastico",
      eyes:number(s,"occhi|occhio|eyes|eye",serial%3===0?3:2,1,6),
      arms:/senza bracci|no arms/.test(s)?0:number(s,"braccia|braccio|arms|arm",2,0,6),
      legs:/senza gamb|no legs/.test(s)?0:number(s,"gambe|gamba|legs|leg",2,0,6),
      wings:!/senza al[aei]|no wings/.test(s)&&/ala|ali|wing|vola|volante/.test(s),
      horns:!/senza corna|senza corno|no horns/.test(s)&&(/corna|corno|horn|spike/.test(s)||serial%2===0),
      tail:!/senza coda|no tail/.test(s),sad:/trist|sad|malincon/.test(s),cute:/carin|cute|tener|dolce/.test(s),
      feature:/tentacol|tentacle/.test(s)?"tentacoli":/ghiaccio|cristall|ice/.test(s)?"cristalli":
        /foresta|bosco|forest/.test(s)?"foglie":/fuoco|lava|fire/.test(s)?"fiamme":
        /acqua|marin|water/.test(s)?"pinne":/cosmic|spazial|galass/.test(s)?"orbite":["antenne","cresta","macchie"][serial%3],
      variant:serial++%3};
  }
  function parts(v){
    const out=[];
    function add(name,kind,position,scale,color,rotation=[0,0,0]){
      out.push({id:uid(),name,kind,position,scale,rotation,color,material:"plasticine",texture:"",textureScale:100,textureRotation:0,textureFace:"all",roughness:35,visible:true});
    }
    const wide=[.72,.87,.61][v.variant], tall=[.83,.63,.94][v.variant];
    add("Corpo","sphere",[0,0,0],[wide,tall,.48],v.color);
    add("Testa","sphere",[0,.82,.08],[wide*.86,.52,.45],v.color);
    add("Pancia","sphere",[0,-.12,.39],[wide*.58,tall*.62,.14],v.accent);
    for(let i=0;i<v.eyes;i++){
      const x=(i-(v.eyes-1)/2)*Math.min(.34,1.05/v.eyes),y=1.0+(v.eyes===1?.06:0),r=v.cute?.18:Math.min(.17,.5/v.eyes);
      add("Occhio "+(i+1),"sphere",[x,y,.46],[r,r*1.12,r*.65],"#f5e9c9");
      add("Pupilla "+(i+1),"sphere",[x,y+(v.sad?-.035:0),.46+r*.55],[r*.5,r*.68,r*.34],v.dark);
    }
    add("Muso","sphere",[0,.68,.48],[.22,.11,.08],v.dark);
    if(v.horns)for(const side of [-1,1])add("Corno","cone",[side*wide*.52,1.29,.06],[.14,.32,.14],v.accent,[0,0,-side*20]);
    for(let i=0;i<v.arms;i++){
      const side=i%2?-1:1,level=Math.floor(i/2),y=.26-level*.29,x=side*(wide+.25);
      add("Braccio "+(i+1),"cylinder",[x,y,0],[.12,.38,.12],v.color,[0,0,side*(55+level*10)]);
      add("Mano "+(i+1),"sphere",[side*(wide+.55),y-.18,.02],[.17,.17,.17],v.accent);
    }
    for(let i=0;i<v.legs;i++){
      const x=v.legs===1?0:(i/(v.legs-1)-.5)*wide*1.2;
      add("Gamba "+(i+1),"cylinder",[x,-tall-.19,0],[.13,.3,.13],v.color);
      add("Piede "+(i+1),"sphere",[x,-tall-.44,.1],[.2,.12,.27],v.dark);
    }
    if(v.wings)for(const side of [-1,1]){
      add("Ala","sphere",[side*(wide+.35),.27,-.28],[.48,.67,.12],v.accent,[0,0,-side*32]);
      add("Nervo dell'ala","cone",[side*(wide+.46),.32,-.16],[.09,.52,.09],v.dark,[0,0,-side*35]);
    }
    if(v.tail){
      add("Coda","cylinder",[wide*.85,-.45,-.35],[.13,.5,.13],v.color,[0,0,-50]);
      add("Punta della coda","octahedron",[wide*1.22,-.12,-.35],[.2,.24,.2],v.accent);
    }
    if(v.feature==="antenne")for(const side of [-1,1]){
      add("Antenna","cylinder",[side*.34,1.42,.02],[.045,.24,.045],v.dark,[0,0,-side*24]);
      add("Luce dell'antenna","sphere",[side*.44,1.64,.02],[.12,.12,.12],v.accent);
    }
    if(["cristalli","cresta","fiamme"].includes(v.feature))for(let i=0;i<5;i++){
      const x=(i-2)*.24;
      add(v.feature==="cristalli"?"Cristallo":"Cresta","octahedron",[x,1.36-Math.abs(x)*.2,-.12],
        [.13,.25+(i%2)*.13,.14],v.accent,[0,0,-x*25]);
    }
    if(v.feature==="foglie"||v.feature==="pinne")for(const side of [-1,1])for(let i=0;i<3;i++)
      add(v.feature,"sphere",[side*(wide+.06+i*.05),.48-i*.28,-.16],[.13,.26,.09],v.accent,[0,0,-side*42]);
    if(v.feature==="tentacoli")for(const side of [-1,1])for(let i=0;i<3;i++){
      add("Tentacolo","cylinder",[side*(wide+.13+i*.08),-.25-i*.18,-.12],[.07,.27,.07],v.color,[0,0,side*(30+i*15)]);
      add("Punta","sphere",[side*(wide+.3+i*.08),-.46-i*.18,-.12],[.1,.1,.1],v.accent);
    }
    if(v.feature==="orbite")add("Anello orbitale","torus",[0,0,0],[1.3,.4,1.3],v.accent,[25,0,12]);
    for(let i=0;i<3;i++)add("Macchia "+(i+1),"sphere",[(i-1)*.25,.25-Math.abs(i-1)*.08,.46],[.07,.08,.04],v.dark);
    return out;
  }
  function draw(ctx,w,h,v,phase=0){
    ctx.save();ctx.translate(w/2,h*.54+Math.sin(phase)*h*.025);const u=Math.min(w,h)*.28;ctx.scale(u,u);
    const ellipse=(x,y,rx,ry,col,angle=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fillStyle=col;ctx.fill();};
    const line=(x,y,xx,yy,col,width)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.lineCap="round";ctx.stroke();};
    const cone=(x,y,side)=>{ctx.beginPath();ctx.moveTo(x-.16,y);ctx.lineTo(x+side*.15,y-.52);ctx.lineTo(x+.16,y);ctx.closePath();ctx.fillStyle=v.accent;ctx.fill();};
    if(v.wings)for(const side of [-1,1]){ellipse(side*.92,-.1,.38,.66,v.accent,side*.6);line(side*.55,.2,side*1.12,-.57,v.dark,.045);}
    if(v.tail){line(.45,.48,1.14,.14,v.color,.15);ellipse(1.17,.1,.19,.16,v.accent);}
    for(let i=0;i<v.legs;i++){const x=v.legs===1?0:(i/(v.legs-1)-.5)*.95;line(x,.55,x,.99,v.color,.17);ellipse(x+.04,1.03,.22,.11,v.dark);}
    for(let i=0;i<v.arms;i++){const side=i%2?-1:1,y=-.15+Math.floor(i/2)*.24;line(side*.55,y,side*.98,y+.25,v.color,.15);ellipse(side*1.01,y+.27,.15,.15,v.accent);}
    const grad=ctx.createRadialGradient(-.26,-.37,.03,0,0,.9);grad.addColorStop(0,"#ffffff");grad.addColorStop(.24,v.color);grad.addColorStop(1,v.dark);
    ellipse(0,0,[.72,.84,.64][v.variant],[.79,.65,.87][v.variant],grad);
    ellipse(0,.18,.39,.45,v.accent);ellipse(0,-.65,.62,.48,v.color);
    if(v.horns){cone(-.4,-.92,-1);cone(.4,-.92,1);}
    if(v.feature==="antenne")for(const side of [-1,1]){
      line(side*.25,-1,side*.48,-1.34,v.dark,.045);ellipse(side*.48,-1.35,.1,.1,v.accent);
    }
    if(["cristalli","cresta","fiamme"].includes(v.feature))for(let i=0;i<5;i++)cone((i-2)*.22,-.99,(i-2)*.35);
    if(["foglie","pinne","tentacoli"].includes(v.feature))for(const side of [-1,1])for(let i=0;i<3;i++)
      ellipse(side*(.72+i*.06),-.38+i*.26,.12,.23,v.accent,side*.65);
    for(let i=0;i<v.eyes;i++){
      const x=(i-(v.eyes-1)/2)*Math.min(.32,1/v.eyes),r=v.cute?.18:Math.min(.17,.47/v.eyes);
      ellipse(x,-.77,r,r*1.13,"#fff3d4");ellipse(x,-.75+(v.sad?.035:0),r*.5,r*.72,v.dark);ellipse(x-r*.2,-.81,r*.16,r*.16,"#ffffff");
    }
    ctx.beginPath();ctx.moveTo(-.21,-.46);ctx.quadraticCurveTo(0,v.sad?-.61:-.29,.21,-.46);ctx.strokeStyle=v.dark;ctx.lineWidth=.055;ctx.stroke();
    for(let i=0;i<5;i++)ellipse((i-2)*.18,.03+Math.abs(i-2)*.055,.042,.042,v.dark);
    ctx.restore();
  }
  function handle(req){
    const message=String(req.message||""),module=req.context?.module;
    if(!monster.test(message))return null;
    if(/\b(suono|musica|audio|effetto|rumore|verso)\b/i.test(message))return null;
    if(/^(descrivi|spiega|come|perché|perche)\b/i.test(message))return null;
    if(!create.test(message)&&!/\bcreare\b/i.test(message))return null;
    if(module==="Chat with ROB"){
      const flat=/2d|disegn|design/.test(message),type=flat?"design":"modelling",name=flat?"Design":"Modelling";
      return {reply:"Ho un'idea per la creatura. Vuoi che apra "+name+" per costruirne una proposta modificabile?",expression:"excited",
        navigationRequest:{type,name,fresh:true,message}};
    }
    const d=(()=>{try{return JSON.parse(req.context.text||"")}catch{return null}})();
    if(!d)return {reply:"Non riesco a leggere il progetto attivo."};
    const v=spec(message),action=()=>[{type:"replace_document",data:d}];
    if(module==="Modelling"||module==="Animation 3D"){
      if(!Array.isArray(d.objects))return null;
      const p=parts(v);if(d.objects.length+p.length>80)return {reply:"Non c'è spazio per tutte le parti. Apri una scena vuota o libera alcuni oggetti."};
      d.objects.push(...p);d.selected=p[0].id;
      return {reply:"Ho costruito una creatura "+v.theme+" con "+v.eyes+" occhi e "+v.arms+" braccia, usando "+p.length+" forme. Puoi cambiare colori, pose e materiali nella scena.",expression:"excited",preview:"Proposta creatura 3D · "+p.length+" oggetti modificabili.",actions:action()};
    }
    if(module==="Design"){
      if(!Array.isArray(d.layers)||d.layers.length>=24)return {reply:"Serve un livello libero nella tela."};
      const canvas=document.createElement("canvas");canvas.width=Math.max(16,Math.min(4096,d.w||480));canvas.height=Math.max(16,Math.min(4096,d.h||300));
      draw(canvas.getContext("2d"),canvas.width,canvas.height,v);
      d.layers.push({name:"Creatura "+v.theme,visible:true,locked:false,opacity:1,png:canvas.toDataURL("image/png")});d.active=d.layers.length-1;
      return {reply:"Ho disegnato una creatura "+v.theme+" con "+v.eyes+" occhi su un nuovo livello trasparente.",expression:"excited",preview:"Proposta illustrazione della creatura.",actions:action()};
    }
    if(module==="Animation 2D"){
      if(!Array.isArray(d.frames)||!Array.isArray(d.layers)||d.frames.length+8>60)return {reply:"Servono otto fotogrammi liberi nella timeline."};
      for(let i=0;i<8;i++){
        const c=document.createElement("canvas");c.width=d.w||480;c.height=d.h||300;
        draw(c.getContext("2d"),c.width,c.height,v,i*Math.PI/4);
        const cells=d.layers.map(()=>"");cells[Math.max(0,Math.min(cells.length-1,d.activeLayer||0))]=c.toDataURL("image/png");
        d.frames.push({id:uid(),hold:1,cells});
      }
      d.activeFrame=d.frames.length-1;d.loop=true;d.loopStart=d.frames.length-7;d.loopEnd=d.frames.length;
      return {reply:"Ho preparato otto fotogrammi con una creatura "+v.theme+" che ondeggia su uno sfondo trasparente.",expression:"excited",preview:"Proposta ciclo di otto fotogrammi.",actions:action()};
    }
    return {reply:"Per creare la creatura apri Modelling, Design o Animation 2D. Posso preparare una proposta in quei moduli."};
  }
  function ideas(message){
    if(!/\b(idee|idea|inventami|inventa|immagina|descrivi|ideas|imagine|describe)\b/i.test(message))return null;
    if(!monster.test(message)){
      const worlds=[
        {test:/storia|racconto|story|avventura/i,names:["La biblioteca delle maree","Il treno delle ore perdute","Il giardino di vetro","La città capovolta"],events:["una mappa cambia ogni notte","un messaggio arriva dal futuro","un'ombra decide di parlare","una porta si apre soltanto durante la pioggia"]},
        {test:/città|luogo|mondo|ambientazione|city|world/i,names:["Porto delle Nuvole","Valle delle Campane","Isola dei Riflessi","Città delle Radici"],events:["le case galleggiano sopra un lago","i ponti crescono come rami","le strade brillano al tramonto","le torri seguono le stelle"]},
        {test:/musica|melodia|suono|music|sound/i,names:["Eco nel ghiaccio","Orologio sommerso","Sussurri di rame","Orbita notturna"],events:["un basso lento sostiene note isolate","un ritmo irregolare cresce poco a poco","una melodia in minore ritorna variata","un suono arioso lascia spazio al silenzio"]},
        {test:/personaggio|creatura|character|robot/i,names:["Custode delle Scintille","Cartografa delle Ombre","Pilota di Vetro","Sentinella delle Maree"],events:["raccoglie ricordi nei cristalli","si orienta ascoltando gli echi","protegge una pianta luminosa","disegna mappe che cambiano colore"]}
      ];
      const w=worlds.find(x=>x.test.test(message));if(!w)return null;
      const offset=serial++%w.names.length;
      return {reply:[0,1,2].map((_,i)=>w.names[(offset+i)%w.names.length]+" — "+w.events[(offset+i*2)%w.events.length]+".").join("\n\n"),expression:"excited"};
    }
    const variants=[
      "Custode delle maree: un piccolo essere blu con tre occhi a perla e pinne trasparenti. Si illumina quando percepisce la luna.",
      "Rovo delle lanterne: una creatura verde con corna a foglia e una coda luminosa. Vive tra le radici e colleziona scintille.",
      "Ombra di vetro: una creatura viola con ali sottili e occhi dorati. Cambia forma quando incontra un riflesso.",
      "Scintilla di cenere: un batuffolo arancione con quattro braccia e piccoli corni. Lascia una scia di luce mentre cammina."
    ];
    const start=serial++%variants.length;
    return {reply:[0,1,2].map((_,i)=>variants[(start+i)%variants.length]).join("\n\n"),expression:"excited"};
  }
  return {handle,ideas};
})();
