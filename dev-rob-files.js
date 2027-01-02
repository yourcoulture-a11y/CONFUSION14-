/* Legge solo file scelti esplicitamente dall'utente. Non esegue codice. */
window.C14=window.C14||{};
C14.RobFiles=(()=>{
  let current=null;
  function lint(source,filename="script.luau"){
    const js=/\.(?:js|ts|json|css|html)$/i.test(filename);
    const errors=[],stack=[];let i=0,line=1;
    const advance=()=>{if(source[i++]==="\n")line++;};
    while(i<source.length){
      const c=source[i],next=source[i+1];
      if(js&&c==="/"&&next==="/"){while(i<source.length&&source[i]!=="\n")advance();continue;}
      if(js&&c==="/"&&next==="*"){
        const start=line;advance();advance();
        while(i<source.length&&!source.startsWith("*/",i))advance();
        if(i===source.length){errors.push("Riga "+start+" commento non chiuso.");break;}
        advance();advance();continue;
      }
      if(!js&&c==="-"&&next==="-"){
        const long=source.slice(i+2).match(/^\[(=*)\[/);
        if(long){const end="]"+long[1]+"]";for(let n=0;n<2+long[0].length;n++)advance();
          while(i<source.length&&!source.startsWith(end,i))advance();
          if(i===source.length){errors.push("Commento lungo non chiuso alla fine del file.");break;}
          for(let n=0;n<end.length;n++)advance();
        }else while(i<source.length&&source[i]!=="\n")advance();
        continue;
      }
      if(c==='"'||c==="'"||c==="\x60"){
        const start=line,quote=c;advance();let closed=false;
        while(i<source.length){if(source[i]==="\\"){advance();if(i<source.length)advance();}
          else if(source[i]===quote){advance();closed=true;break;}
          else if(source[i]==="\n"&&quote!=="\x60")break;else advance();}
        if(!closed)errors.push("Riga "+start+" stringa non chiusa.");
        continue;
      }
      const long=!js&&c==="["&&source.slice(i).match(/^\[(=*)\[/);
      if(long){const start=line,end="]"+long[1]+"]";for(let n=0;n<long[0].length;n++)advance();
        while(i<source.length&&!source.startsWith(end,i))advance();
        if(i===source.length){errors.push("Riga "+start+" stringa lunga non chiusa.");break;}
        for(let n=0;n<end.length;n++)advance();continue;}
      if("({[".includes(c))stack.push({c,line});
      else if(")}]".includes(c)){
        const expected={")":"(", "}":"{", "]":"["}[c],top=stack.pop();
        if(!top||top.c!==expected)errors.push("Riga "+line+" delimitatore "+c+" senza apertura corrispondente.");
      }
      advance();
    }
    for(const x of stack)errors.push("Riga "+x.line+" delimitatore "+x.c+" non chiuso.");
    return errors.slice(0,20);
  }
  function answer(message){
    if(current&&/^(?:analizza|controlla|trova errori nel) il file selezionato/i.test(message)){
      const errors=lint(current.text,current.name);
      return {reply:current.name+" · "+current.text.split("\n").length+" righe. "+(errors.length?errors.join("\n"):"Nessun errore di delimitatori o stringhe rilevato.")+" Il controllo è lessicale, non esegue Luau e non rileva tutti gli errori.",expression:"focused"};
    }
    const q=message.toLowerCase();
    if(!/\bluau\b/.test(q)||!/(spieg|come|cos|impar|esemp|regol|tipi|funzion)/.test(q))return null;
    const topics=[
      [/tipo|type|annotaz/, "Luau permette annotazioni come local speed: number = 16. Usa il type checker di Studio per verificare i tipi."],
      [/evento|connect|touched/, "Un evento si collega con signal:Connect(function(...) ... end). Touched può scattare più volte, quindi valuta un debounce."],
      [/tabell|array/, "Le tabelle sono indicizzate da 1 per le sequenze. Usa ipairs per percorrerle in ordine e pairs per le chiavi generiche."],
      [/server|client|remote/, "Uno Script sul server verifica le richieste dei client. Un RemoteEvent trasporta dati, che il server deve validare."],
      [/funzion/, "Definisci local function somma(a: number, b: number): number return a + b end. Le variabili local hanno ambito lessicale."],
      [/ciclo|for|while/, "for i = 1, 5 do ... end ripete il blocco cinque volte. Nei while prevedi una condizione di uscita e task.wait quando opportuno."]
    ];
    const t=topics.find(([re])=>re.test(q));
    return {reply:t?t[1]:"Luau è il linguaggio di scripting di Roblox. Posso spiegare variabili local, funzioni, tabelle, tipi, eventi, cicli e comunicazione client-server. Chiedimi un argomento o seleziona un file per un controllo lessicale.",expression:"focused"};
  }
  function setup(){
    const msg=document.getElementById("msg"),send=document.getElementById("send");if(!msg||!send)return;
    const input=document.createElement("input"),button=document.createElement("button");
    input.type="file";input.accept=".lua,.luau,.js,.ts,.json,.html,.css,.txt";input.hidden=true;
    button.type="button";button.textContent="Analizza file";button.onclick=()=>input.click();
    send.after(button,input);
    input.onchange=async()=>{const f=input.files[0];input.value="";if(!f)return;
      if(f.size>1000000){alert("Scegli un file fino a 1 MB.");return;}
      try{current={name:f.name,text:await f.text()};msg.value="Analizza il file selezionato";send.click();}
      catch{alert("Impossibile leggere il file.");}};
  }
  return {lint,answer,setup};
})();
