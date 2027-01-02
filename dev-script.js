/* Modulo Script: editor, errori in rosso, cerca/sostituisci, esempi, anteprima. */
(() => {
  const LANGS = { luau: ["Luau", "lua"], js: ["JavaScript", "js"], json: ["JSON", "json"], html: ["HTML", "html"], css: ["CSS", "css"], py: ["Python", "py"] };
  const KEYWORDS = {
    luau: "and break continue do else elseif end false for function if in local nil not or repeat return then true until while export type",
    js: "async await break case catch class const continue default delete do else export extends false finally for function if import in instanceof let new null of return static super switch this throw true try typeof undefined var void while yield",
    py: "and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield",
    json: "true false null", css: "", html: ""
  };
  const SNIPPETS = {
    luau: { "Giocatore entra": 'local Players = game:GetService("Players")\n\nPlayers.PlayerAdded:Connect(function(player)\n\tprint(player.Name .. " è entrato")\nend)\n', "Blocco che fa danno": 'local part = script.Parent\n\npart.Touched:Connect(function(hit)\n\tlocal humanoid = hit.Parent:FindFirstChildOfClass("Humanoid")\n\tif humanoid then\n\t\thumanoid:TakeDamage(10)\n\tend\nend)\n' },
    js: { "Click su un pulsante": 'const pulsante = document.createElement("button");\npulsante.textContent = "Premimi";\ndocument.body.append(pulsante);\n\npulsante.addEventListener("click", () => {\n  console.log("Cliccato");\n});\n', "Ciclo di gioco": "function loop(time) {\n  requestAnimationFrame(loop);\n}\nrequestAnimationFrame(loop);\n" },
    html: { "Pagina base": '<!DOCTYPE html>\n<html lang="it">\n<head>\n  <meta charset="UTF-8">\n  <title>Pagina</title>\n</head>\n<body>\n  <h1>Ciao</h1>\n</body>\n</html>\n' },
    css: { "Centra tutto": "body {\n  min-height: 100vh;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n" },
    json: { "Oggetto di gioco": '{\n  "nome": "Spada",\n  "danno": 10\n}\n' },
    py: { "Ciclo": "for i in range(10):\n    print(i)\n" }
  };

  function tokenize(text, lang) {
    const parts = {
      luau: [["com", /--\[(=*)\[[\s\S]*?(?:\]\1\]|$)|--[^\n]*/y], ["str", /\[(=*)\[[\s\S]*?(?:\]\2\]|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?/y]],
      js: [["com", /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y], ["str", /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?|`(?:\\.|[^`\\])*`?/y]],
      json: [["str", /"(?:\\.|[^"\\\n])*"?/y]],
      css: [["com", /\/\*[\s\S]*?(?:\*\/|$)/y], ["str", /"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y]],
      html: [["com", /<!--[\s\S]*?(?:-->|$)/y], ["tag", /<\/?[a-zA-Z][^\s/>]*|\/?>/y], ["str", /(?<==)(?:"[^"]*"|'[^']*')/y]],
      py: [["com", /#[^\n]*/y], ["str", /"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?/y]]
    }[lang].concat([["num", /\b\d+(?:\.\d+)?\b/y], ["word", /[\p{L}_$][\p{L}\p{N}_$]*/uy], ["space", /\s+/y]]);
    const regex = /\/(?![*\/])(?:\\.|\[(?:\\.|[^\]\\\n])*\]|[^\/\\\n])+\/[a-z]*/y;
    const keys = new Set(KEYWORDS[lang].split(" "));
    const out = [];
    let i = 0, line = 1, prev = "";
    while (i < text.length) {
      let type = "punct", value = text[i];
      const list = lang === "js" && text[i] === "/" && /^$|^[(,=:\[!&|?{};+*<>-]$|^return$/.test(prev) ? [...parts.slice(0, 1), ["str", regex], ...parts.slice(1)] : parts;
      for (const [t, re] of list) {
        re.lastIndex = i;
        const m = re.exec(text);
        if (m && m[0]) { type = t; value = m[0]; break; }
      }
      out.push({ type: type === "word" && keys.has(value) ? "key" : type, value, line });
      if (type !== "space" && type !== "com") prev = value;
      line += value.split("\n").length - 1; i += value.length;
    }
    return out;
  }

  function check(text, lang) {
    const tokens = tokenize(text, lang), issues = [];
    const add = (line, message, warn) => issues.push({ line, message, warn: !!warn });
    const code = tokens.filter(t => t.type !== "space" && t.type !== "com");
    if (lang === "json") {
      if (text.trim()) try { JSON.parse(text); } catch (e) {
        const lc = /line (\d+)/.exec(e.message), pos = /position (\d+)/.exec(e.message);
        add(lc ? +lc[1] : pos ? text.slice(0, +pos[1]).split("\n").length : text.trimEnd().split("\n").length, "JSON non valido: " + e.message);
      }
      return { tokens, issues };
    }
    if (lang === "html") {
      const voids = /^(area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr|p|li)$/i, stack = [];
      const clean = text.replace(/<!--[\s\S]*?-->|(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (m, open, n, body, close) => open ? open + body.replace(/[^\n]/g, " ") + close : m.replace(/[^\n]/g, " "));
      for (const m of clean.matchAll(/<(\/?)([a-zA-Z][\w-]*)(?:"[^"]*"|'[^']*'|[^'">])*?(\/?)>/g)) {
        const [, closing, name, self] = m, line = clean.slice(0, m.index).split("\n").length;
        if (voids.test(name) || self) continue;
        if (!closing) stack.push({ name: name.toLowerCase(), line });
        else if (stack.at(-1)?.name === name.toLowerCase()) stack.pop();
        else add(line, `</${name}> non corrisponde a nessun tag aperto`);
      }
      stack.forEach(t => add(t.line, `<${t.name}> non è mai chiuso`));
      return { tokens, issues };
    }
    for (const t of code) {
      if (t.type !== "str") continue;
      const q = t.value[0];
      if (`"'\``.includes(q) && (t.value.length < 2 || !t.value.endsWith(q))) add(t.line, "Stringa non chiusa");
    }
    const pairs = { ")": "(", "]": "[", "}": "{" }, stack = [];
    for (const t of code) {
      if (t.type !== "punct") continue;
      if ("([{".includes(t.value)) stack.push(t);
      else if (pairs[t.value]) { if (stack.at(-1)?.value === pairs[t.value]) stack.pop(); else add(t.line, `"${t.value}" di troppo o fuori posto`); }
    }
    stack.forEach(t => add(t.line, `"${t.value}" mai chiusa`));
    if (lang === "luau") {
      const blocks = [];
      code.forEach((t, i) => {
        if (t.type !== "key") return;
        const before = code[i - 1]?.value;
        if (t.value === "function" || t.value === "do" || t.value === "repeat" || (t.value === "if" && !/^(=|\(|,|\{|return|and|or|\.)$/.test(before || ""))) blocks.push(t);
        else if (t.value === "end") { if (!blocks.length || blocks.at(-1).value === "repeat") add(t.line, '"end" di troppo'); else blocks.pop(); }
        else if (t.value === "until") { if (blocks.at(-1)?.value === "repeat") blocks.pop(); else add(t.line, '"until" senza "repeat"'); }
      });
      blocks.forEach(t => add(t.line, `A "${t.value}" manca ${t.value === "repeat" ? '"until"' : '"end"'}`));
    }
    if (lang === "js" || lang === "luau") {
      const declare = lang === "js" ? ["const", "let", "var"] : ["local"];
      const used = tokens.filter(t => t.type !== "com").map(t => t.value).join("");
      code.forEach((t, i) => {
        if (!declare.includes(t.value)) return;
        let n = code[i + 1];
        if (n?.value === "function") n = code[i + 2];
        if (n?.type === "word" && !n.value.startsWith("_")) {
          const safe = n.value.replace(/\$/g, "\\$");
          if ((used.match(new RegExp(`(?<![\\p{L}\\p{N}_$])${safe}(?![\\p{L}\\p{N}_$])`, "gu")) || []).length === 1) add(n.line, `"${n.value}" non è mai usata`, true);
        }
      });
      if (lang === "js" && !issues.some(x => !x.warn) && !/\b(import|export|await)\b/.test(text)) {
        try { new Function(text); } catch (e) { if (e.name === "SyntaxError") add(0, "Errore di sintassi: " + e.message); }
      }
    }
    return { tokens, issues };
  }

  const MORE = {
    luau: { "Porta che si apre": 'local door = script.Parent\n\ndoor.ClickDetector.MouseClick:Connect(function()\n\tdoor.Transparency = 0.7\n\tdoor.CanCollide = false\n\ttask.wait(3)\n\tdoor.Transparency = 0\n\tdoor.CanCollide = true\nend)\n', "Monete (leaderstats)": 'game.Players.PlayerAdded:Connect(function(player)\n\tlocal stats = Instance.new("Folder")\n\tstats.Name = "leaderstats"\n\tstats.Parent = player\n\n\tlocal coins = Instance.new("IntValue")\n\tcoins.Name = "Monete"\n\tcoins.Parent = stats\nend)\n', "Teletrasporto": 'local pad = script.Parent\nlocal target = workspace.Arrivo\n\npad.Touched:Connect(function(hit)\n\tlocal character = hit.Parent\n\tif character:FindFirstChild("Humanoid") then\n\t\tcharacter:PivotTo(target.CFrame + Vector3.new(0, 4, 0))\n\tend\nend)\n', "Movimento fluido": 'local TweenService = game:GetService("TweenService")\nlocal part = script.Parent\n\nlocal info = TweenInfo.new(2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)\nTweenService:Create(part, info, { Position = part.Position + Vector3.new(0, 10, 0) }):Play()\n' },
    js: { "Timer": 'let secondi = 5;\nconst timer = setInterval(() => {\n  console.log(secondi);\n  secondi--;\n  if (secondi < 0) {\n    clearInterval(timer);\n    console.log("Via!");\n  }\n}, 500);\n', "Lista e ciclo": 'const armi = ["spada", "arco", "bastone"];\nfor (const arma of armi) {\n  console.log("Hai: " + arma);\n}\n', "Numero casuale": 'const dado = Math.floor(Math.random() * 6) + 1;\nconsole.log("Uscito " + dado);\n' },
    html: { "Gioco: clicca": '<h1 id="p">0</h1>\n<button id="b">Clicca!</button>\n<script>\n  let punti = 0;\n  document.getElementById("b").onclick = () => {\n    punti++;\n    document.getElementById("p").textContent = punti;\n  };\n</script>\n', "Gioco: quadrato che si muove": '<canvas id="c" width="300" height="200" style="border:2px solid"></canvas>\n<script>\n  const ctx = document.getElementById("c").getContext("2d");\n  let x = 0;\n  function loop() {\n    ctx.clearRect(0, 0, 300, 200);\n    ctx.fillRect(x, 80, 30, 30);\n    x = (x + 2) % 300;\n    requestAnimationFrame(loop);\n  }\n  loop();\n</script>\n' },
    css: { "Pulsante animato": "button {\n  padding: 12px 24px;\n  transition: transform 0.2s;\n}\nbutton:hover {\n  transform: scale(1.15);\n}\n" },
    py: { "Funzione": 'def saluta(nome):\n    return "Ciao " + nome\n\nprint(saluta("Rob"))\n' }
  };
  for (const k in MORE) Object.assign(SNIPPETS[k], MORE[k]);

  const GUIDE = [
    ["Regole comuni: leggere e verificare", "Ogni linguaggio ha regole proprie: separa dati, flusso, funzioni ed effetti. Prova gli esempi nel runtime indicato e confronta l’output atteso. Gli esempi Luau girano in Roblox Studio; HTML/CSS/JavaScript nell’anteprima; JSON nel validatore. Python si controlla qui ma richiede un interprete esterno per essere eseguito.", null],
    ["JavaScript: array, oggetti e metodi", "Usa map per trasformare, filter per selezionare e reduce per accumulare. Un array inizia dall’indice zero. Controlla tutti e tre i risultati nella console dell’anteprima.", ["js", 'const prezzi = [3, 5, 8];\nconst scontati = prezzi.map(p => p * 0.9);\nconst costosi = scontati.filter(p => p >= 5);\nconst totale = costosi.reduce((a, p) => a + p, 0);\nconsole.log("scontati", scontati);\nconsole.log("selezionati", costosi);\nconsole.log("totale", totale);\n']],
    ["JavaScript: DOM ed eventi", "Il DOM rappresenta la pagina. Seleziona un elemento, ascolta un evento e modifica textContent. Apri l’esempio nell’editor e prova il pulsante nell’anteprima.", ["html", '<button id="aggiungi">Aggiungi</button><p id="risultato">0</p>\n<script>\nlet n = 0;\ndocument.querySelector("#aggiungi").addEventListener("click", () => {\n  n += 1;\n  document.querySelector("#risultato").textContent = `Clic: ${n}`;\n});\n</script>\n']],
    ["HTML: struttura e accessibilità", "Usa titoli in ordine, label associate ai controlli e button per le azioni. Le immagini informative hanno un testo alt; quelle decorative usano alt vuoto. Controlla la pagina anche con Tab e Invio.", ["html", '<main><h1>Iscrizione</h1><label for="email">Email</label><input id="email" type="email" required><button type="button">Controlla</button><p role="status" aria-live="polite">In attesa</p></main>\n']],
    ["CSS: selettori e layout", "Una regola CSS ha un selettore e dichiarazioni. Il box model somma contenuto, padding e bordo. Flexbox dispone elementi lungo un asse; Grid usa righe e colonne.", ["html", '<style>\n* { box-sizing: border-box; }\n.card { display: grid; gap: 8px; padding: 12px; border: 2px solid #222; }\n.card button { justify-self: start; }\n</style>\n<section class="card"><strong>Risultato</strong><button>Prova</button></section>\n']],
    ["JSON: regole e validazione", "JSON ammette stringhe tra doppi apici, numeri, booleani, null, array e oggetti. Non ammette commenti o virgole finali. Scegli JSON per controllare la sintassi.", ["json", '{\n  "giocatore": { "nome": "Mina", "livello": 3 },\n  "obiettivi": ["mappa", "chiave"],\n  "completato": false\n}\n']],
    ["Luau: variabili", "Usa local quasi sempre. I commenti iniziano con --. Gli esempi Luau si provano in Roblox Studio (uno Script in ServerScriptService).", ["luau", 'local nome = "Rob"\nlocal vita = 100\nprint(nome, vita)\n']],
    ["Luau: if e cicli", "Ogni if, for, while e function finisce con end. Diverso si scrive ~=.", ["luau", 'for i = 1, 5 do\n\tif i ~= 3 then\n\t\tprint(i)\n\tend\nend\n']],
    ["Luau: funzioni ed eventi", "Una funzione si riusa. Gli eventi (come Touched) si collegano con :Connect. Lo script va dentro una Part.", ["luau", 'local part = script.Parent\n\nlocal function toccato(hit)\n\tprint("Toccato da " .. hit.Name)\nend\n\npart.Touched:Connect(toccato)\n']],
    ["JavaScript: variabili", "const se il valore non cambia, let se cambia. console.log mostra un messaggio.", ["js", 'const nome = "Rob";\nlet punti = 0;\npunti += 10;\nconsole.log(nome + ": " + punti);\n']],
    ["JavaScript: condizioni", "Per confrontare usa === e !==.", ["js", 'const vita = 0;\nif (vita === 0) {\n  console.log("Game over");\n} else {\n  console.log("Continua");\n}\n']],
    ["JavaScript: funzioni e cicli", "Una funzione riceve valori e restituisce un risultato con return.", ["js", 'function danno(base, moltiplicatore) {\n  return base * moltiplicatore;\n}\nfor (let i = 1; i <= 3; i++) {\n  console.log(danno(10, i));\n}\n']],
    ["HTML e CSS", "HTML decide cosa c'è nella pagina, CSS come appare. Ogni tag aperto va chiuso.", ["html", '<style>\n  h1 { color: purple; }\n</style>\n<h1>Titolo</h1>\n<p>Un paragrafo.</p>\n']],
    ["JSON", "Serve per salvare dati. Chiavi tra virgolette doppie, niente virgola finale.", ["json", '{\n  "livello": 3,\n  "oggetti": ["chiave", "mappa"]\n}\n']],
    ["Python", "I blocchi si fanno con i rientri, non con le parentesi. Qui si scrive e si controllano le parentesi, ma non si esegue.", ["py", 'for i in range(3):\n    print("Ciao", i)\n']]
  ];

  const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

  C14.modules.script = {
    init: () => ({ text: "", lang: "luau", name: "principale", others: [] }),
    help: [["＋","Nuovo file nel progetto"],["✎","Rinomina il file"],["🗑","Elimina il file"],["📘","How to script: regole ed esempi"],["📋","Copia il codice"],["⬇️","Scarica il file"],["▶","Esegui (JavaScript, HTML, CSS)"],["//","Commenta o scommenta le righe selezionate"],["A− A+","Testo più piccolo o più grande"],["⛶","Schermo intero"],["🔎","Mostra Cerca e Sostituisci"],["Ctrl+Spazio","Completa la parola"]],
    mount(root, data, commit, api) {
      root.innerHTML = `
        <div class="panel">
          <select class="files" aria-label="File"></select><button class="new" title="Nuovo file">＋</button><button class="ren" title="Rinomina">✎</button><button class="delf" title="Elimina file">🗑</button>
          <select class="lang" aria-label="Linguaggio">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v[0]}</option>`).join("")}</select>
          <select class="snip" aria-label="Esempi"></select>
        </div>
        <div class="panel">
          <button class="run" title="Esegui">▶</button><button class="how" title="How to script">📘 How to script</button>
          <button class="copy" title="Copia">📋</button><button class="file" title="Scarica file">⬇️</button><button class="cm" title="Commenta">//</button>
          <button class="minus" title="Testo più piccolo">A−</button><button class="plus" title="Testo più grande">A+</button><button class="full" title="Schermo intero">⛶</button><button class="sb" title="Cerca">🔎</button>
        </div>
        <div class="panel searchbar hidden">
          <input class="q" placeholder="Cerca"><input class="r" placeholder="Sostituisci con">
          <label><input type="checkbox" class="rx"> Regex</label>
          <button class="next">Trova</button><button class="one">Sostituisci</button><button class="allr">Tutti</button>
        </div>
        <div class="guidebox hidden"></div>
        <div class="editor"><div class="gutter"></div><div class="stage"><pre aria-hidden="true"></pre><textarea spellcheck="false" wrap="off" autocapitalize="off" autocomplete="off" aria-label="Codice"></textarea></div></div>
        <div class="status"></div><ul class="issues"></ul>
        <iframe class="preview hidden" sandbox="allow-scripts" title="Anteprima"></iframe><pre class="console hidden"></pre>`;
      const q = s => root.querySelector(s), area = q("textarea"), pre = q("pre"), gutter = q(".gutter");
      let lang = data.lang, found = [], name = data.name || "principale", others = data.others || [];
      const snapshot = () => ({ text: area.value, lang, name, others });
      const store = group => commit(snapshot(), group);

      function paint() {
        const { tokens, issues } = check(area.value, lang);
        const html = tokens.map(t => t.type === "space" ? t.value : t.value.split("\n").map(p => `<span class="t-${t.type}">${esc(p)}</span>`).join("\n")).join("");
        const level = n => issues.some(i => i.line === n && !i.warn) ? "bad" : issues.some(i => i.line === n) ? "warn" : "";
        const lines = html.split("\n");
        pre.innerHTML = lines.map((l, i) => `<div class="${level(i + 1)}">${l || " "}</div>`).join("");
        gutter.innerHTML = lines.map((l, i) => `<div class="${level(i + 1)}">${i + 1}</div>`).join("");
        found = issues;
        const errors = issues.filter(i => !i.warn).length;
        q(".status").textContent = `${lines.length} righe · ${errors} errori · ${issues.length - errors} avvisi`;
        q(".issues").replaceChildren(...issues.slice(0, 30).map(i => {
          const li = document.createElement("li");
          li.className = i.warn ? "warn" : "bad";
          li.textContent = (i.line ? `Riga ${i.line}: ` : "") + i.message;
          li.onclick = () => { const at = area.value.split("\n").slice(0, Math.max(i.line - 1, 0)).join("\n").length; area.focus(); area.setSelectionRange(at ? at + 1 : 0, at ? at + 1 : 0); };
          return li;
        }));
        sync();
      }
      function sync() { pre.scrollTop = gutter.scrollTop = area.scrollTop; pre.scrollLeft = area.scrollLeft; }
      function snippets() {
        q(".snip").replaceChildren(new Option("Esempi…", ""), ...Object.keys(SNIPPETS[lang]).map(k => new Option(k, k)));
        q(".run").classList.toggle("hidden", !["js", "html", "css"].includes(lang));
        q(".preview").classList.add("hidden"); q(".console").classList.add("hidden");
      }
      function set(text, group) { area.value = text; store(group); paint(); }
      function insert(text) { area.setRangeText(text, area.selectionStart, area.selectionEnd, "end"); store(); paint(); }
      function files() { q(".files").replaceChildren(...[name, ...others.map(o => o.name)].sort().map(n => new Option(n, n, false, n === name))); }
      function open(file, rest) { ({ name, lang } = file); others = rest; area.value = file.text; q(".lang").value = lang; files(); snippets(); paint(); store(); }
      const ask = value => { const n = prompt("Nome del file", value)?.trim(); if (!n) return null; if (n !== name && others.some(o => o.name === n)) { api.toast("Nome già usato"); return null; } return n; };
      q(".files").onchange = e => { const next = others.find(o => o.name === e.target.value); if (next) open(next, [...others.filter(o => o !== next), { name, lang, text: area.value }]); };
      q(".new").onclick = () => { const n = ask(""); if (n && n !== name) open({ name: n, lang, text: "" }, [...others, { name, lang, text: area.value }]); };
      q(".ren").onclick = () => { const n = ask(name); if (n) { name = n; files(); store(); } };
      q(".delf").onclick = () => { if (others.length && confirm(`Eliminare il file "${name}"?`)) open(others[0], others.slice(1)); };
      function update(d) { lang = d.lang; area.value = d.text; name = d.name || "principale"; others = d.others || []; files(); q(".lang").value = lang; snippets(); paint(); }

      area.oninput = () => { store("typing"); paint(); };
      area.onscroll = sync;
      area.onkeydown = e => {
        if (e.key === "Tab" && !e.shiftKey) { e.preventDefault(); insert(lang === "luau" ? "\t" : "  "); }
        else if (e.ctrlKey && e.code === "Space") {
          e.preventDefault();
          const part = area.value.slice(0, area.selectionStart).match(/[\p{L}_][\p{L}\p{N}_]*$/u)?.[0];
          const word = part && [...(area.value.match(/[\p{L}_][\p{L}\p{N}_]*/gu) || []), ...KEYWORDS[lang].split(" ")].find(w => w !== part && w.startsWith(part));
          if (word) insert(word.slice(part.length));
        }
        else if (e.key === "Enter" && !e.ctrlKey) {
          e.preventDefault();
          const line = area.value.slice(0, area.selectionStart).split("\n").pop();
          const more = /([{(\[:]|\b(then|do|else|repeat)|function\b[^)]*\))\s*$/.test(line) ? (lang === "luau" ? "\t" : "  ") : "";
          insert("\n" + line.match(/^\s*/)[0] + more);
        } else if (e.key === "Escape") area.blur();
      };
      q(".lang").onchange = e => { lang = e.target.value; store(); snippets(); paint(); };
      q(".snip").onchange = e => { if (e.target.value) insert(SNIPPETS[lang][e.target.value]); e.target.value = ""; };
      q(".copy").onclick = () => navigator.clipboard.writeText(area.value).then(() => api.toast("Copiato"), () => api.toast("Copia non permessa"));
      q(".file").onclick = () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(new Blob([area.value], { type: "text/plain" }));
        a.download = (api.title().replace(/[^\p{L}\p{N} _-]/gu, "") || "script") + "." + LANGS[lang][1];
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        if (found.some(i => !i.warn)) api.toast("Scaricato, ma ci sono ancora errori");
      };

      function pattern() {
        const text = q(".q").value;
        if (!text) return null;
        try { return new RegExp(q(".rx").checked ? text : text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"); }
        catch (e) { api.toast("Regex non valida"); return null; }
      }
      const replacement = () => q(".rx").checked ? q(".r").value : q(".r").value.replace(/\$/g, "$$$$");
      function find() {
        const re = pattern();
        if (!re) return;
        re.lastIndex = area.selectionEnd;
        let m = re.exec(area.value);
        if (!m) { re.lastIndex = 0; m = re.exec(area.value); }
        if (!m) return api.toast("Non trovato");
        area.focus(); area.setSelectionRange(m.index, m.index + m[0].length);
      }
      q(".next").onclick = find;
      q(".sb").onclick = () => q(".searchbar").classList.toggle("hidden");
      let size = C14.Store.read("font", 14);
      const font = d => { size = Math.max(10, Math.min(28, size + d)); C14.Store.write("font", size); q(".editor").style.setProperty("--fs", size + "px"); paint(); };
      q(".minus").onclick = () => font(-1); q(".plus").onclick = () => font(1); font(0);
      q(".full").onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else q(".editor").requestFullscreen?.().catch(() => api.toast("Schermo intero non disponibile")); };
      q(".cm").onclick = () => {
        const mark = { luau: "-- ", js: "// ", py: "# " }[lang];
        if (!mark) return api.toast("Commento rapido solo per Luau, JavaScript e Python");
        const v = area.value, a = v.lastIndexOf("\n", area.selectionStart - 1) + 1, e = v.indexOf("\n", area.selectionEnd), b = e < 0 ? v.length : e;
        const lines = v.slice(a, b).split("\n"), off = lines.every(l => !l.trim() || l.trimStart().startsWith(mark.trim()));
        const esc2 = mark.trim().replace(/[\/\-#]/g, "\\$&");
        area.setSelectionRange(a, b);
        insert(lines.map(l => off ? l.replace(new RegExp("^(\\s*)" + esc2 + " ?"), "$1") : mark + l).join("\n"));
        area.setSelectionRange(a, area.selectionStart);
      };
      q(".how").onclick = () => {
        const box=q(".guidebox"); box.classList.remove("hidden");
        const head=document.createElement("div"); head.className="guidehead";
        const back=document.createElement("button"); back.textContent="← Torna all’editor"; back.onclick=()=>box.classList.add("hidden");
        const title=document.createElement("h2"); title.textContent="How to script · guida"; head.append(back,title);
        const select=document.createElement("select"); select.setAttribute("aria-label","Scegli linguaggio");
        [["","Scegli un linguaggio"],["Tutti","Tutti gli argomenti"],["Luau","Luau"],["JavaScript","JavaScript"],["HTML","HTML e CSS"],["JSON","JSON"],["Python","Python"]].forEach(([v,t])=>select.add(new Option(t,v)));
        const toc=document.createElement("nav"); toc.className="guideindex"; toc.setAttribute("aria-label","Indice delle regole");
        const body=document.createElement("div"); body.className="guidecontent";
        function render(filter="") { toc.replaceChildren(); body.replaceChildren(); GUIDE.forEach(([t,desc,example],i)=>{if(filter && filter!=="Tutti" && !t.startsWith(filter) && !(filter==="HTML" && t.startsWith("CSS")))return;
          const link=document.createElement("a"); link.href=`#guide-${i}`; link.textContent=t; toc.append(link);
          const d=document.createElement("details"); d.id=`guide-${i}`; d.open=true; const h=document.createElement("summary"),p=document.createElement("p"); h.textContent=t;p.textContent=desc;d.append(h,p);
          if(example){const code=document.createElement("pre"),b=document.createElement("button"),check=document.createElement("p");code.textContent=example[1];b.textContent="Apri esempio nell’editor";
            check.className="expected";check.textContent=example[0]==="js"?"Verifica: premi Esegui e leggi i risultati nella console.":example[0]==="html"?"Verifica: premi Esegui e prova i controlli nell’anteprima.":example[0]==="luau"?"Verifica in Roblox Studio e controlla Output o il comportamento in Play.":example[0]==="json"?"Verifica scegliendo JSON: il validatore deve segnalare zero errori.":"Verifica la sintassi qui, poi esegui con Python per controllare l’output.";
            b.onclick=()=>{let n=t,i=2;while(n===name||others.some(o=>o.name===n))n=t+" "+i++;open({name:n,lang:example[0],text:example[1]},[...others,{name,lang,text:area.value}]);box.classList.add("hidden");}; d.append(code,check,b); } body.append(d); }); }
        select.onchange=()=>render(select.value); render(); box.replaceChildren(head,select,toc,body);
      };
      q(".one").onclick = () => {
        const re = pattern();
        if (!re) return;
        const sel = area.value.slice(area.selectionStart, area.selectionEnd), m = sel.match(new RegExp(re.source));
        if (m && m[0] === sel && sel) insert(sel.replace(new RegExp(re.source), replacement()));
        find();
      };
      q(".allr").onclick = () => { const re = pattern(); if (re) set(area.value.replace(re, replacement())); };

      q(".run").onclick = () => {
        const out = q(".console"), frame = q(".preview"), code = area.value;
        out.textContent = ""; out.classList.remove("hidden"); frame.classList.remove("hidden");
        const lit = JSON.stringify(code).replace(/</g, "\\u003c");
        const bridge = `<script>const send=a=>parent.postMessage({c14:a.map(String).join(" ")},"*");console.log=console.warn=console.error=(...a)=>send(a);onerror=(m,s,l)=>send([m+" (riga "+l+")"]);<\/script>`;
        frame.srcdoc = bridge + (lang === "html" ? code : lang === "css" ? `<style>${code}</style><h1>Titolo</h1><p>Testo di prova</p><button>Pulsante</button>` : `<body><script>const s=document.createElement("script");s.textContent=${lit};document.body.append(s)<\/script>`);
      };
      const listen = e => {
        if (!root.contains(area)) return removeEventListener("message", listen);
        if (e.source === q(".preview").contentWindow && e.data?.c14 !== undefined) q(".console").textContent += e.data.c14 + "\n";
      };
      addEventListener("message", listen);
      update(data);
      return {
        update, editable: true, pasteText: true, textEditor: true,
        context: () => area.value,
        importText(text, name) {
          const ext = name.split(".").pop().toLowerCase();
          const next = ext === "luau" ? "luau" : Object.keys(LANGS).find(k => LANGS[k][1] === ext) || lang;
          const d = { ...snapshot(), text, lang: next }; commit(d); update(d);
        }
      };
    }
  };
})();
