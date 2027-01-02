/* Modelli locali di codice verificabili e nuove domande per ROB. */
window.C14 = window.C14 || {};
C14.RobTools = (() => {
  const templates = [
    [/checkpoint|punto di controllo/, "Checkpoint", "Script nella Part del checkpoint", [
      'local Players = game:GetService("Players")',
      'local checkpoint = script.Parent',
      'checkpoint.Touched:Connect(function(hit)',
      '  local character = hit:FindFirstAncestorOfClass("Model")',
      '  local player = character and Players:GetPlayerFromCharacter(character)',
      '  if player then player:SetAttribute("Checkpoint", checkpoint.CFrame) end',
      'end)'
    ], "Il checkpoint salva il CFrame come attributo del giocatore. Per il respawn leggi l'attributo in CharacterAdded."],
    [/respawn|rinascita/, "Respawn", "Script in ServerScriptService", [
      'local Players = game:GetService("Players")',
      'local function setup(player)',
      '  player.CharacterAdded:Connect(function(character)',
      '    local cf = player:GetAttribute("Checkpoint")',
      '    if typeof(cf) == "CFrame" then character:PivotTo(cf + Vector3.new(0, 4, 0)) end',
      '  end)',
      'end',
      'Players.PlayerAdded:Connect(setup)',
      'for _, player in Players:GetPlayers() do setup(player) end'
    ], "Ripristina il checkpoint salvato come attributo CFrame."],
    [/moneta|collezionabile|coin/, "Moneta", "Script nella Part della moneta", [
      'local Players = game:GetService("Players")',
      'local coin = script.Parent',
      'local taken = false',
      'coin.Touched:Connect(function(hit)',
      '  local model = hit:FindFirstAncestorOfClass("Model")',
      '  local player = model and Players:GetPlayerFromCharacter(model)',
      '  if not player or taken then return end',
      '  taken = true',
      '  player:SetAttribute("Coins", (player:GetAttribute("Coins") or 0) + 1)',
      '  coin:Destroy()',
      'end)'
    ], "Aggiunge una moneta al giocatore una sola volta e rimuove la Part."],
    [/leaderstat|classifica|punteggio/, "Classifica", "Script in ServerScriptService", [
      'local Players = game:GetService("Players")',
      'local function setup(player)',
      '  local stats = Instance.new("Folder")',
      '  stats.Name = "leaderstats"',
      '  stats.Parent = player',
      '  local points = Instance.new("IntValue")',
      '  points.Name = "Punti"',
      '  points.Value = 0',
      '  points.Parent = stats',
      'end',
      'Players.PlayerAdded:Connect(setup)',
      'for _, player in Players:GetPlayers() do setup(player) end'
    ], "Crea la classifica visibile dei punti. Non salva i dati tra sessioni."],
    [/piattaforma.*(mobile|muove)|moving platform/, "Piattaforma mobile", "Script nella Part ancorata", [
      'local TweenService = game:GetService("TweenService")',
      'local part = script.Parent',
      'part.Anchored = true',
      'local start = part.CFrame',
      'local info = TweenInfo.new(3, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true)',
      'TweenService:Create(part, info, {CFrame = start + Vector3.new(0, 0, 20)}):Play()'
    ], "Anima la piattaforma avanti e indietro lungo Z."],
    [/ruota|rotante|rotazione/, "Rotazione", "Script nella Part ancorata", [
      'local RunService = game:GetService("RunService")',
      'local part = script.Parent',
      'RunService.Heartbeat:Connect(function(dt)',
      '  part.CFrame *= CFrame.Angles(0, math.rad(45) * dt, 0)',
      'end)'
    ], "Ruota la Part di 45 gradi al secondo attorno a Y."],
    [/luce|lampada|lampadina/, "Luce", "Script nella Part", [
      'local part = script.Parent',
      'local light = Instance.new("PointLight")',
      'light.Brightness = 2',
      'light.Range = 16',
      'light.Parent = part',
      'while true do',
      '  light.Enabled = not light.Enabled',
      '  task.wait(2)',
      'end'
    ], "Crea una luce che si accende e si spegne ogni due secondi."],
    [/proximityprompt|interazione|interagire|\bprompt\b/, "Interazione", "Script nella Part", [
      'local part = script.Parent',
      'local prompt = Instance.new("ProximityPrompt")',
      'prompt.ActionText = "Interagisci"',
      'prompt.Parent = part',
      'prompt.Triggered:Connect(function(player)',
      '  player:SetAttribute("Interazione", (player:GetAttribute("Interazione") or 0) + 1)',
      'end)'
    ], "Aggiunge un'interazione che incrementa un attributo del giocatore."],
    [/cura|guarisc|heal/, "Cura", "Script nella Part", [
      'local part = script.Parent',
      'local cooldown = {}',
      'part.Touched:Connect(function(hit)',
      '  local model = hit:FindFirstAncestorOfClass("Model")',
      '  local humanoid = model and model:FindFirstChildOfClass("Humanoid")',
      '  if not humanoid or cooldown[humanoid] then return end',
      '  cooldown[humanoid] = true',
      '  humanoid.Health = math.min(humanoid.MaxHealth, humanoid.Health + 20)',
      '  task.delay(2, function() cooldown[humanoid] = nil end)',
      'end)'
    ], "Ripristina 20 punti salute con due secondi di attesa per personaggio."],
    [/conto alla rovescia|timer|cronometro/, "Timer", "Script in ServerScriptService", [
      'local seconds = 30',
      'while seconds > 0 do',
      '  workspace:SetAttribute("SecondsLeft", seconds)',
      '  task.wait(1)',
      '  seconds -= 1',
      'end',
      'workspace:SetAttribute("SecondsLeft", 0)'
    ], "Aggiorna SecondsLeft su Workspace ogni secondo. Una GUI può leggere l'attributo."],
    [/porta.*(tocca|tocco|contatto|apr)|apri.*porta/, "Porta", "Script nella Part della porta", [
      'local door = script.Parent',
      'local busy = false',
      'door.Touched:Connect(function(hit)',
      '  local model = hit:FindFirstAncestorOfClass("Model")',
      '  if busy or not model or not model:FindFirstChildOfClass("Humanoid") then return end',
      '  busy = true',
      '  door.CanCollide = false',
      '  door.Transparency = 0.65',
      '  task.wait(2)',
      '  door.CanCollide = true',
      '  door.Transparency = 0',
      '  busy = false',
      'end)'
    ], "Apre la porta al contatto con un personaggio per due secondi."]
  ];
  const web = {
    js: [
      [/timer|conto alla rovescia/, 'let secondi = 10;\nconst timer = setInterval(() => {\n  console.log(secondi);\n  if (--secondi < 0) clearInterval(timer);\n}, 1000);\n'],
      [/pulsante|click/, 'const button = document.createElement("button");\nbutton.textContent = "Premi";\ndocument.body.append(button);\nbutton.addEventListener("click", () => {\n  button.textContent = "Premuto";\n});\n']
    ],
    py: [
      [/lista|media/, 'numeri = [4, 7, 9]\nmedia = sum(numeri) / len(numeri) if numeri else 0\nprint(media)\n'],
      [/conto alla rovescia|timer/, 'import time\n\nfor secondi in range(10, -1, -1):\n    print(secondi)\n    time.sleep(1)\n']
    ],
    html: [
      [/pagina|sito/, '<!DOCTYPE html>\n<html lang="it">\n<head>\n  <meta charset="utf-8">\n  <title>Pagina</title>\n</head>\n<body>\n  <h1>Benvenuto</h1>\n</body>\n</html>\n'],
      [/form|modulo/, '<form>\n  <label>Nome <input name="nome" required></label>\n  <button type="submit">Invia</button>\n</form>\n']
    ],
    css: [
      [/centra|centrato/, '.contenitore {\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n}\n'],
      [/pulsante|button/, 'button {\n  background: #2459a6;\n  color: white;\n  padding: .6rem 1rem;\n  border: 0;\n  border-radius: .5rem;\n}\nbutton:hover { background: #183e78; }\n']
    ]
  };
  function match(req) {
    const m=String(req.message||"").toLowerCase(),ctx=req.context||{};
    if(ctx.module==="Script" && /^(come|spiegami|a cosa serve)/.test(m)) {
      const t=templates.find(([re])=>re.test(m));
      if(t)return {reply:t[1]+". "+t[4]+" Posizione consigliata: "+t[2]+". Puoi chiedermi di preparare il codice in un file Luau vuoto."};
    }
    if(ctx.module!=="Script"||!/^(crea|scrivi|genera|aggiungi|fammi|prepara|voglio|vorrei)\b/.test(m))return null;
    const lang=String(ctx.language||"").toLowerCase();
    let title,code,placement,explanation;
    if(lang!=="luau"&&/\bluau\b/.test(m))return {reply:"Seleziona Luau nel menu del linguaggio e apri un file vuoto per preparare questo esempio."};
    if(lang==="luau"){
      const t=templates.find(([re])=>re.test(m));if(!t)return null;
      [,title,placement]=t;code=t[3].join("\n")+"\n";explanation=t[4];
    }else if(web[lang]){
      const t=web[lang].find(([re])=>re.test(m));if(!t)return null;
      title=lang.toUpperCase();code=t[1];explanation="Esempio per il linguaggio selezionato.";
    }else return null;
    if(String(ctx.text||"").trim())return {reply:"Il file contiene già codice. Apri un file vuoto prima di creare questo esempio."};
    return {reply:"Ho preparato "+title+". "+(placement?"Posizione consigliata: "+placement+". ":"")+explanation,
      expression:"focused",preview:"Proposta "+title+"\n"+(placement||"File attivo"),
      actions:[{type:"replace_range",start:0,end:String(ctx.text||"").length,text:code}]};
  }
  const more = {
    script: [
      ["crea un checkpoint luau","checkpoint"],["crea uno script per una moneta luau","coin"],
      ["crea una piattaforma mobile luau","platform"],["crea un timer luau","timer"],
      ["crea una luce luau","light"],["crea uno script di rotazione luau","rotate"],
      ["crea un sistema di punteggio luau","score"],["crea una cura luau","heal"],
      ["crea una interazione luau","prompt"],["crea uno script di respawn luau","respawn"]
    ],
    design: [["Come preparo una silhouette?","Disegna su un livello separato usando una tinta piena. Disattiva lo sfondo per controllare i bordi."],["Come uso la griglia di deformazione?","Seleziona un'immagine, premi Deforma a griglia e trascina i nodi. Fissa quando hai finito."]],
    modelling: [["Come costruisco una scena con primitive?","Combina cubi, sfere e cilindri. Regola posizione e scala di ogni oggetto."],["Come rendo opaco un materiale?","Seleziona l'oggetto e regola la rugosità nelle proprietà del materiale."]],
    anim2d: [["Come faccio un'anticipazione?","Prima del movimento principale aggiungi un frame in cui il soggetto si prepara. Controlla la sequenza con onion skin."],["Come faccio un movimento ciclico?","Ripeti la posa iniziale alla fine e attiva il ciclo."]],
    anim3d: [["Come rallento una rotazione?","Aumenta la distanza temporale tra il primo e l'ultimo keyframe della rotazione."],["Come faccio un movimento lineare?","Registra due pose e scegli interpolazione lineare."]],
    sound: [["Come creo un effetto vento?", "Crea una traccia di effetto e scegli rumore con frequenza discendente. Puoi chiedermi di creare un effetto vento."],["Come faccio una melodia triste?","Prova una scala minore, un tempo lento e note sostenute. Posso preparare una base con melodia, basso e armonia."]],
    video: [["Come regolo l'opacità di una clip?","Seleziona la clip e modifica Opacità nelle proprietà."],["Come metto due titoli?","Crea due titoli e regola il tempo iniziale di ciascuno nella timeline."]],
    chat: [["Come posso lavorare con te su uno script?","Chiedimi di aprire Script. Dopo il consenso apri un file vuoto e chiedi un esempio, come un checkpoint Luau."],["Sai creare un checkpoint?","In Script posso preparare un esempio Luau che salva il CFrame del checkpoint sul giocatore. Per il respawn serve anche uno script dedicato."]]
  };
  for(const [type,rows] of Object.entries(more)){
    const list=C14.RobPrompts.list(type);
    if(type==="script")for(const [q] of rows)list.push([q,"script_tool"]);
    else list.push(...rows);
  }
  return {match};
})();
