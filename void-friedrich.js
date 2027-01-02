/* Regole degli scacchi e modalità Sir. Friedrich. */
(function(root) {
  const opp = s => s === "w" ? "b" : "w";
  const inside = (r,c) => r>=0 && r<8 && c>=0 && c<8;
  const at = (r,c) => r*8+c;
  const types = ["p","n","b","r","q","k"];
  const glyph = {w:{p:"♙",n:"♘",b:"♗",r:"♖",q:"♕",k:"♔",a:"✣"},b:{p:"♟",n:"♞",b:"♝",r:"♜",q:"♛",k:"♚",a:"✣"}};
  const names = {p:"Pedone",n:"Cavallo",b:"Alfiere",r:"Torre",q:"Donna",k:"Re",a:"Amalgama"};
  const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
  const knights = [[1,2],[1,-2],[-1,2],[-1,-2],[2,1],[2,-1],[-2,1],[-2,-1]];
  function initial() {
    const b=Array(64).fill(null), back=["r","n","b","q","k","b","n","r"];
    for(let c=0;c<8;c++) for(const [side,r,pr] of [["w",7,6],["b",0,1]]) {
      b[at(r,c)]={side,type:back[c],moved:false}; b[at(pr,c)]={side,type:"p",moved:false};
    }
    return {b,turn:"w",ep:-1,half:0,grave:[],history:[],result:null};
  }
  function pseudo(s,i,attack=false) {
    const p=s.b[i]; if(!p)return [];
    const r=i>>3,c=i&7,out=[], kinds=p.type==="a"?p.parts:[p.type];
    function add(rr,cc,meta={}) {
      if(!inside(rr,cc))return false;
      const j=at(rr,cc),t=s.b[j];
      if(!t || t.side!==p.side) { if(attack || !t || t.type!=="k") out.push({from:i,to:j,...meta}); }
      return !t;
    }
    for(const kind of new Set(kinds)) {
      if(kind==="p") {
        const d=p.side==="w"?-1:1, rr=r+d;
        if(attack) { for(const dc of [-1,1]) if(inside(rr,c+dc)) out.push({from:i,to:at(rr,c+dc)}); continue; }
        if(inside(rr,c)&&!s.b[at(rr,c)]) {
          out.push({from:i,to:at(rr,c)});
          if(p.type==="p"&&!p.moved&&r===(p.side==="w"?6:1)&&!s.b[at(r+2*d,c)]) out.push({from:i,to:at(r+2*d,c),double:true});
        }
        for(const dc of [-1,1]) if(inside(rr,c+dc)) {
          const j=at(rr,c+dc),t=s.b[j];
          if(t&&t.side!==p.side&&t.type!=="k")out.push({from:i,to:j});
          else if(p.type==="p"&&j===s.ep&&s.b[at(r,c+dc)]?.type==="p"&&s.b[at(r,c+dc)]?.side!==p.side)out.push({from:i,to:j,ep:at(r,c+dc)});
        }
      } else if(kind==="n") { for(const [dr,dc] of knights) add(r+dr,c+dc); }
      else if(kind==="k") { for(const [dr,dc] of dirs) add(r+dr,c+dc); }
      else {
        const ds=kind==="b"?dirs.slice(4):kind==="r"?dirs.slice(0,4):dirs;
        for(const [dr,dc] of ds) for(let n=1;n<8;n++) if(!add(r+dr*n,c+dc*n))break;
      }
    }
    if(!attack&&p.type==="k"&&!p.moved&&i===(p.side==="w"?60:4)&&!check(s,p.side)) {
      const row=i>>3;
      for(const [rc,step] of [[7,1],[0,-1]]) {
        const rook=s.b[at(row,rc)];
        if(!rook||rook.side!==p.side||rook.type!=="r"||rook.moved)continue;
        let clear=true;for(let cc=(i&7)+step;cc!==rc;cc+=step)if(s.b[at(row,cc)])clear=false;
        if(clear&&!attacked(s, i+step,opp(p.side))&&!attacked(s,i+2*step,opp(p.side)))
          out.push({from:i,to:i+2*step,castle:[at(row,rc),i+step]});
      }
    }
    return out;
  }
  function attacked(s,i,by) {
    for(let j=0;j<64;j++)if(s.b[j]?.side===by&&pseudo(s,j,true).some(m=>m.to===i))return true;
    return false;
  }
  function check(s,side) {
    const k=s.b.findIndex(p=>p?.side===side&&p.type==="k");
    return k<0||attacked(s,k,opp(side));
  }
  function raw(s,m) {
    const b=s.b.slice(),p=b[m.from],cap=m.ep!==undefined?b[m.ep]:b[m.to];
    b[m.from]=null;if(m.ep!==undefined)b[m.ep]=null;
    const promotion=p.type==="p"&&((m.to>>3)===0||(m.to>>3)===7);
    b[m.to]={...p,moved:true,...(promotion?{type:m.promotion||"q"}:{})};
    if(m.castle){const [from,to]=m.castle;b[to]={...b[from],moved:true};b[from]=null;}
    return {...s,b,turn:opp(s.turn),ep:m.double?(m.from+m.to)/2:-1,half:cap||p.type==="p"?0:s.half+1};
  }
  function legal(s,from=null) {
    const out=[];
    for(let i=0;i<64;i++) if(s.b[i]?.side===s.turn&&(from===null||from===i)) {
      for(const m of pseudo(s,i)) {
        const choices=s.b[i].type==="p"&&[0,7].includes(m.to>>3)?["q","r","b","n"]:[null];
        for(const promotion of choices) {
          const move=promotion?{...m,promotion}:m;
          if(!check(raw(s,move),s.turn))out.push(move);
        }
      }
    }
    return out;
  }
  function key(s) {
    const rights=[60,63,56,4,7,0].map(i=>s.b[i]&&!s.b[i].moved?1:0).join("");
    return s.b.map(p=>p?p.side+p.type+(p.type==="a"?p.parts.join(""):""):"-").join("")+"|"+s.turn+"|"+rights+"|"+s.ep;
  }
  function play(s,m,recycle=false) {
    const cap=m.ep!==undefined?s.b[m.ep]:s.b[m.to],n=raw(s,m);
    delete n.notice;
    n.grave=s.grave.slice();
    if(recycle&&cap&&cap.type!=="k"&&cap.type!=="a") {
      n.grave.push({...cap});
      if(n.grave.length>=2) {
        const pair=n.grave.splice(0,2),side=cap.side;
        const parts=[...new Set(pair.flatMap(p=>p.type==="a"?p.parts:[p.type]))].filter(t=>t!=="k");
        const spots=[m.to,...Array.from({length:64},(_,i)=>i).filter(i=>side==="w"?i>=48:i<16)];
        for(const i of spots) if(!n.b[i]&&parts.length) {
          n.b[i]={side,type:"a",parts,moved:true};
          if(check(n,side)){n.b[i]=null;continue;}
          n.notice="Sir. Friedrich ricicla i pezzi: amalgama "+parts.map(t=>names[t]).join(" + ")+" per "+(side==="w"?"il Bianco":"il Nero")+".";
          break;
        }
      }
    }
    n.history=[...s.history,key(s)];
    const moves=legal(n);
    if(!moves.length)n.result=check(n,n.turn)?{winner:opp(n.turn),reason:"Scacco matto"}:{winner:null,reason:"Stallo"};
    else if(n.half>=100)n.result={winner:null,reason:"Regola delle 50 mosse"};
    else if(n.history.filter(k=>k===key(n)).length>=2)n.result={winner:null,reason:"Triplice ripetizione"};
    return n;
  }
  const val={p:100,n:320,b:330,r:500,q:900,k:0,a:650};
  function evaluate(s) {
    let score=0;
    for(let i=0;i<64;i++){const p=s.b[i];if(!p)continue;const center=7-Math.abs(3.5-(i>>3))-Math.abs(3.5-(i&7));
      score+=(p.side==="b"?1:-1)*((val[p.type]||0)+(p.type==="k"?0:center*3));}
    return score;
  }
  function choose(s) {
    const moves=legal(s); if(!moves.length)return null;
    let best=moves[0],high=-Infinity;
    for(const m of moves) {
      const n=raw(s,m),replies=legal(n); let v=evaluate(n);
      if(!replies.length)v=check(n,n.turn)?(s.turn==="b"?100000:-100000):0;
      else {
        let worst=s.turn==="b"?Infinity:-Infinity;
        for(const r of replies){const z=evaluate(raw(n,r));worst=s.turn==="b"?Math.min(worst,z):Math.max(worst,z);}
        v=worst;
      }
      v=(s.turn==="b"?v:-v)+Math.random()*1.5;
      if(v>high){high=v;best=m;}
    }
    return best;
  }
  root.FriedrichRules={initial,legal,play,check,choose,glyph,names,key,raw};
})(typeof globalThis!=="undefined"?globalThis:window);

(function(root) {
  function music() {
    let ctx=null,timer=null,master=null,step=0,next=0;
    function tone(f,t,d,vol,type,slide) {
      const o=ctx.createOscillator(),g=ctx.createGain(),filter=ctx.createBiquadFilter();
      o.type=type;o.frequency.setValueAtTime(f,t);
      if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
      filter.type="lowpass";filter.frequency.value=1700;
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+Math.min(.15,d/3));
      g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(filter);filter.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03);
      o.onended=()=>{o.disconnect();filter.disconnect();g.disconnect();};
    }
    function start() {
      const AC=root.AudioContext||root.webkitAudioContext;if(!AC)return false;
      if(!ctx)ctx=new AC();ctx.resume().catch(()=>{});
      if(timer)return true;
      master=ctx.createGain();master.gain.value=.45;master.connect(ctx.destination);
      next=ctx.currentTime+.06;step=0;
      const scale=[110,116.54,164.81,155.56,130.81,103.83,146.83,116.54];
      timer=setInterval(()=>{
        if(next<ctx.currentTime)next=ctx.currentTime+.04;
        while(next<ctx.currentTime+.6) {
          const n=scale[step%8],t=next;
          if(step%4===0){tone(n/2,t,1.3,.09,"sawtooth");tone(n/2+1.4,t,1.2,.045,"sine");}
          tone(n*(step%3===0?4:2),t,.42,.045,step%2?"triangle":"sine",n*1.95);
          if(step%5===0)tone(n*3,t,.65,.025,"triangle",n*2.7);
          next+=.36;step++;
        }
      },150);return true;
    }
    function stop(){if(timer)clearInterval(timer);timer=null;if(master){master.gain.setTargetAtTime(.0001,ctx.currentTime,.04);const old=master;setTimeout(()=>old.disconnect(),350);master=null;}}
    function close(){stop();if(ctx){ctx.close().catch(()=>{});ctx=null;}}
    return {start,stop,close};
  }
  root.FriedrichUI = {
    open(onFinish) {
      const R=root.FriedrichRules, sound=music();
      let state=R.initial(),selected=null,busy=false,closed=false,audio=false,finishSent=false;
      const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e;};
      const overlay=el("div");overlay.className="friedrich-overlay";
      const box=el("section");box.className="friedrich-box";overlay.append(box);
      const header=el("header"),title=el("h2","Sir. Friedrich"),close=el("button","Chiudi");
      const musicBtn=el("button","Musica: OFF");header.append(title,musicBtn,close);
      const status=el("p"),quote=el("p","Sir. Friedrich attende la tua prima mossa.");
      const board=el("div");board.className="friedrich-board";
      const info=el("p","Tasto destro su un pezzo per leggerne le abilità. Su schermo tattile usa il pulsante Dettagli.");
      const details=el("button","Dettagli pezzo"),detail=el("p");
      const promote=el("div");promote.className="friedrich-promote";
      box.append(header,status,board,quote,info,details,detail,promote);document.body.append(overlay);
      function describe(p){
        if(!p)return "Casella vuota.";
        return (p.side==="w"?"Bianco":"Nero")+" · "+R.names[p.type]+
          (p.type==="a"?" · abilità di "+p.parts.map(t=>R.names[t]).join(" + "):"");
      }
      function render(){
        if(closed)return;
        board.replaceChildren();
        const moves=selected===null?[]:R.legal(state,selected);
        for(let i=0;i<64;i++){
          const p=state.b[i],sq=el("button",p?R.glyph[p.side][p.type]:"");
          sq.className="friedrich-square "+(((i>>3)+(i&7))%2?"dark":"light")+(i===selected?" chosen":"")+(moves.some(m=>m.to===i)?" target":"");
          sq.title=describe(p);sq.setAttribute("aria-label",String.fromCharCode(97+(i&7))+(8-(i>>3))+" "+describe(p));
          sq.oncontextmenu=e=>{e.preventDefault();detail.textContent=describe(p);};
          sq.onclick=()=>click(i);board.append(sq);
        }
        status.textContent=state.result?state.result.reason+(state.result.winner?" · vince "+(state.result.winner==="w"?"il Bianco":"il Nero"):" · patta"):
          (state.turn==="w"?"Il tuo turno":"Turno di Sir. Friedrich")+(R.check(state,state.turn)?" · Scacco":"");
        if(state.result&&!finishSent){finishSent=true;onFinish?.(state.result.winner==="w"?1:state.result.winner==="b"?-1:0);}
      }
      function commit(m){
        if(closed)return;
        state=R.play(state,m,true);selected=null;promote.replaceChildren();
        if(state.notice)quote.textContent=state.notice;
        else quote.textContent=state.turn==="b"?"«Ogni pezzo ha ancora uno scopo.»":"Sir. Friedrich osserva la scacchiera.";
        render();
        if(!state.result&&state.turn==="b"){
          busy=true;setTimeout(()=>{
            if(closed)return;
            const m=R.choose(state);if(m)commit(m);busy=false;
          },300);
        }
      }
      function click(i){
        if(busy||state.result||state.turn!=="w"||promote.childElementCount)return;
        const p=state.b[i];
        if(p?.side==="w"){selected=i;detail.textContent=describe(p);render();return;}
        if(selected===null)return;
        const moves=R.legal(state,selected).filter(m=>m.to===i);
        if(moves.length>1){
          promote.append(el("span","Scegli la promozione "));
          for(const m of moves){const b=el("button",R.names[m.promotion]);b.onclick=()=>commit(m);promote.append(b);}
          const cancel=el("button","Annulla");cancel.onclick=()=>promote.replaceChildren();promote.append(cancel);
        }else if(moves.length)commit(moves[0]);
      }
      details.onclick=()=>{detail.textContent=describe(selected===null?null:state.b[selected]);};
      musicBtn.onclick=()=>{if(audio){sound.stop();audio=false;}else audio=sound.start();musicBtn.textContent="Musica: "+(audio?"ON":"OFF");};
      close.onclick=()=>{closed=true;sound.close();overlay.remove();};
      audio=sound.start();musicBtn.textContent="Musica: "+(audio?"ON":"OFF");
      render();
    }
  };
})(typeof globalThis!=="undefined"?globalThis:window);
