/* Creazioni procedurali modificabili, analisi locale e riferimenti espliciti. */
window.C14 = window.C14 || {};
C14.RobStudio = (() => {
  const uid=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const read=req=>{try{return typeof req.context.text==="string"?JSON.parse(req.context.text):structuredClone(req.context.text);}catch{return null;}};
  const colors={rosso:"#b93e48",blu:"#376ba8",verde:"#47835d",viola:"#7554a4",giallo:"#e4b84e",rosa:"#d77d94",nero:"#30343e",bianco:"#e4e6e9",arancione:"#d47839"};
  const palettes={
    creature:["#598b9c","#9ed0c8","#30465f","#e6bd70"],
    robot:["#657b8c","#a7b6bc","#283946","#e9ac52"],
    plant:["#49774b","#80a966","#6b4936","#ddb661"],
    building:["#bd9875","#dfc7a2","#594b49","#5a8494"],
    vehicle:["#527eae","#9bbfd6","#303840","#e6af56"],
    vessel:["#936a48","#c3956a","#514039","#e0bd7d"],
    landscape:["#547f8e","#92b6b7","#324858","#e9b86b"],
    furniture:["#946b49","#c99e6e","#503d32","#d7ac61"],
    device:["#647481","#a4b5c2","#26333d","#63b8cf"],
    lamp:["#b18d61","#ead5ad","#53443a","#f4d276"],
    primitive:["#527eae","#9bbfd6","#303840","#e6af56"]
  };
  const types=[
    ["robot",/\b(robot|androide|mecha)\b/],
    ["creature",/\b(mostro|creatura|drago|gatto|volpe|animale|personaggio|alieno|cane)\b/],
    ["plant",/\b(albero|pianta|fiore|vegetazione|bonsai)\b/],
    ["building",/\b(casa|castello|torre|edificio|tempio|citta|palazzo)\b/],
    ["vehicle",/\b(auto|macchina|veicolo|astronave|nave|treno|aereo)\b/],
    ["vessel",/\b(vaso|bottiglia|coppa|anfora|bicchiere)\b/],
    ["landscape",/\b(paesaggio|montagna|tramonto|foresta|bosco|isola|panorama)\b/],
    ["furniture",/\b(tavolo|sedia|scrivania|scaffale|mobile|panca)\b/],
    ["device",/\b(computer|laptop|portatile|telefono|smartphone|monitor|tablet)\b/],
    ["lamp",/\b(lampada|lanterna|lampione|abat.jour)\b/],
    ["primitive",/\b(sfera|cubo|cilindro|cono)\b/]
  ];
  function kind(s){return types.find(([,r])=>r.test(s))?.[0]||null;}
  function palette(type,s,ref){
    const p=[...palettes[type]];
    if(ref?.palette?.length>=3&&ref.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c)))p.splice(0,3,...ref.palette.slice(0,3));
    const c=Object.entries(colors).find(([name])=>new RegExp("\\b"+name+"\\b").test(s));if(c)p[0]=c[1];
    return p;
  }
  // Superfici di rivoluzione con profilo radiale, utilizzate come mesh reali.
  function lathe(profile,n=24){
    const v=[],f=[];
    for(const [y,r] of profile)for(let i=0;i<n;i++){const a=i*2*Math.PI/n;v.push([r*Math.cos(a),y,r*Math.sin(a)]);}
    for(let j=0;j<profile.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;f.push([a,a+n,b+n,b]);}
    return {v,f};
  }
  const sphere=()=>lathe(Array.from({length:17},(_,j)=>{const a=-Math.PI/2+j*Math.PI/16;return [Math.sin(a),Math.max(.001,Math.cos(a))];}),28);
  const tube=()=>lathe([[-1,.001],[-1,.78],[-.9,1],[.9,1],[1,.78],[1,.001]],20);
  const cone=()=>lathe([[-1,.001],[-1,.9],[-.9,1],[1,.001]],20);
  const cache={sphere:sphere(),tube:tube(),cone:cone()};
  function makeParts(type,p,s){
    const out=[],groupId=uid();
    function add(name,shape,pos,scale,color,rot=[0,0,0],material="matte"){
      const mesh=cache[shape];
      out.push({id:uid(),name,kind:mesh?"mesh":shape,...(mesh?{mesh}:{}),smooth:!!mesh,groupId,groupName:"Creazione ROB",
        position:pos,scale,rotation:rot,color,material,roughness:48,visible:true,texture:"",textureFace:"all"});
    }
    if(type==="primitive"){
      const shape=/sfera/.test(s)?"sphere":/cilindro/.test(s)?"tube":/cono/.test(s)?"cone":"cube";
      add(shape==="sphere"?"Sfera":shape==="tube"?"Cilindro":shape==="cone"?"Cono":"Cubo",shape,[0,0,0],[1,1,1],p[0]);
    }else if(type==="vessel"){
      const shape=/bottiglia/.test(s)?[[-1,.48],[-.94,.64],[-.4,.69],[.05,.63],[.42,.25],[.9,.23],[1,.29],[1,.18],[.55,.17]] :
        [[-1,.37],[-.94,.49],[-.7,.58],[-.15,.84],[.45,.75],[.85,.45],[1,.48],[1,.38],[.82,.36]];
      out.push({id:uid(),name:"Corpo sagomato",kind:"mesh",mesh:lathe(shape,40),smooth:true,groupId,groupName:"Creazione ROB",position:[0,0,0],scale:[1,1.3,1],rotation:[0,0,0],color:p[0],material:"matte",roughness:42,visible:true});
      add("Bordo","tube",[0,1.27,0],[/bottiglia/.test(s)?.29:.48,.035,/bottiglia/.test(s)?.29:.48],p[3]);
      add("Base","tube",[0,-1.3,0],[.4,.06,.4],p[2]);
    }else if(type==="furniture"){
      const chair=/sedia|panca/.test(s),shelf=/scaffale|mobile/.test(s);
      if(shelf){
        for(const x of [-.85,.85])add("Fianco","cube",[x,0,0],[.09,1,.43],p[0]);
        for(let i=0;i<4;i++)add("Ripiano","cube",[0,-.92+i*.61,0],[.86,.07,.43],p[1]);
        add("Schienale","cube",[0,0,-.4],[.86,.98,.04],p[2]);
      }else{
        const top=chair?-.05:.58;
        add(chair?"Seduta":"Piano","cube",[0,top,0],[chair?.63:1.15,.1,chair?.58:.76],p[1]);
        for(const x of [-1,1])for(const z of [-1,1])add("Gamba","cube",[x*(chair?.49:.96),(top-.98)/2,z*(chair?.44:.57)],[.09,(top+.98)/2,.09],p[0]);
        if(chair)for(const x of [-.48,.48])add("Schienale","cube",[x,.44,-.45],[.08,.54,.08],p[0]);
        if(chair)add("Spalliera","cube",[0,.78,-.45],[.54,.18,.09],p[1]);
      }
    }else if(type==="device"){
      const laptop=/laptop|portatile|computer/.test(s);
      if(laptop){
        add("Base","cube",[0,-.52,0],[1,.08,.68],p[0],[0,0,0],"metal");
        add("Schermo","cube",[0,.13,-.58],[1,.65,.06],p[2]);
        add("Display","cube",[0,.15,-.505],[.89,.52,.025],p[3],[0,0,0],"glow");
        for(let r=0;r<3;r++)for(let c=0;c<8;c++)add("Tasto","cube",[-.76+c*.22,-.418,-.22+r*.18],[.085,.025,.065],p[2]);
      }else if(/monitor/.test(s)){
        add("Piedistallo","cube",[0,-.93,0],[.58,.08,.42],p[0]);
        add("Supporto","tube",[0,-.58,-.12],[.1,.38,.1],p[2]);
        add("Cornice","cube",[0,.18,0],[1,.59,.09],p[2]);
        add("Display","cube",[0,.2,.1],[.92,.51,.025],p[3],[0,0,0],"glow");
      }else{
        add("Scocca","cube",[0,0,0],[.52,1,.09],p[0],[0,0,0],"metal");
        add("Display","cube",[0,.02,.1],[.46,.86,.025],p[3],[0,0,0],"glow");
        add("Fotocamera","sphere",[0,.88,.13],[.045,.045,.025],p[2]);
      }
    }else if(type==="lamp"){
      add("Base","tube",[0,-.91,0],[.62,.1,.62],p[0],[0,0,0],"metal");
      add("Stelo","tube",[0,-.1,0],[.075,.78,.075],p[2],[0,0,0],"metal");
      add("Paralume","cone",[0,.75,0],[.64,.42,.64],p[1]);
      add("Luce","sphere",[0,.36,0],[.18,.19,.18],p[3],[0,0,0],"glow");
    }else if(type==="plant"&&/fiore/.test(s)){
      add("Gambo","tube",[0,-.4,0],[.055,.9,.055],p[0]);
      for(const side of [-1,1])add("Foglia","sphere",[side*.23,-.5,0],[.34,.1,.13],p[1],[0,0,side*27]);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;add("Petalo","sphere",[Math.cos(a)*.37,.66+Math.sin(a)*.37,0],[.2,.35,.12],p[1],[0,0,-i*45]);}
      add("Centro","sphere",[0,.66,.08],[.23,.23,.16],p[3]);
    }else if(type==="plant"){
      add("Tronco","tube",[0,-.45,0],[.16,.85,.16],p[2]);
      for(let i=0;i<7;i++){
        const a=i*2.399,r=.55+(.15*(i%2)),x=Math.cos(a)*r,z=Math.sin(a)*r,y=.15+i*.13;
        add("Ramo "+i,"tube",[x*.52,y-.22,z*.52],[.055,.43,.055],p[2],[Math.sin(a)*48,0,-Math.cos(a)*48]);
        add("Chioma "+i,"sphere",[x,y,z],[.47,.38,.45],i%2?p[0]:p[1]);
      }
      add("Cima","sphere",[0,1.15,0],[.48,.5,.46],p[1]);
    }else if(type==="building"&&/castello|torre|tempio/.test(s)){
      add("Basamento","cube",[0,-.95,0],[1.45,.14,1.05],p[2]);
      add("Mura","cube",[0,-.35,0],[1.05,.5,.69],p[0]);
      for(const x of [-1,1])for(const z of [-.65,.65]){
        add("Torre","tube",[x,0,z],[.27,.93,.27],p[0]);
        add("Tetto","cone",[x,.98,z],[.37,.43,.37],p[2]);
        add("Feritoia","cube",[x,.28,z+.26],[.06,.2,.025],p[2]);
      }
      add("Portale","cube",[0,-.5,.71],[.24,.42,.04],p[2]);
      for(let x=-.7;x<=.71;x+=.35)add("Merlo","cube",[x,.23,.65],[.12,.18,.12],p[1]);
    }else if(type==="building"){
      add("Basamento","cube",[0,-.93,0],[1.3,.14,.95],p[2]);
      add("Corpo","cube",[0,-.12,0],[1,.72,.72],p[0]);
      add("Cornice","cube",[0,.58,0],[1.06,.08,.77],p[1]);
      for(const x of [-.65,.65]){
        add("Finestra","cube",[x,.05,.735],[.21,.28,.035],p[3], [0,0,0],"metal");
        add("Davanzale","cube",[x,-.24,.78],[.25,.04,.09],p[1]);
      }
      add("Porta","cube",[0,-.42,.74],[.22,.42,.045],p[2]);
      add("Tetto sinistro","cube",[-.5,.87,0],[.64,.1,.84],p[2],[0,0,26]);
      add("Tetto destro","cube",[.5,.87,0],[.64,.1,.84],p[2],[0,0,-26]);
      add("Camino","cube",[.66,1.15,-.3],[.13,.32,.13],p[0]);
    }else if(type==="landscape"){
      const v=[],f=[],n=22;
      for(let z=0;z<=n;z++)for(let x=0;x<=n;x++){
        const xx=(x/n-.5)*5,zz=(z/n-.5)*5,y=.34*Math.sin(xx*2+zz)*Math.cos(zz*1.7)+.16*Math.sin(xx*4-zz*3);
        v.push([xx,y,zz]);
      }
      for(let z=0;z<n;z++)for(let x=0;x<n;x++){const a=z*(n+1)+x;f.push([a,a+n+1,a+n+2,a+1]);}
      out.push({id:uid(),name:"Terreno",kind:"mesh",mesh:{v,f},smooth:true,groupId,groupName:"Creazione ROB",position:[0,-.8,0],scale:[1,1,1],rotation:[0,0,0],color:p[0],material:"matte",visible:true});
      for(let i=0;i<10;i++){
        const x=((i*17%23)/23-.5)*4.3,z=((i*11%19)/19-.5)*4.3,y=-.7;
        add("Tronco","tube",[x,y,z],[.045,.22,.045],p[2]);
        add("Chioma","cone",[x,y+.32,z],[.22,.39,.22],i%2?p[0]:p[1]);
      }
    }else if(type==="vehicle"&&/treno/.test(s)){
      add("Telaio","cube",[0,-.3,0],[1.38,.13,.5],p[2]);
      add("Caldaia","tube",[.38,.15,0],[.39,.76,.39],p[0],[0,0,90],"metal");
      add("Cabina","cube",[-.88,.18,0],[.43,.49,.48],p[0]);
      add("Tetto","cube",[-.88,.7,0],[.5,.08,.55],p[2]);
      add("Ciminiera","tube",[.88,.54,0],[.13,.3,.13],p[2]);
      for(const x of [-.9,-.15,.62,1.12])for(const z of [-.51,.51])
        add("Ruota","tube",[x,-.55,z],[.2,.1,.2],p[2],[90,0,0],"metal");
    }else if(type==="vehicle"&&/\bnave\b/.test(s)){
      add("Scafo","sphere",[0,-.3,0],[1.4,.42,.55],p[0],[0,0,0],"metal");
      add("Ponte","cube",[0,.03,0],[1.04,.12,.43],p[1]);
      add("Cabina","cube",[-.35,.35,0],[.45,.28,.36],p[0]);
      add("Vetri","cube",[-.35,.42,.36],[.35,.11,.025],p[3],[0,0,0],"glass");
      add("Albero","tube",[.38,.55,0],[.04,.62,.04],p[2]);
    }else if(type==="vehicle"&&/astronave|aereo|volante/.test(s)){
      add("Fusoliera","sphere",[0,0,0],[.5,.4,1.35],p[0],[0,0,0],"metal");
      add("Cabina","sphere",[0,.28,.45],[.32,.24,.58],p[1],[0,0,0],"glass");
      for(const side of [-1,1]){
        add("Ala","sphere",[side*.75,-.08,-.2],[.86,.09,.43],p[0],[0,side*18,0],"metal");
        add("Motore","tube",[side*.85,0,-.42],[.17,.47,.17],p[2],[90,0,0],"metal");
        add("Scarico","sphere",[side*.85,0,-.89],[.12,.12,.08],p[3],[0,0,0],"glow");
      }
      add("Deriva","sphere",[0,.36,-.87],[.08,.41,.38],p[2]);
    }else if(type==="vehicle"){
      add("Carrozzeria","sphere",[0,0,0],[1.35,.38,.61],p[0],[0,0,0],"metal");
      add("Cabina","sphere",[-.15,.31,0],[.72,.35,.48],p[1],[0,0,0],"glass");
      for(const x of [-.8,.8])for(const z of [-.53,.53]){
        add("Ruota","tube",[x,-.27,z],[.26,.13,.26],p[2],[90,0,0]);
        add("Mozzo","tube",[x,-.27,z*1.14],[.12,.14,.12],p[1],[90,0,0],"metal");
      }
      for(const z of [-.31,.31])add("Faro","sphere",[1.21,.04,z],[.14,.11,.14],p[3],[0,0,0],"glow");
    }else if(type==="creature"&&/\b(gatto|volpe|cane)\b/.test(s)){
      add("Corpo","sphere",[0,0,0],[.72,.38,.34],p[0]);
      add("Testa","sphere",[.57,.28,0],[.38,.36,.33],p[1]);
      for(const side of [-1,1]){
        add("Orecchio","cone",[.57,.6,side*.19],[.13,.25,.13],p[0],[side*12,0,0]);
        add("Occhio","sphere",[.84,.32,side*.2],[.09,.12,.07],p[2]);
        for(const x of [-.43,.42]){
          add("Zampa","tube",[x,-.35,side*.23],[.11,.28,.11],p[0]);
          add("Piede","sphere",[x+.04,-.59,side*.23],[.16,.11,.13],p[1]);
        }
      }
      add("Muso","sphere",[.88,.16,0],[.18,.16,.21],p[1]);
      add("Naso","sphere",[1.02,.22,0],[.07,.06,.09],p[2]);
      add("Coda","sphere",[-.77,.12,0],[.18,.5,.18],p[0],[0,0,38]);
    }else{
      const robot=type==="robot";
      add("Torso",robot?"cube":"sphere",[0,0,0],[.48,.65,.32],p[0]);
      add("Collo","tube",[0,.65,0],[.17,.18,.17],p[2]);
      add("Testa",robot?"cube":"sphere",[0,.93,.02],[.43,.4,.36],p[1]);
      const eyes=/quattro occhi|4 occhi/.test(s)?4:/tre occhi|3 occhi/.test(s)?3:2;
      for(let i=0;i<eyes;i++){
        const x=(i-(eyes-1)/2)*.65/eyes*1.8;
        add("Orbita "+i,"sphere",[x,1.02,.34],[.12,.14,.09],p[2]);
        add("Iride "+i,"sphere",[x,1.02,.41],[.075,.09,.055],p[3],[0,0,0],robot?"glow":"matte");
      }
      add("Bocca","sphere",[0,.78,.35],[.19,.047,.045],p[2]);
      for(const side of [-1,1]){
        add("Spalla","sphere",[side*.5,.34,0],[.16,.16,.16],p[2]);
        add("Braccio","tube",[side*.65,.05,0],[.14,.34,.14],p[0],[0,0,side*16]);
        add("Mano","sphere",[side*.74,-.29,0],[.16,.18,.15],p[1]);
        add("Anca","sphere",[side*.23,-.56,0],[.16,.16,.16],p[2]);
        add("Gamba","tube",[side*.24,-.83,0],[.15,.3,.15],p[0]);
        add("Piede","sphere",[side*.24,-1.12,.12],[.19,.12,.3],p[2]);
      }
      if(/ali|drago|volante/.test(s))for(const side of [-1,1]){
        add("Ala","sphere",[side*.73,.27,-.23],[.5,.46,.09],p[1],[0,0,side*32]);
        add("Nervo","tube",[side*.74,.27,-.14],[.035,.43,.035],p[2],[0,0,-side*42]);
      }
      if(/corna|drago|mostro/.test(s))for(const side of [-1,1])add("Corno","cone",[side*.28,1.35,0],[.11,.24,.11],p[3],[0,0,-side*18]);
      if(robot)for(let i=0;i<3;i++)add("Indicatore","sphere",[(i-1)*.18,.18,.33],[.055,.055,.035],p[3],[0,0,0],"glow");
    }
    return out;
  }
  function illustration(ctx,w,h,type,p,s,phase=0,mode="full"){
    ctx.save();ctx.scale(w/800,h/600);
    const path=(points,fill,stroke,width=1)=>{
      ctx.beginPath();for(const [op,...a] of points){if(op==="M")ctx.moveTo(...a);else if(op==="L")ctx.lineTo(...a);else if(op==="C")ctx.bezierCurveTo(...a);else if(op==="Q")ctx.quadraticCurveTo(...a);else ctx.closePath();}
      if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
    };
    const ellipse=(x,y,rx,ry,c,angle=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);ctx.fillStyle=c;ctx.fill();};
    const gradient=(x,y,xx,yy,stops)=>{const g=ctx.createLinearGradient(x,y,xx,yy);stops.forEach(([t,c])=>g.addColorStop(t,c));return g;};
    const shaded=(x,y,rx,ry,c)=>gradient(x-rx,y-ry,x+rx,y+ry,[[0,p[1]],[.38,c],[1,p[2]]]);
    if(mode==="backdrop"&&type!=="landscape"){
      ctx.fillStyle=gradient(0,0,800,600,[[0,p[1]],[.55,p[0]],[1,p[2]]]);ctx.fillRect(0,0,800,600);
      ctx.restore();return;
    }
    if(type==="landscape"){
      if(mode!=="subject"){
        ctx.fillStyle=gradient(0,0,0,600,[[0,p[2]],[.52,p[0]],[.8,p[3]],[1,p[1]]]);ctx.fillRect(0,0,800,600);
        ellipse(570+Math.sin(phase)*5,175,59,59,p[3]);ellipse(570,175,48,48,"#ffe5a0");
      }
      if(mode==="backdrop"){ctx.restore();return;}
      for(let j=0;j<4;j++){
        const base=280+j*67,amp=80-j*10,pts=[["M",0,600],["L",0,base]];
        for(let x=0;x<=820;x+=40){const y=base+Math.sin(x*.017+j*2)*amp+Math.sin(x*.031+j)*amp*.25;pts.push(["L",x,y]);}
        pts.push(["L",800,600],["Z"]);path(pts,[p[1],p[0],p[2],"#263e3a"][j]);
      }
      for(let i=0;i<36;i++){const x=(i*137+31)%820,y=448+(i*29%132),r=12+(y-448)*.12;
        path([["M",x,y-r*2],["L",x-r*.7,y],["L",x+r*.7,y],["Z"]],i%2?p[2]:"#365444");
        ctx.fillStyle="#543d31";ctx.fillRect(x-2,y-2,4,8);}
    }else{
      const walk=/cammina|camminata|corre/.test(s),jump=/salta|salto|rimbalza/.test(s);
      ctx.translate(400+(walk?Math.sin(phase)*55:0),310+(jump?-Math.abs(Math.sin(phase/2))*55:Math.sin(phase)*22));
      ellipse(0,235,210,29,"#14253233");
      if(type==="primitive"){
        if(/sfera|cilindro/.test(s))ellipse(0,0,155,155,shaded(0,0,155,155,p[0]));
        else if(/cono/.test(s))path([["M",0,-180],["L",175,140],["Q",0,200,-175,140],["Z"]],shaded(0,0,170,180,p[0]),p[2],3);
        else {
          path([["M",-145,-95],["L",50,-170],["L",175,-95],["L",-20,-15],["Z"]],p[1],p[2],3);
          path([["M",-145,-95],["L",-20,-15],["L",-20,165],["L",-145,85],["Z"]],p[0],p[2],3);
          path([["M",-20,-15],["L",175,-95],["L",175,85],["L",-20,165],["Z"]],p[2],p[2],3);
        }
      }else if(type==="building"){
        path([["M",-240,160],["L",-240,-80],["L",0,-180],["L",240,-80],["L",240,160],["Z"]],shaded(0,0,240,180,p[0]),p[2],4);
        path([["M",-270,-76],["L",0,-217],["L",270,-76],["L",0,-155],["Z"]],p[2],p[1],3);
        for(const x of [-157,157]){ctx.fillStyle=p[2];ctx.fillRect(x-35,-28,70,88);ctx.fillStyle=p[3];ctx.fillRect(x-27,-20,54,71);ctx.fillStyle=p[1];ctx.fillRect(x-2,-20,4,71);ctx.fillRect(x-27,12,54,4);}
        ctx.fillStyle=p[2];ctx.fillRect(-39,38,78,122);ellipse(23,103,6,6,p[3]);
      }else if(type==="vessel"){
        path([["M",-83,-205],["C",-75,-145,-72,-102,-132,-45],["C",-215,38,-135,190,-75,207],["L",75,207],["C",135,190,215,38,132,-45],["C",72,-102,75,-145,83,-205],["Z"]],shaded(0,0,170,210,p[0]),p[2],3);
        ellipse(0,-205,83,19,p[1]);ellipse(0,-205,65,11,p[2]);
        for(let j=0;j<3;j++){const y=20+j*38;path([["M",-145,y],["Q",0,y+35,145,y]],null,p[3],5);}
      }else if(type==="vehicle"){
        path([["M",-265,100],["Q",-260,30,-164,4],["L",-68,-101],["Q",33,-145,130,-65],["L",202,6],["Q",270,20,272,95],["Z"]],shaded(0,0,260,140,p[0]),p[2],4);
        path([["M",-125,-1],["L",-51,-81],["Q",26,-110,105,-58],["L",154,-1],["Z"]],shaded(0,-50,150,60,p[1]),p[2],3);
        for(const x of [-161,161]){ellipse(x,100,58,58,p[2]);ellipse(x,100,34,34,p[1]);ellipse(x,100,13,13,p[3]);}
        ellipse(236,44,22,10,p[3]);
      }else if(type==="plant"){
        path([["M",-20,210],["Q",16,50,-10,-110],["L",15,-110],["Q",42,65,22,210],["Z"]],shaded(0,0,40,200,p[2]));
        for(let i=0;i<16;i++){const a=i*2.4,r=65+Math.sqrt(i)*31,x=Math.cos(a)*r,y=-85+Math.sin(a)*r*.58;
          ellipse(x,y,55,34,shaded(x,y,55,34,i%2?p[0]:p[1]),a*.3);}
      }else if(type==="furniture"){
        const chair=/sedia|panca/.test(s);
        for(const x of [-145,130]){
          path([["M",x,28],["L",x+27,28],["L",x+16,205],["L",x-3,205],["Z"]],p[2]);
          path([["M",x+55,0],["L",x+74,0],["L",x+70,153],["L",x+54,153],["Z"]],p[0]);
        }
        path([["M",-185,13],["L",-101,-45],["L",191,-45],["L",107,13],["Z"]],shaded(0,-10,180,60,p[1]),p[2],3);
        path([["M",-185,13],["L",107,13],["L",191,-45],["L",191,-22],["L",107,37],["L",-185,37],["Z"]],p[0],p[2],2);
        if(chair)path([["M",-100,-42],["L",-100,-165],["L",175,-165],["L",175,-42],["Z"]],shaded(0,-100,170,80,p[0]),p[2],4);
      }else if(type==="device"){
        const laptop=/laptop|portatile|computer/.test(s);
        path([["M",-155,-179],["L",155,-179],["Q",168,-179,168,-162],["L",168,laptop?35:175],["L",-168,laptop?35:175],["L",-168,-162],["Q",-168,-179,-155,-179],["Z"]],shaded(0,0,168,180,p[0]),p[2],4);
        ctx.fillStyle=gradient(-145,-150,145,30,[[0,p[1]],[.5,p[3]],[1,p[2]]]);ctx.fillRect(-145,-154,290,laptop?166:295);
        if(laptop){path([["M",-168,35],["L",168,35],["L",245,142],["L",-245,142],["Z"]],p[0],p[2],3);
          for(let i=0;i<8;i++){ctx.fillStyle=p[2];ctx.fillRect(-148+i*39,68,31,20);}}
      }else if(type==="lamp"){
        ellipse(0,195,120,23,p[2]);ctx.fillStyle=p[0];ctx.fillRect(-10,-50,20,245);
        path([["M",-100,-180],["L",100,-180],["L",155,-45],["Q",0,-13,-155,-45],["Z"]],shaded(0,-100,150,90,p[1]),p[2],3);
        ellipse(0,-45,151,16,p[3]);
      }else if(type==="creature"&&/\b(gatto|volpe|cane)\b/.test(s)){
        path([["M",-125,95],["C",-250,90,-255,-50,-192,-85],["C",-223,-8,-194,45,-112,48],["Z"]],shaded(-180,10,70,100,p[0]),p[2],3);
        for(const x of [-77,86]){
          ellipse(x,112,25,76,shaded(x,112,25,76,p[0]));
          ellipse(x+13,181,38,19,p[2]);
        }
        ellipse(-10,43,143,93,shaded(-10,43,143,93,p[0]));
        ellipse(83,-42,72,76,shaded(83,-42,72,76,p[1]));
        for(const x of [38,119]){
          path([["M",x-28,-91],["L",x-18,-158],["L",x+23,-100],["Z"]],p[0],p[2],3);
          path([["M",x-15,-105],["L",x-15,-137],["L",x+9,-105],["Z"]],p[3]);
        }
        for(const x of [57,108]){ellipse(x,-50,17,12,p[3]);ellipse(x+3,-50,4,10,p[2]);}
        ellipse(99,-20,32,20,p[1]);ellipse(115,-25,10,7,p[2]);
        for(const y of [-19,-10,0])path([["M",112,y],["Q",148,y-5,173,y+8]],null,p[2],2);
      }else{
        const robot=type==="robot",body=shaded(0,30,130,170,p[0]),head=shaded(0,-125,110,95,p[1]);
        for(const side of [-1,1]){
          const x=side*95,dy=Math.sin(phase+side)*18;
          ellipse(x,22+dy,30,89,body,side*-.3+(walk?Math.sin(phase)*side*.55:0));
          ellipse(side*60,160-dy,37,85,body,side*.1+(walk?-Math.sin(phase)*side*.55:0));
          ellipse(side*65,224-dy,51,22,p[2]);
        }
        ellipse(0,35,102,128,body);ellipse(0,50,59,78,shaded(0,50,60,78,p[1]));
        if(robot){ctx.fillStyle=p[3];for(let i=0;i<3;i++)ctx.fillRect(-30+i*22,20,12,15);}
        if(/drago|ali|volante/.test(s))for(const side of [-1,1])path([["M",side*65,0],["Q",side*195,-130,side*240,-130],["L",side*205,20],["Q",side*145,-12,side*70,55],["Z"]],p[1],p[2],4);
        ellipse(0,-132,105,91,head);
        for(const side of [-1,1]){ellipse(side*40,-143,32,36,p[2]);ellipse(side*40,-143,24,28,"#efe6cb");ellipse(side*40,-141,12,19,p[0]);ellipse(side*40-4,-150,5,6,"#fff8df");}
        path([["M",-31,-91],["Q",0,/trist/.test(s)?-108:-76,31,-91]],null,p[2],5);
      }
    }
    ctx.restore();
  }
  function inspect(context={}){
    const module=context.module,raw=context.text;
    let d;try{d=typeof raw==="string"?JSON.parse(raw):raw;}catch{}
    if(module==="Script"||typeof d==="string"){
      const text=typeof raw==="string"?raw:"",lines=text.split("\n").filter(x=>x.trim()).length;
      const functions=[...text.matchAll(/\b(?:function|def)\s+([A-Za-z_]\w*)/g)].map(m=>m[1]).slice(0,5);
      return {summary:"Il file contiene "+lines+" righe non vuote"+(functions.length?" e funzioni come "+functions.join(", "):"")+".",
        hint:lines>60?"Valuta di separare le funzioni con responsabilità diverse.":"Controlla i casi limite delle funzioni prima di aggiungere funzionalità."};
    }
    if(!d||typeof d!=="object")return {summary:"Non ricevo dati sufficienti per descrivere questo progetto.",hint:"Apri un modulo e seleziona un elemento."};
    if(Array.isArray(d.objects)){
      const selected=d.objects.find(o=>o.id===d.selected)||d.objects[0];
      const names=d.objects.slice(0,5).map(o=>o.name||o.kind).join(", ");
      const count=d.objects.length,keys=d.keyframes?.length||0;
      return {summary:"La scena contiene "+count+" oggetti"+(names?" tra cui "+names:"")+
        (selected?". È selezionato «"+selected.name+"»":"")+(keys?" e ci sono "+keys+" keyframe":"")+".",
        hint:!count?"Puoi iniziare definendo una forma principale.":keys===1?"Aggiungi un secondo keyframe per descrivere il movimento.":
          selected&&!selected.texture?"Per «"+selected.name+"» puoi provare un materiale o una texture coerente con la superficie.":"Controlla silhouette e illuminazione da più viste."};
    }
    if(Array.isArray(d.frames))return {summary:"L'animazione contiene "+d.frames.length+" fotogrammi a "+(d.fps||12)+" fps e "+(d.layers?.length||0)+" livelli.",
      hint:d.frames.length<3?"Aggiungi pose intermedie per controllare il movimento.":"Confronta primo e ultimo fotogramma se vuoi un ciclo continuo."};
    if(Array.isArray(d.layers))return {summary:"La tela misura "+(d.w||64)+" × "+(d.h||64)+" pixel e contiene "+d.layers.length+" livelli. Il livello attivo è "+(d.active??0)+".",
      hint:"Usa livelli separati per soggetto, sfondo e ombre quando vuoi modificarli indipendentemente."};
    if(Array.isArray(d.tracks)){
      const clips=d.tracks.reduce((n,t)=>n+(t.clips?.length||0),0);
      return {summary:"Il progetto contiene "+d.tracks.length+" tracce"+(module==="Video Editing"?" e "+clips+" clip":" a "+(d.bpm||110)+" BPM")+".",
        hint:module==="Video Editing"?"Controlla i tagli e il sincronismo dell'audio.":"Confronta il volume delle tracce ed evita picchi eccessivi."};
    }
    return {summary:"Il progetto è aperto in "+(module||"questo modulo")+".",hint:"Indicami l'elemento che vuoi analizzare."};
  }
  async function create(req){
    const s=norm(req.message),ref=req.context?.reference,type=kind(s)||(/\b(riferimento|reference|questo)\b/.test(s)?kind(norm((ref?.title||"")+" "+(ref?.description||""))):null),module=req.context?.module;
    if(/\b(storia|racconto|fiaba|favola|script|codice)\b/.test(s))return null;
    if(!type||!/^(?:crea|disegna|genera|realizza|costruisci|fammi|anima|vorrei creare|voglio creare)\b/.test(s)||
      /\b(?:come|spiega|non creare|non disegnare)\b/.test(s))return null;
    if(module==="Chat with ROB"){
      const flat=/disegna|illustrazion|immagine|design|2d|paesaggio/.test(s),anim=/anima/.test(s);
      const dest=anim?(/3d/.test(s)?["anim3d","Animation 3D"]:["anim2d","Animation 2D"]):flat?["design","Design"]:["modelling","Modelling"];
      return {reply:"Posso preparare una creazione procedurale in "+dest[1]+". Vuoi che apra il modulo?",expression:"thinking",
        navigationRequest:{type:dest[0],name:dest[1],fresh:false,message:req.message}};
    }
    if(!["Modelling","Design","Animation 2D","Animation 3D"].includes(module))return null;
    if(req.canEdit===false)return {reply:"Per preparare una proposta modificabile attiva Permetti Modifica e ripeti la richiesta.",expression:"thinking"};
    const d=read(req);if(!d)return {reply:"Non riesco a leggere il progetto attivo."};
    let reference=req.context?.reference,lookupNote="";
    if(C14.RobReferences && (!reference || /\b(?:internet|online|sul web|dal web)\b/.test(s))){
      const query=types.find(([k])=>k===type)?.[1].exec(s)?.[0];
      try{
        const found=query?(await C14.RobReferences.search(query))[0]:null;
        if(found){let colors=[];try{colors=await C14.RobReferences.palette(found.url);}catch{}
          reference={...found,palette:colors};lookupNote=" Ho usato i colori del riferimento Wikimedia quando disponibili. Controlla la fonte.";
        }else {
          const description=query?(await C14.RobReferences.descriptions(query))[0]:null;
          if(description){reference=description;lookupNote=" Ho trovato una descrizione su Wikipedia. La proposta usa le forme procedurali locali.";}
          else lookupNote=" Nessun riferimento online utilizzabile. Ho usato le forme locali.";
        }
      }catch{lookupNote=" La ricerca online non è riuscita; ho usato la palette locale.";}
    }
    const p=palette(type,s,reference),action=()=>[{type:"replace_document",data:d}];
    // Lascia al browser la possibilità di mostrare lo stato prima del lavoro.
    if(globalThis.setTimeout)await new Promise(r=>globalThis.setTimeout(r,25));
    if(module==="Modelling"||module==="Animation 3D"){
      if(!Array.isArray(d.objects))return null;
      if(module==="Animation 3D"&&d.keyframes?.length)
        return {reply:"La scena ha già keyframe. Per evitare di sovrascriverli, usa una nuova scena di animazione per questa proposta.",expression:"thinking"};
      const parts=makeParts(type,p,s);
      if(parts.length+d.objects.length>80)return {reply:"La scena non ha spazio per tutte le parti. Usa una nuova scena.",expression:"thinking"};
      const offset=d.objects.length?Math.max(...d.objects.map(o=>o.position?.[0]||0))+3:0;
      for(const o of parts)o.position[0]+=offset;
      d.objects.push(...parts);d.selected=parts[0].id;
      if(module==="Animation 3D"){
        const duration=clamp(d.duration||72,24,240),camera=d.camera||{yaw:.7,pitch:.42,zoom:62};
        const base=parts.map(o=>({id:o.id,position:[...o.position],rotation:[...o.rotation],scale:[...o.scale]}));
        d.duration=duration;d.time=0;d.easing="smooth";
        d.keyframes=Array.from({length:9},(_,i)=>{
          const a=i/8*2*Math.PI;
          return {time:Math.round(duration*i/8),camera:{...camera},objects:[
            ...d.objects.filter(o=>!parts.includes(o)).map(o=>({id:o.id,position:[...o.position],rotation:[...o.rotation],scale:[...o.scale]})),
            ...base.map(o=>{
              const position=[...o.position],rotation=[...o.rotation];
              if(/salta|salto|rimbalza/.test(s))position[1]+=Math.abs(Math.sin(a/2))*.8;
              else if(/cammina|camminata/.test(s)){position[0]+=Math.sin(a)*.12;position[1]+=Math.abs(Math.sin(a*2))*.09;
                const name=parts.find(x=>x.id===o.id)?.name||"",arm=/braccio|mano|spalla/i.test(name),leg=/gamba|piede|anca/i.test(name);
                if(arm||leg){
                  const side=o.position[0]<offset?-1:1,angle=Math.sin(a)*side*(arm?22:-18),r=angle*Math.PI/180;
                  const px=offset+side*(arm?.5:.23),py=arm?.34:-.56,dx=position[0]-px,dy=position[1]-py;
                  position[0]=px+dx*Math.cos(r)-dy*Math.sin(r);position[1]=py+dx*Math.sin(r)+dy*Math.cos(r);rotation[2]+=angle;
                }}
              else {rotation[1]+=Math.sin(a)*24;position[1]+=Math.sin(a)*.06;}
              return {...o,position,rotation};
            })]};
        });
      }
      return {reply:"Ho preparato una proposta 3D con "+parts.length+" parti modificabili"+
        (module==="Animation 3D"?" e nove keyframe.":" con superfici sagomate e materiali distinti.")+lookupNote,
        expression:"excited",referenceSource:reference?.source,referenceImage:reference?.url,referenceCredit:reference?.artist+" · "+reference?.license,preview:"Proposta ROB · "+type+" · "+parts.length+" parti",actions:action()};
    }
    if(typeof document==="undefined")return {reply:"Per disegnare serve il canvas del browser."};
    if(module==="Design"){
      if(!Array.isArray(d.layers)||d.layers.length>22)return {reply:"Servono due livelli liberi."};
      const empty=d.layers.every(l=>!l.png);
      if(empty&&d.w<=128&&d.h<=128){d.w=800;d.h=600;}
      const c=document.createElement("canvas");c.width=clamp(d.w||800,16,2048);c.height=clamp(d.h||600,16,2048);
      illustration(c.getContext("2d"),c.width,c.height,type,p,s,0,"backdrop");
      d.layers.push({name:"Sfondo ROB",visible:true,locked:false,opacity:1,png:c.toDataURL("image/png")});
      const subject=document.createElement("canvas");subject.width=c.width;subject.height=c.height;
      illustration(subject.getContext("2d"),subject.width,subject.height,type,p,s,0,"subject");
      d.layers.push({name:"Soggetto ROB",visible:true,locked:false,opacity:1,png:subject.toDataURL("image/png")});d.active=d.layers.length-1;
    }else{
      if(!Array.isArray(d.frames)||!Array.isArray(d.layers)||d.frames.length+12>60)return {reply:"Servono dodici fotogrammi liberi."};
      for(let i=0;i<12;i++){
        const c=document.createElement("canvas");c.width=clamp(d.w||480,16,1024);c.height=clamp(d.h||300,16,1024);
        illustration(c.getContext("2d"),c.width,c.height,type,p,s,i*Math.PI*2/12);
        const cells=d.layers.map(()=>"");cells[Math.max(0,Math.min(cells.length-1,d.activeLayer||0))]=c.toDataURL("image/png");
        d.frames.push({id:uid(),hold:1,cells});
        if(i%4===3&&globalThis.setTimeout)await new Promise(r=>globalThis.setTimeout(r,0));
      }
      d.activeFrame=d.frames.length-12;d.loop=true;d.loopStart=d.frames.length-11;d.loopEnd=d.frames.length;
    }
    return {reply:(module==="Design"?"Ho preparato un'illustrazione con forme, ombre e sfumature su un nuovo livello.":
      "Ho preparato un ciclo illustrato di dodici fotogrammi.")+lookupNote,referenceSource:reference?.source,referenceImage:reference?.url,referenceCredit:reference?.artist+" · "+reference?.license,expression:"excited",preview:"Proposta illustrata ROB",actions:action()};
  }
  function answerAnalysis(req){
    const s=norm(req.message).replace(/[?!.]+$/,"");
    if(!/^(?:cosa sto facendo|che cosa sto facendo|cosa vedi|cosa vedi nel progetto|analizza il progetto|analizza la scena|cosa contiene il progetto|come sta andando il progetto|dammi un consiglio sul progetto)$/.test(s))return null;
    const a=inspect(req.context);return {reply:a.summary+(req.context?.activity?" Ultima modifica rilevata. "+req.context.activity+".":"")+" Suggerimento di ROB. "+a.hint,expression:"focused"};
  }
  function activity(before,after,module){
    if(typeof before?.text==="string"&&typeof after?.text==="string"&&before.text!==after.text)return "hai modificato il testo";
    if(Array.isArray(after?.objects)){
      const old=new Map((before?.objects||[]).map(o=>[o.id,o]));
      if(after.objects.length!==old.size)return "hai cambiato il numero di oggetti nella scena";
      for(const o of after.objects){const a=old.get(o.id);if(!a)continue;
        if(JSON.stringify(a.position)!==JSON.stringify(o.position))return "hai spostato «"+o.name+"»";
        if(JSON.stringify(a.rotation)!==JSON.stringify(o.rotation))return "hai ruotato «"+o.name+"»";
        if(JSON.stringify(a.scale)!==JSON.stringify(o.scale))return "hai ridimensionato «"+o.name+"»";
        if(a.color!==o.color||a.material!==o.material||a.texture!==o.texture)return "hai cambiato l'aspetto di «"+o.name+"»";
      }
      if(before?.keyframes?.length!==after.keyframes?.length)return "hai cambiato i keyframe";
    }
    if(before?.frames?.length!==after?.frames?.length&&Array.isArray(after?.frames))return "hai cambiato i fotogrammi";
    if(before?.layers?.length!==after?.layers?.length&&Array.isArray(after?.layers))return "hai cambiato i livelli";
    if(Array.isArray(after?.tracks)&&JSON.stringify(before?.tracks)!==JSON.stringify(after.tracks))return "hai modificato le tracce";
    return module==="chat"?"":"hai aggiornato il progetto";
  }
  async function improve(req){
    const s=norm(req.message);
    if(!/^(?:migliora|rifinisci|rendi piu realistico|rendi piu realistica) (?:il progetto|il modello|la scena|il disegno|l animazione|l oggetto selezionato|il materiale)(?: selezionato)?[.!]?$/.test(s))return null;
    const module=req.context?.module;
    if(!["Modelling","Design","Animation 2D","Animation 3D","Soundtrack and Sounds","Video Editing"].includes(module))return null;
    if(req.canEdit===false)return {reply:"Attiva Permetti Modifica per preparare una proposta."};
    const d=read(req),action=()=>[{type:"replace_document",data:d}];
    if(!d)return {reply:"Non riesco a leggere il progetto."};
    if(module==="Animation 3D"&&Array.isArray(d.keyframes)){
      if(d.keyframes.length<2)return {reply:"Servono almeno due keyframe per rifinire l'interpolazione."};
      d.easing="smooth";return {reply:"Ho preparato un'interpolazione morbida tra i keyframe. Controlla se il movimento conserva il ritmo desiderato.",preview:"Interpolazione morbida",actions:action(),expression:"focused"};
    }
    if(module==="Soundtrack and Sounds"&&Array.isArray(d.tracks)){
      const active=d.tracks.filter(t=>!t.muted);
      if(!active.length)return {reply:"Non ci sono tracce attive da bilanciare."};
      const factor=Math.min(1,.85/active.reduce((a,t)=>a+Math.max(0,Number(t.volume??.7)),0));
      if(factor===1)return {reply:"I livelli hanno già margine secondo una stima prudente. Ascolta il mix per valutare il bilanciamento."};
      active.forEach(t=>t.volume=(t.volume??.7)*factor);
      return {reply:"Ho ridotto proporzionalmente i livelli delle tracce attive per lasciare margine nel mix.",preview:"Bilanciamento dei livelli",actions:action(),expression:"focused"};
    }
    if(module==="Design"&&Array.isArray(d.layers)){
      const layer=d.layers[d.active||0];
      if(!layer?.png||d.layers.length>=24)return {reply:"Seleziona un livello con un disegno e lascia spazio per una copia."};
      if(typeof document==="undefined")return {reply:"La rifinitura del disegno richiede il canvas del browser."};
      try{
        const image=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=layer.png;});
        const c=document.createElement("canvas");c.width=d.w;c.height=d.h;const x=c.getContext("2d");
        x.filter="contrast(1.08) saturate(1.06)";x.drawImage(image,0,0,c.width,c.height);
        d.layers.push({...layer,name:layer.name+" · rifinitura",locked:false,png:c.toDataURL("image/png")});d.active=d.layers.length-1;
        return {reply:"Ho preparato una copia del livello con contrasto e saturazione leggermente aumentati. Confrontala con l'originale.",preview:"Rifinitura su un nuovo livello",actions:action(),expression:"focused"};
      }catch{return {reply:"Non sono riuscito a leggere il livello selezionato."};}
    }
    if(module!=="Modelling")return {reply:inspect(req.context).hint+" Indicami la modifica precisa per preparare una proposta."};
    if(!Array.isArray(d.objects)||!d.objects.length)return {reply:"La scena non contiene oggetti da migliorare."};
    const selected=d.objects.find(o=>o.id===d.selected);
    if(!selected)return {reply:"Seleziona un oggetto della scena da rifinire."};
    selected.roughness=clamp((selected.roughness??50)-12,15,85);
    if(!selected.material||selected.material==="plasticine")selected.material="matte";
    selected.smooth=!!selected.mesh;
    if(selected.kind==="sphere"){selected.kind="mesh";selected.mesh=cache.sphere;selected.smooth=true;}
    d.camera||={yaw:.7,pitch:.5,zoom:54};d.camera.light=Math.max(65,d.camera.light||75);
    d.lights||=[];
    if(!d.lights.length)d.lights=[{id:uid(),name:"Luce principale",direction:[.45,.8,.5],intensity:.7},{id:uid(),name:"Riempimento",direction:[-.6,.3,.2],intensity:.25}];
    return {reply:"Ho preparato una rifinitura del materiale di «"+selected.name+"» e dell'illuminazione. Controlla l'effetto prima di applicare.",
      expression:"focused",preview:"Materiale e luci della scena rifiniti",actions:[{type:"replace_document",data:d}]};
  }
  return {create,inspect,answerAnalysis,improve,activity,makeParts,kind,illustration};
})();
