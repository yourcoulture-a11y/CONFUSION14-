/* Hub, barra comune, "Tue creazioni" e pannello ROB. */
(() => {
  const { Store, Rob } = C14;
  const $ = id => document.getElementById(id);
  const MODULES = [
    ["script", "Script", "Scrivi, prova, correggi", "#90caf9"],
    ["modelling", "Modelling", "Dai forma alle idee", "#ffcc80"],
    ["design", "Design", "Disegna tutto", "#ce93d8"],
    ["anim2d", "Animation 2D", "Fai muovere i disegni", "#a5d6a7"],
    ["anim3d", "Animation 3D", "Dai vita ai modelli", "#ef9a9a"],
    ["sound", "Soundtrack and Sounds", "Crea il tuo suono", "#f8bbd0"],
    ["video", "Video Editing", "Monta la tua storia", "#80deea"],
    ["chat", "Chat with ROB", "Idee e consigli", "#fff176"]
  ];
  const moduleName = t => (MODULES.find(m => m[0] === t) || [, "?"])[1];
  let doc = null, past = [], future = [], dirty = false, timer, toastTimer, proposal = null, sharedSession = null, sharedTimer = null, applyingRemote = false;
  let selectedReference=null,robActivity="",hintTimer,lastHint="";

  const el = (tag, text, onclick) => { const e = document.createElement(tag); if (text) e.textContent = text; if (onclick) e.onclick = onclick; return e; };
  const toast = m => { $("toast").textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").textContent = "", 3000); };

  /* ----- Hub e creazioni ----- */
  MODULES.forEach(([type, name, sub, color]) => {
    const b = el("button", "", () => openDoc({ id: Store.newId(), type, title: name, tags: [], data: { text: "" } }));
    b.className = "tile"; b.style.setProperty("--c", color);
    const art = el("span"); art.className = "art";
    art.dataset.kind = type;
    art.setAttribute("aria-hidden", "true");
    const title = el("b", name), text = el("span", sub); text.className = "sub";
    b.append(art, title, text);
    $("grid").append(b);
    $("filter").add(new Option(name, type));
  });
  function renderList() {
    const q = $("search").value.toLowerCase(), f = $("filter").value;
    const items = Store.all().filter(c => (!f || c.type === f) && (c.title + " " + (c.tags || []).join(" ")).toLowerCase().includes(q));
    $("list").replaceChildren(...items.map(c => {
      const li = el("li");
      li.style.setProperty("--c", MODULES.find(m => m[0] === c.type)?.[3] || "#fff");
      li.append(
        el("span", `${c.title} · ${moduleName(c.type)}${c.tags?.length ? " · #" + c.tags.join(" #") : ""}`),
        el("button", "Apri", () => openDoc(structuredClone(c))),
        el("button", "Rinomina", () => { const t = prompt("Nuovo nome", c.title)?.trim(); if (t) { toast(Store.put({ ...c, title: t })); renderList(); } }),
        el("button", "Tag", () => { const t = prompt("Tag separati da virgola", (c.tags || []).join(", ")); if (t !== null) { toast(Store.put({ ...c, tags: t.split(",").map(s => s.trim()).filter(Boolean) })); renderList(); } }),
        el("button", "Duplica", () => { toast(Store.put({ ...c, id: Store.newId(), title: c.title + " copia" })); renderList(); }),
        el("button", "Elimina", () => { if (confirm(`Eliminare "${c.title}"?`)) { Store.del(c.id); renderList(); } })
      );
      return li;
    }));
    if (!items.length) { const empty = el("li", q || f ? "Nessun risultato." : "Ancora nessuna creazione: scegli un modulo qui sopra."); empty.className = "empty"; $("list").append(empty); }
  }
  $("search").oninput = $("filter").onchange = renderList;

  /* ----- Pagina di un modulo ----- */
  function showPage(open) {
    $("hub").classList.toggle("hidden", open);
    $("work").classList.toggle("hidden", !open);
    $("tools").classList.toggle("hidden", !open);
    $("bHub").classList.toggle("hidden", !open);
    $("pageName").textContent = open ? moduleName(doc.type) : "Dev Tab";
    document.body.style.setProperty("--c", open ? MODULES.find(m => m[0] === doc.type)[3] : "#ffeb3b");
  }
  // Modulo senza strumenti propri: riquadro di appunti
  const notes = {
    init: () => ({ text: "" }),
    mount(root, data, commit) {
      const area = el("textarea"); area.id = "draft"; area.value = data.text;
      area.placeholder = "Gli strumenti di questo modulo arrivano presto. Intanto puoi scrivere appunti.";
      area.oninput = () => commit({ ...doc.data, text: area.value }, "typing");
      root.append(area);
      return { update: d => area.value = d.text, context: () => area.value, editable: true, pasteText: true, textEditor: true };
    }
  };
  let view = null, lastGroup = "", lastAt = 0;
  const memoryKey = d => d.type === "chat" ? "chat" : "project:" + d.type + ":" + d.id;
  let robBusy = false;
  function openDoc(d) {
    robActivity="";lastHint="";
    stopSharedSession();
    view?.dispose?.();
    const mod = C14.modules[d.type] || notes;
    doc = d; doc.data = { ...mod.init(), ...d.data };
    past = []; future = []; dirty = false; lastGroup = ""; clearProposal();
    $("chat").replaceChildren();
    $("title").value = d.title; $("badge").textContent = moduleName(d.type);
    $("work").replaceChildren();
    showPage(true);
    const mountedDoc = doc;
    view = mod.mount($("work"), doc.data, (data, group) => {
      if (doc === mountedDoc && !mountedDoc.readonly) commit(data, group);
    }, { toast, title: () => mountedDoc.title });
    scheduleRobHint();
    const history = C14.RobMemory?.get(memoryKey(doc))?.turns || [];
    for (const turn of history) {
      const user = el("p", turn.user); user.className = "me";
      $("chat").append(user, el("p", turn.rob));
    }
    $("work").classList.toggle("readonly", !!d.readonly);
    $("work").inert = !!d.readonly;
    ["bSave", "bDup", "bUndo", "bRedo", "bExp", "bImp", "bPaste", "bRob", "bShare"].forEach(id => $(id).disabled = !!d.readonly);
    $("title").disabled = !!d.readonly;
    $("bPaste").classList.toggle("hidden", !view.pasteText);
  }
  // Ogni modifica passa da qui; "group" unisce le battute ravvicinate in un solo annulla
  function commit(data, group = "") {
    if (JSON.stringify(data) === JSON.stringify(doc.data)) return;
    robActivity=C14.RobStudio?.activity(doc.data,data,doc.type)||"";
    if (!(group && group === lastGroup && Date.now() - lastAt < 700)) past.push(doc.data);
    if (past.length > 60) past.shift();
    lastGroup = group; lastAt = Date.now();
    future = []; doc.data = data; clearProposal(); changed();scheduleRobHint();
  }
  function setText(text) { commit({ ...doc.data, text }); view.update(doc.data); }
  function step(from, to) {
    if (!doc || !from.length) return;
    to.push(doc.data); doc.data = from.pop(); lastGroup = "";
    view.update(doc.data); clearProposal(); changed();
  }
  const undo = () => step(past, future), redo = () => step(future, past);
  function changed() {
    dirty = true; clearTimeout(timer);
    timer = setTimeout(saveDraft, 600);
    if (sharedSession?.canWrite && !applyingRemote) {
      clearTimeout(sharedTimer);
      sharedTimer = setTimeout(() => publishShared().catch(e => toast("Sincronizzazione non riuscita: " + e.message)), 450);
    }
  }
  function sharedPayload() { return { format: "c14dev", id: doc.id, type: doc.type, title: doc.title, tags: doc.tags || [], dataJson: JSON.stringify(doc.data), canEdit: !!sharedSession?.canEdit }; }
  async function publishShared() {
    if (!doc || !sharedSession?.canWrite || applyingRemote) return;
    await sharedSession.fs.updateDoc(sharedSession.ref, { projectData: sharedPayload(), projectUpdatedAt: Date.now() });
  }
  function stopSharedSession() {
    clearTimeout(sharedTimer); sharedSession?.unsubscribe?.(); sharedSession = null;
  }
  async function startSharedSession(chatId, messageId, canWrite, canEdit) {
    stopSharedSession();
    const [{ initializeApp }, fs] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js")
    ]);
    const app = initializeApp({ apiKey: "AIzaSyBBngfapMCA_EmALypTHUkSiPo0xVAUXwc", authDomain: "confusion14.firebaseapp.com", projectId: "confusion14", storageBucket: "confusion14.firebasestorage.app", messagingSenderId: "191525232787", appId: "1:191525232787:web:d19db62fa363acfea3ad66" }, "dev-live-" + Math.random().toString(36).slice(2));
    const db = fs.getFirestore(app), ref = fs.doc(db, "chats", chatId, "messages", messageId);
    const session = { fs, ref, canWrite, canEdit, unsubscribe: null }; sharedSession = session;
    session.unsubscribe = fs.onSnapshot(ref, snap => {
      if (sharedSession !== session || !snap.exists() || !doc) return;
      const remote = snap.data().projectData;
      if (!remote || remote.id !== doc.id || remote.type !== doc.type) return;
      let remoteData;
      try { remoteData = typeof remote.dataJson === "string" ? JSON.parse(remote.dataJson) : remote.data; }
      catch (_) { toast("Il progetto condiviso contiene dati non validi"); return; }
      if (JSON.stringify({ title: doc.title, tags: doc.tags, data: doc.data }) === JSON.stringify({ title: remote.title, tags: remote.tags, data: remoteData })) return;
      applyingRemote = true; clearTimeout(sharedTimer); clearTimeout(timer); doc.title = String(remote.title || doc.title); doc.tags = Array.isArray(remote.tags) ? remote.tags : [];
      doc.data = remoteData; $("title").value = doc.title; view.update(doc.data); past = []; future = []; dirty = false; Store.put(doc); Store.remove("draft"); applyingRemote = false;
      toast("Modifiche condivise ricevute");
    }, e => toast("La chat non consente la sincronizzazione: " + e.message));
  }
  function saveDraft() { if (doc && dirty) Store.write("draft", doc); }
  function save() {
    if (!doc || doc.readonly) return;
    view.flush?.();
    const error = Store.put(doc);
    if (error) return toast(error);
    clearTimeout(timer); dirty = false; Store.remove("draft"); toast("Salvato in Tue creazioni");
  }
  function goHub() {
    view.flush?.();
    saveDraft();
    if (dirty && !confirm("Ci sono modifiche non salvate. Uscire e scartarle?")) return;
    stopSharedSession(); view.dispose?.(); view = null;
    clearTimeout(timer); Store.remove("draft"); dirty = false; doc = null;
    $("rob").classList.remove("open"); showPage(false); renderList();
  }
  $("bHub").onclick = goHub;
  $("title").oninput = () => { doc.title = $("title").value.trim() || moduleName(doc.type); changed(); };
  $("bSave").onclick = save;
  $("bDup").onclick = () => { stopSharedSession(); doc.id = Store.newId(); doc.title += " copia"; $("title").value = doc.title; save(); toast("Copia separata dalla condivisione live"); };
  $("bUndo").onclick = undo;
  $("bRedo").onclick = redo;

  /* ----- Importa, esporta, incolla, trascina ----- */
  $("bExp").onclick = () => {
    view.flush?.();
    const a = el("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify({ format: "c14dev", ...doc }, null, 2)], { type: "application/json" }));
    a.download = (doc.title.replace(/[^\p{L}\p{N} _-]/gu, "") || "creazione") + ".c14.json";
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  async function importFile(file) {
    if (!file) return;
    const ext = file.name.split(".").pop().toLowerCase();
    if (doc && view.importAudio && (["wav", "mp3", "ogg", "m4a", "aac"].includes(ext) || file.type.startsWith("audio/"))) {
      try { await view.importAudio(file); toast("Audio importato nel progetto"); } catch (e) { toast(e.message || "Importazione audio non riuscita"); }
      return;
    }
    if (doc && file.type.startsWith("image/") && view.importImage) return view.importImage(file);
    if (doc && view.importVideo && (file.type.startsWith("video/") || ["mp4", "webm", "mov", "mkv", "m4v"].includes(ext))) {
      try { await view.importVideo(file); toast("Video importato nel progetto"); } catch (e) { toast(e.message || "Importazione video non riuscita"); }
      return;
    }
    if (file.size > 1000000) return toast("File oltre 1 MB.");
    if (file.type.startsWith("image/")) return toast("Apri Design per importare immagini.");
    const text = await file.text();
    let data = null;
    try { data = JSON.parse(text); } catch (e) {}
    if (data?.format === "c14dev" && MODULES.some(m => m[0] === data.type) && data.data && typeof data.data === "object") {
      saveDraft();
      if (dirty && !confirm("Scartare le modifiche non salvate?")) return;
      openDoc({ id: Store.newId(), type: data.type, title: String(data.title), tags: Array.isArray(data.tags) ? data.tags.map(String) : [], data: data.data, readonly: data.canEdit === false });
      if (data.canEdit !== false) changed();
      else toast("Ricevuto in sola lettura");
    } else if (doc && view.importText) view.importText(text, file.name);
    else if (doc && view.textEditor) setText(text);
    else toast("Questo file non va bene per questo modulo.");
  }
  $("bImp").onclick = () => $("pick").click();
  $("pick").onchange = e => { importFile(e.target.files[0]); e.target.value = ""; };
  addEventListener("dragover", e => e.preventDefault());
  addEventListener("drop", e => { e.preventDefault(); importFile(e.dataTransfer.files[0]); });
  $("bPaste").onclick = async () => {
    try {
      const t = await navigator.clipboard.readText(), a = $("work").querySelector("textarea");
      setText(a.value.slice(0, a.selectionStart) + t + a.value.slice(a.selectionEnd));
    } catch (e) { toast("Il browser non lo permette: usa Ctrl+V."); }
  };

  /* ----- Come si usa e condivisione ----- */
  const COMMON = [["← Hub","Torna alla schermata principale"],["💾","Salva in Tue creazioni"],["⧉","Duplica"],["↶ ↷","Annulla e ripeti"],["📂","Importa"],["📤","Esporta"],["📋","Incolla"],["🔗","Condividi"],["🤖","Apri ROB"],["⌨","Tasti rapidi"]];
  function dialog(title, ...nodes) {
    const d = el("dialog"), h = el("h3", title);
    d.append(h, ...nodes, el("button", "Chiudi", () => d.close()));
    d.onclose = () => d.remove(); document.body.append(d); d.showModal();
    return d;
  }
  $("bHelp").onclick = () => {
    const list = el("dl");
    [...COMMON, ...((doc && C14.modules[doc.type]?.help) || [])].forEach(([s, t]) => list.append(el("dt", s), el("dd", t)));
    dialog("Come si usa", list);
  };
  $("bShare").onclick = () => {
    view.flush?.();
    const label = el("label"), box = el("input"); box.type = "checkbox";
    label.append(box, " Chi lo riceve può modificarlo");
    const target = el("select"); target.setAttribute("aria-label", "Scegli una chat"); target.add(new Option("Scegli una chat...", ""));
    const refresh = el("button", "Aggiorna elenco");
    async function loadChats() {
      const userId = localStorage.getItem("c14_locked_user");
      if (!userId) throw new Error("Accedi prima al sito Confusion14 per caricare le chat.");
      const [{ initializeApp }, fs] = await Promise.all([
        import("https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js"),
        import("https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js")
      ]);
      const app = initializeApp({ apiKey: "AIzaSyBBngfapMCA_EmALypTHUkSiPo0xVAUXwc", authDomain: "confusion14.firebaseapp.com", projectId: "confusion14", storageBucket: "confusion14.firebasestorage.app", messagingSenderId: "191525232787", appId: "1:191525232787:web:d19db62fa363acfea3ad66" }, "dev-share-list-" + Date.now());
      const db = fs.getFirestore(app), [usersSnap, groupsSnap] = await Promise.all([fs.getDocs(fs.collection(db, "users")), fs.getDocs(fs.collection(db, "chatGroups"))]);
      const users = usersSnap.docs.map(x => ({ id: x.id, ...x.data() })), me = users.find(u => u.id === userId), friends = users.filter(u => u.id !== userId && !!me?.friends?.[u.id]), groups = groupsSnap.docs.map(x => ({ id: x.id, ...x.data() })).filter(g => Array.isArray(g.members) && g.members.includes(userId));
      const old = target.value, opts = [new Option("Scegli una chat...", "")];
      friends.sort((a,b)=>(a.username||"").localeCompare(b.username||"", "it")).forEach(u => opts.push(new Option("Amico: " + (u.username || "Player"), "dm:" + u.id)));
      groups.sort((a,b)=>(a.name||"").localeCompare(b.name||"", "it")).forEach(g => opts.push(new Option("Gruppo: " + (g.name || "Chat di gruppo"), "group:" + g.id)));
      target.replaceChildren(...opts); target.value = [...target.options].some(o => o.value === old) ? old : "";
    }
    refresh.onclick = () => loadChats().catch(e => toast(e.message || "Impossibile caricare le chat"));
    const send = el("button", "Invia in chat", async () => {
      send.disabled = true;
      if (!target.value) {
        send.disabled = false;
        toast("Scegli prima un amico o un gruppo.");
        return;
      }
      {
        try {
          const userId = localStorage.getItem("c14_locked_user");
          if (!userId) throw new Error("Accedi prima al sito Confusion14.");
          const [{ initializeApp }, fs] = await Promise.all([
            import("https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js"),
            import("https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js")
          ]);
          const app = initializeApp({ apiKey: "AIzaSyBBngfapMCA_EmALypTHUkSiPo0xVAUXwc", authDomain: "confusion14.firebaseapp.com", projectId: "confusion14", storageBucket: "confusion14.firebasestorage.app", messagingSenderId: "191525232787", appId: "1:191525232787:web:d19db62fa363acfea3ad66" }, "dev-share-" + Date.now());
          const db = fs.getFirestore(app), [kind, recipient] = target.value.split(":"), chatId = kind === "group" ? "group_" + recipient : [userId, recipient].sort().join("__"), payload = { format: "c14dev", id: doc.id, type: doc.type, title: doc.title, tags: doc.tags || [], dataJson: JSON.stringify(doc.data), canEdit: box.checked };
          if (new Blob([JSON.stringify(payload)]).size > 850000) throw new Error("Creazione troppo grande per la chat. Esportala e condividi il file.");
          const messageRef = await fs.addDoc(fs.collection(db, "chats", chatId, "messages"), {
            from: userId,
            text: "Creazione condivisa: " + doc.title,
            projectData: payload,
            createdAt: Date.now()
          });
          // addDoc resolves only after Firestore accepts the write. Start live
          // editing after that, so a listener problem cannot hide a sent message.
          d.close();
          try {
            await startSharedSession(chatId, messageRef.id, true, box.checked);
            toast("Creazione inviata alla chat: " + target.options[target.selectedIndex].text);
          } catch (liveError) {
            toast("Creazione inviata. Sincronizzazione live non disponibile: " + (liveError.message || "errore"));
          }
          return;
        } catch (e) {
          send.disabled = false;
          toast("Invio in chat non riuscito: " + (e.message || "controlla la connessione e i permessi"));
          return;
        }
      }
    });
    const outside = el("button", "Condividi fuori dal sito", async () => {
      const name = (doc.title.replace(/[^\p{L}\p{N} _-]/gu, "") || "creazione") + ".c14.txt";
      const file = new File([JSON.stringify({ format: "c14dev", ...doc, canEdit: box.checked })], name, { type: "text/plain" });
      try {
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: doc.title });
        else { const a = el("a"); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast("File scaricato: mandalo a chi vuoi"); }
        d.close();
      } catch (e) { if (e.name !== "AbortError") toast("Condivisione non riuscita"); }
    });
    const d = dialog("Condividi", label, el("p", "Scegli un amico o un gruppo e premi Invia in chat. Per esportare o condividere un file fuori dal sito, usa l altro pulsante."), target, refresh, send, outside);
    loadChats().catch(e => toast(e.message || "Impossibile caricare le chat"));
  };

  /* ----- Scorciatoie configurabili ----- */
  const ACTIONS = { save: ["Salva", "ctrl+s", save], undo: ["Annulla", "ctrl+z", undo], redo: ["Ripeti", "ctrl+y", redo], rob: ["Apri ROB", "ctrl+b", () => doc && $("rob").classList.toggle("open")] };
  let keys = Store.read("keys", {});
  const keyFor = a => keys[a] || ACTIONS[a][1];
  addEventListener("keydown", e => {
    const combo = (e.ctrlKey || e.metaKey ? "ctrl+" : "") + (e.altKey ? "alt+" : "") + (e.shiftKey ? "shift+" : "") + e.key.toLowerCase();
    const hit = Object.keys(ACTIONS).find(a => keyFor(a) === combo);
    if (hit && doc) { e.preventDefault(); ACTIONS[hit][2](); }
  });
  $("bKeys").onclick = () => {
    for (const a in ACTIONS) {
      const v = prompt(`Tasti per "${ACTIONS[a][0]}" (es. ctrl+s)`, keyFor(a));
      if (v === null) break;
      if (/^(ctrl\+|alt\+)(alt\+)?(shift\+)?\S+$/i.test(v.trim())) keys[a] = v.trim().toLowerCase();
      else toast("Serve ctrl o alt più un tasto.");
    }
    Store.write("keys", keys);
  };

  /* ----- Pannello ROB ----- */
  const say = (text, cls) => {
    const p = el("p", text); p.className = cls || ""; $("chat").append(p); p.scrollIntoView();
    if (cls !== "me") Rob.speak(text);
  };
  const ROB_DEFAULT_FACE = "assets/rob_minatore.png";
  const ROB_FACE_FILES = Object.fromEntries(["neutral","happy","sad","thinking","confused","surprised","excited","concerned","focused","sleepy","frustrated","encouraging"].map(m=>[m,"assets/rob-faces/"+m+".png"]));
  const ROB_PERSONALITY_FACES={amichevole:"friendly",ironico:"witty",energico:"energetic",tranquillo:"calm",tecnico:"technical",sarcastico:"sarcastic",curioso:"curious",custom:"custom"};
  function setRobMood(mood) {
    mood = Rob.normalizeMood(mood);
    const prefs = Rob.preferences(), face = $("robFace");
    $("robMoodLabel").textContent = ({ neutral: "Neutro", happy: "Contento", sad: "Triste", thinking: "Pensieroso", confused: "Confuso", surprised: "Sorpreso", excited: "Entusiasta", concerned: "Preoccupato", focused: "Concentrato", sleepy: "Assonnato", frustrated: "Frustrato", encouraging: "Incoraggiante" })[mood];
    const custom=prefs.expressions?.[mood],safeCustom=typeof custom==="string"&&/^(?:assets\/|data:image\/(?:png|jpeg|webp);base64,)/i.test(custom)?custom:null;
    const personality=ROB_PERSONALITY_FACES[prefs.style]||"friendly";
    const choices = [safeCustom,mood==="neutral"?"assets/rob-faces/"+personality+".png":null,ROB_FACE_FILES[mood],ROB_DEFAULT_FACE].filter(Boolean);
    let choice = 0;
    const show = src => {
      face.src = src;
      const chatFace = $("robChatFace"); if (chatFace) chatFace.src = src;
    };
    face.onerror = () => { choice++; if (choice >= choices.length) { face.onerror = null; return; } show(choices[choice]); };
    show(choices[choice] || ROB_DEFAULT_FACE);
  }
  function robPrefsFromUi() {
    const prefs = Rob.preferences();
    prefs.customTone = $("robCustomTone").value; prefs.voicePreset = $("robVoicePreset").value; prefs.name = $("robName").value.trim() || "ROB"; prefs.style = $("robStyle").value; prefs.instructions = $("robInstructions").value.trim();
    prefs.speak = true; prefs.voiceURI = $("robVoice").value;
    prefs.rate = Number($("robRate").value); prefs.pitch = Number($("robPitch").value); prefs.volume = Number($("robVolume").value);
    Rob.savePreferences(prefs); $("robDisplayName").textContent = prefs.name; return prefs;
  }
  function setupRobCharacter() {
    const prefs = Rob.preferences();
    $("robFacesPreview").onclick=()=>{
      const dialog=el("dialog");dialog.className="rob-admin-dialog";
      const grid=el("div");grid.className="rob-face-gallery";
      const labels={neutral:"Neutro",happy:"Contento",sad:"Triste",thinking:"Pensieroso",confused:"Confuso",surprised:"Sorpreso",excited:"Entusiasta",concerned:"Preoccupato",focused:"Concentrato",sleepy:"Assonnato",frustrated:"Frustrato",encouraging:"Incoraggiante",friendly:"Amichevole",witty:"Ironico",energetic:"Energico",calm:"Tranquillo",technical:"Tecnico",sarcastic:"Sarcastico",curious:"Curioso",custom:"Personalizzato"};
      for(const [key,label] of Object.entries(labels)){
        const card=el("div"),img=el("img");img.src="assets/rob-faces/"+key+".png";img.alt=label;
        card.append(img,el("span",label));grid.append(card);
      }
      dialog.append(el("h3","Volti di ROB"),grid,el("button","Chiudi",()=>dialog.close()));
      dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
    };
    $("robWikiContact").value=C14.RobWikiApi.contact();
    $("robWikiContact").onchange=()=>{
      try{C14.RobWikiApi.setContact($("robWikiContact").value);toast("Contatto Wikimedia salvato");}
      catch(e){$("robWikiContact").value=C14.RobWikiApi.contact();toast(e.message);}
    };
    const settingsPanel = $("rob").querySelector(".rob-settings");
    $("robSettingsToggle").onclick = () => { settingsPanel.open = !settingsPanel.open; $("robSettingsToggle").setAttribute("aria-expanded", String(settingsPanel.open)); };
    settingsPanel.ontoggle = () => $("robSettingsToggle").setAttribute("aria-expanded", String(settingsPanel.open));
    $("robCustomTone").value = prefs.customTone || "amichevole"; $("robVoicePreset").value = prefs.voicePreset || ""; $("robName").value = prefs.name; $("robStyle").value = prefs.style; $("robInstructions").value = prefs.instructions;
    $("robRate").value = prefs.rate; $("robPitch").value = prefs.pitch; $("robVolume").value = prefs.volume;
    $("robDisplayName").textContent = prefs.name;
    const voiceSelect = $("robVoice");
    function loadVoices() {
      const voices = window.speechSynthesis?.getVoices?.() || [], wanted = Rob.preferences().voiceURI;
      voiceSelect.replaceChildren(new Option("Voce predefinita del dispositivo", ""), ...voices.map(v => new Option(`${v.name} (${v.lang})`, v.voiceURI)));
      voiceSelect.value = voices.some(v => v.voiceURI === wanted) ? wanted : "";
    }
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) { $("robVoiceTest").disabled = true; voiceSelect.add(new Option("Sintesi vocale non disponibile", "")); $("robSpeechStatus").textContent="Sintesi vocale non disponibile su questo dispositivo."; }
    else { loadVoices(); window.speechSynthesis.onvoiceschanged = loadVoices; }
    const voiceProfiles = [[1,1],[1.08,1.18],[0.83,0.94],[1.24,1.1],[0.9,0.72],[1.12,1.35],[0.78,0.83]];
    $("robVoicePreset").onchange = () => {
      const profile = voiceProfiles[Number($("robVoicePreset").value) - 1];
      if (profile) { $("robRate").value = profile[0]; $("robPitch").value = profile[1]; }
      robPrefsFromUi();
    };
    ["robCustomTone", "robName", "robStyle", "robInstructions", "robVoice", "robRate", "robPitch", "robVolume"].forEach(id => $(id).addEventListener("change", robPrefsFromUi));
    $("robStyle").addEventListener("change",()=>setRobMood("neutral"));
    ["robRate", "robPitch", "robVolume"].forEach(id => $(id).addEventListener("input", robPrefsFromUi));
    $("robVoiceTest").onclick = () => Rob.speak(`Ciao, sono ${robPrefsFromUi().name}. Questa è la mia voce.`, { ...robPrefsFromUi(), speak: true });
    setRobMood("neutral");
  }
  setupRobCharacter();
  window.addEventListener("rob-speech-status",e=>{$("robSpeechStatus").textContent=e.detail;});
  $("robVoiceReplay").onclick=()=>Rob.replay();
  $("robWebEnabled").checked = C14.Knowledge.webEnabled();
  $("robWebEnabled").onchange = e => C14.Knowledge.setWebEnabled(e.target.checked);
  C14.Knowledge.refresh().catch(() => {});
  if(C14.RobMemory?.canSubmit()) C14.Knowledge.retryPending().catch(() => {});
  addEventListener("online", () => { if(C14.RobMemory?.canSubmit()) C14.Knowledge.retryPending().catch(() => {}); C14.Knowledge.refresh().catch(() => {}); });
  function clearProposal() { proposal = null; $("proposal").classList.add("hidden"); }
  async function askRob(message) {
    if (!doc || !message) return;
    if (robBusy) return toast("Attendi la risposta di ROB");
    robBusy = true;
    say(message, "me"); clearProposal();
    const refSearch=message.match(/^cerca (?:un |una )?(?:riferiment[oi]|immagin[ei]|descrizione)(?: (?:di|per|su))?\s+(.+)/i);
    if(refSearch){openReference(refSearch[1]);say("Ho aperto la ricerca dei riferimenti.");robBusy=false;return;}
    const asked = doc, text = view.context(), canEdit = $("canEdit").checked && !doc.readonly;
    const working=/^(?:crea|disegna|genera|realizza|costruisci|fammi|anima|migliora|rifinisci)\b/i.test(message);
    if(working)$("robWorkStatus").classList.remove("hidden");
    try {
      const prefs = robPrefsFromUi();
      setRobMood("thinking");
      C14.Knowledge.refresh().catch(() => {});
      if (doc !== asked) return;
      const memory = C14.RobMemory?.get(memoryKey(asked));
      let res = await Rob.ask({ message, canEdit, memory, character: { name: prefs.name, style: prefs.style === "custom" ? prefs.customTone || "amichevole" : prefs.style, instructions: prefs.instructions, expressionOptions: Rob.moods }, context: { module: moduleName(doc.type), title: doc.title, language: doc.data?.lang || "", text,reference:selectedReference,activity:robActivity } });
      if (res.unknownQuestion && C14.Knowledge.webEnabled()) {
        $("robWorkStatus").textContent = "ROB cerca una fonte su Wikipedia…";
        $("robWorkStatus").classList.remove("hidden");
        const found = await C14.Knowledge.wikipedia(res.unknownQuestion.question);
        $("robWorkStatus").textContent = "ROB sta preparando la proposta…";
        if (doc !== asked) return;
        if (found) {
          res = { reply: "Da Wikipedia, voce «" + found.title + "»\n" + found.text,
            expression: "focused", referenceSource: found.url,
            referenceCredit: "Wikipedia · contributori · CC BY-SA 4.0" };
        }
      }
      if (doc !== asked) return;
      C14.RobMemory?.record(memoryKey(asked), message, res);
      if (res.memoryCommand === "forget") $("chat").replaceChildren();
      say(String(res.reply || ""));
      if(res.referenceSource&&C14.RobReferences?.safeUrl(res.referenceSource)){
        const imageUrl=C14.RobReferences.safeUrl(res.referenceImage);
        if(imageUrl){const img=el("img");img.src=imageUrl;img.alt="Riferimento Wikimedia";img.style.cssText="max-width:180px;max-height:140px;object-fit:contain;display:block";$("chat").append(img);}
        if(res.referenceCredit&&!res.referenceCredit.includes("undefined"))$("chat").append(el("small",res.referenceCredit));
        const source=el("a","Fonte del riferimento");source.href=C14.RobReferences.safeUrl(res.referenceSource);source.target="_blank";source.rel="noopener noreferrer";$("chat").append(source);
      }
      setRobMood(res.expression || "neutral");
      if (res.unknownQuestion) {
        const { question, module } = res.unknownQuestion;
        if (C14.RobMemory?.canSubmit()) C14.Knowledge.submit(question, module).catch(() => {});

      }
      if (res.navigationRequest) {
        const target = MODULES.find(item => item[0] === res.navigationRequest.type);
        if (!target) return say("Non riesco ad aprire quel modulo.");
        const choices = el("div"); choices.className = "rob-navigation-choice";
        const enter = el("button", `Consenti e apri ${target[1]}`, () => {
          const existing = res.navigationRequest.fresh ? null : Store.all().find(item => item.type === target[0]);
          openDoc(existing ? structuredClone(existing) : { id: Store.newId(), type: target[0], title: target[1], tags: [], data: { text: "" } });
          if (res.navigationRequest.message) { $("msg").value = res.navigationRequest.message; say("Ho aperto il modulo. Ho lasciato la tua richiesta pronta: premi Invia quando vuoi procedere."); $("msg").focus(); }
        });
        const stay = el("button", "Resta qui", () => { choices.remove(); say("Va bene, restiamo nella Chat with ROB."); });
        choices.append(enter, stay); $("chat").append(choices); choices.scrollIntoView();
        return;
      }
      if (!res.actions?.length) return;
      if (!view.editable) return say("In questo modulo ROB può dare consigli, ma non proporre modifiche.");
      if (!canEdit || !$("canEdit").checked) return say("Per modificare attiva \"Permetti Modifica\" e richiedi di nuovo.");
      if (view.context() !== text) return say("Il testo è cambiato nel frattempo: richiedi di nuovo.");
      proposal = Rob.applyActions(text, res.actions);
      $("diff").textContent = res.preview || ("PRIMA:\n" + text + "\n\nDOPO:\n" + proposal);
      $("proposal").classList.remove("hidden");
    } catch (e) { if (doc === asked) say("Errore: " + e.message); }
    finally { robBusy = false; $("robWorkStatus").classList.add("hidden"); }
  }
  const promptDialog = el("dialog"); promptDialog.className = "rob-prompt-dialog"; document.body.append(promptDialog);
  const promptButton = el("button", "+", () => {
    const title = el("h3", "Domande per " + moduleName(doc?.type || "chat"));
    const list = el("div"); list.className = "rob-prompt-list";
    for (const [question] of C14.RobPrompts.list(doc?.type || "chat")) {
      list.append(el("button", question, () => { promptDialog.close(); askRob(question); }));
    }
    promptDialog.replaceChildren(title, list, el("button", "Chiudi", () => promptDialog.close()));
    promptDialog.showModal();
  });
  promptButton.title = "Apri le domande pronte per questo modulo"; promptButton.setAttribute("aria-label", promptButton.title);
  $("quick").append(promptButton);
  function scheduleRobHint(){
    clearTimeout(hintTimer);
    hintTimer=setTimeout(()=>{
      const box=$("robHint"),enabled=!!doc&&!doc.readonly&&$("canEdit").checked&&$("robAutoHints").checked&&doc.type!=="chat";
      box.classList.toggle("hidden",!enabled);
      if(!enabled)return;
      const info=C14.RobStudio?.inspect({module:moduleName(doc.type),text:view?.context()});
      if(!info)return;
      if(info.hint!==lastHint){box.textContent="Suggerimento ROB · "+info.hint;lastHint=info.hint;}
    },900);
  }
  function openReference(query=""){
    $("robReferenceQuery").value=query;
    $("robReferenceStatus").textContent=selectedReference?"Riferimento attivo · "+selectedReference.title:"Nessun riferimento selezionato.";
    $("robReferenceResults").replaceChildren();
    $("robReferenceDialog").showModal();
  }
  $("robReferenceOpen").onclick=()=>openReference();
  $("robReferenceClose").onclick=()=>$("robReferenceDialog").close();
  $("robReferenceClear").onclick=()=>{selectedReference=null;$("robReferenceStatus").textContent="Riferimento rimosso.";};
  $("robReferenceForm").onsubmit=async e=>{
    e.preventDefault();
    const query=$("robReferenceQuery").value.trim(),status=$("robReferenceStatus"),list=$("robReferenceResults");
    if(!query)return;
    status.textContent="Ricerca in corso…";list.replaceChildren();
    const results=await Promise.allSettled([C14.RobReferences.search(query),C14.RobReferences.descriptions(query)]);
    if(query!==$("robReferenceQuery").value.trim())return;
    const items=[...results[0].value||[],...results[1].value||[]];
    status.textContent=items.length?"Scegli una fonte da usare come riferimento.":"Nessun risultato. Controlla la connessione o cambia ricerca.";
    for(const item of items){
      const row=el("div");row.className="rob-ref-item";
      if(item.url){const img=el("img");img.src=item.url;img.alt=item.title;img.loading="lazy";row.append(img);}
      row.append(el("strong",item.title),el("p",item.description||""));
      if(item.license)row.append(el("small",item.artist+" · "+item.license));
      if(item.licenseUrl){const license=el("a","Apri licenza");license.href=item.licenseUrl;license.target="_blank";license.rel="noopener noreferrer";row.append(license);}
      const link=el("a","Apri fonte");link.href=item.source;link.target="_blank";link.rel="noopener noreferrer";row.append(link);
      row.append(el("button","Usa riferimento",async()=>{
        let colors=[];if(item.url){try{colors=await C14.RobReferences.palette(item.url);}catch{}}
        selectedReference={title:item.title,description:item.description,source:item.source,artist:item.artist,license:item.license,palette:colors};
        status.textContent="Riferimento attivo · "+item.title;$("robReferenceDialog").close();toast("Riferimento selezionato");
      }));list.append(row);
    }
  };
  $("robAutoHints").onchange=scheduleRobHint;
  $("canEdit").onchange=e=>{if(!e.target.checked)clearProposal();lastHint="";scheduleRobHint();};
  ["Trova bug", "Ottimizza", "Crea 3 idee"].forEach(q => $("quick").append(el("button", q, () => askRob(q))));
  $("send").onclick = () => { if (robBusy) return; const message = $("msg").value.trim(); if (!message) return; $("msg").value = ""; askRob(message); };
  $("msg").onkeydown = e => { if (e.key === "Enter") $("send").onclick(); };
  $("apply").onclick = () => { if (proposal !== null && $("canEdit").checked && !doc?.readonly) { if (view.applyProposal) view.applyProposal(proposal); else setText(proposal); toast("Applicato (puoi annullare)"); } };
  $("discard").onclick = clearProposal;
  $("bRob").onclick = () => { if (doc?.type === "chat") { $("msg").focus(); return; } $("rob").classList.toggle("open"); };
  $("robClose").onclick = () => $("rob").classList.remove("open");
  $("grip").onpointerdown = e => {
    e.target.setPointerCapture(e.pointerId);
    e.target.onpointermove = m => $("rob").style.width = Math.min(innerWidth, Math.max(260, innerWidth - m.clientX)) + "px";
    e.target.onpointerup = () => e.target.onpointermove = null;
  };
  /* ----- Avvio e recupero dopo un crash ----- */
  addEventListener("beforeunload", saveDraft);
  showPage(false); renderList();
  if (new URLSearchParams(location.search).has("receive")) {
    try { const incoming=JSON.parse(localStorage.getItem("c14dev:incomingProject")||"null"), sync=JSON.parse(localStorage.getItem("c14dev:incomingSync")||"null"); localStorage.removeItem("c14dev:incomingProject"); localStorage.removeItem("c14dev:incomingSync");
      if(incoming?.format==="c14dev"&&MODULES.some(m=>m[0]===incoming.type)){const incomingData=typeof incoming.dataJson==="string"?JSON.parse(incoming.dataJson):incoming.data;if(incomingData){openDoc({id:incoming.id||Store.newId(),type:incoming.type,title:String(incoming.title||"Creazione condivisa"),tags:incoming.tags||[],data:incomingData,readonly:incoming.canEdit===false});if(sync)startSharedSession(sync.chatId,sync.messageId,!!sync.canEdit,!!sync.canEdit).catch(e=>toast("Sincronizzazione non disponibile: "+e.message));toast(incoming.canEdit===false?"Progetto condiviso in sola lettura":"Progetto condiviso: le modifiche si sincronizzano");}}
    } catch(e) { toast("Creazione condivisa non valida"); }
  }
  const draft = Store.read("draft", null);
  if (draft && confirm(`Recuperare la bozza non salvata "${draft.title}"?`)) { openDoc(draft); dirty = true; }
  else Store.remove("draft");
})();
