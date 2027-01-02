/* Archivio di risposte approvate e ricerca facoltativa su Wikipedia. */
window.C14 = window.C14 || {};
C14.Knowledge = (() => {
  const config = {
    apiKey: "AIzaSyBBngfapMCA_EmALypTHUkSiPo0xVAUXwc",
    authDomain: "confusion14.firebaseapp.com",
    projectId: "confusion14",
    storageBucket: "confusion14.firebasestorage.app",
    messagingSenderId: "191525232787",
    appId: "1:191525232787:web:d19db62fa363acfea3ad66"
  };
  let connection, refreshedAt = 0, refreshing;
  const read = (key, fallback) => C14.Store.read(key, fallback);
  const write = (key, value) => C14.Store.write(key, value);
  function connect() {
    if (!connection) connection = (async () => {
      const base = "https://www.gstatic.com/firebasejs/11.0.0/";
      const [appApi, fs, authApi] = await Promise.all([
        import(base + "firebase-app.js"), import(base + "firebase-firestore.js"), import(base + "firebase-auth.js")
      ]);
      const app = appApi.initializeApp(config, "c14-rob-knowledge");
      return { db: fs.getFirestore(app), auth: authApi.getAuth(app), fs, authApi };
    })().catch(error => { connection = null; throw error; });
    return connection;
  }
  const normalized = value => String(value || "").toLocaleLowerCase("it").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  const stop = new Set("che cosa cos come quando dove quale quali perche sono sei una uno il lo la gli le di da del della nel nella per con e un puoi mi si fa funzionare funziona funzionano serve servono spiegami significa significano".split(" "));
  const tokens = value => new Set(normalized(value).split(/\s+/).filter(w => w.length > 2 && !stop.has(w)));
  function match(message) {
    const q = normalized(message), words = tokens(message);
    if (!q) return null;
    let best = null, bestScore = 0;
    const initial = (window.C14_ROB_ANSWERS || []).flatMap(item =>
      item.questions.map(question => ({ question, answer: item.answer })));
    const cached = read("rob:approved-answers", []);
    for (const item of [...(Array.isArray(cached) ? cached : []), ...initial]) {
      if (!item || typeof item.question !== "string" || typeof item.answer !== "string") continue;
      const other = tokens(item.question), common = [...words].filter(w => other.has(w)).length;
      const score = q === normalized(item.question) ? 1 : common / Math.max(1, new Set([...words, ...other]).size);
      if ((score === 1 || (common >= 2 && score >= 0.55) || (common === 1 && words.size === 1 && other.size === 1)) && score > bestScore) {
        best = item; bestScore = score;
      }
    }
    return best ? { ...best, score: bestScore } : null;
  }
  async function refresh() {
    if (Date.now() - refreshedAt < 300000) return;
    if (refreshing) return refreshing;
    refreshing = (async () => {
      const { db, fs } = await connect();
      const snap = await fs.getDocs(fs.collection(db, "robAnswers"));
      const answers = snap.docs.map(d => d.data()).filter(x => typeof x.question === "string" && typeof x.answer === "string");
      write("rob:approved-answers", answers); refreshedAt = Date.now();
    })().finally(() => { refreshing = null; });
    return refreshing;
  }
  async function ensureUser() {
    const service = await connect();
    const { auth, authApi } = service;
    await auth.authStateReady();
    if (!auth.currentUser) await authApi.signInAnonymously(auth);
    return service;
  }
  function rememberPending(question, module) {
    const pending = read("rob:pending-questions", []);
    const existing = pending.find(x => normalized(x.question) === normalized(question));
    if (existing) return existing;
    const item = { id: crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2), question: question.slice(0, 1000), module: String(module || "").slice(0, 60), createdAt: Date.now() };
    write("rob:pending-questions", [item, ...pending].slice(0, 100));
    return item;
  }
  async function submit(question, module) {
    const item = rememberPending(question, module);
    const { db, fs, auth } = await ensureUser();
    await fs.setDoc(fs.doc(db, "robQuestions", item.id), {
      question: item.question, module: item.module, createdAt: item.createdAt,
      uid: auth.currentUser.uid, status: "pending"
    });
    write("rob:pending-questions", read("rob:pending-questions", []).filter(x => x.id !== item.id));
  }
  async function retryPending() {
    for (const item of read("rob:pending-questions", [])) {
      try { await submit(item.question, item.module); } catch (_) { break; }
    }
  }
  async function adminService() {
    const service = await connect();
    await service.auth.authStateReady();
    const user = service.auth.currentUser;
    if (!user || user.isAnonymous) throw new Error("Accedi al sito con un account admin associato a Firebase.");
    const marker = await service.fs.getDoc(service.fs.doc(service.db, "users", user.uid));
    if (!marker.exists() || String(marker.data().role || "").toLowerCase() !== "admin") throw new Error("Questo account non è amministratore ROB.");
    return { ...service, user };
  }
  async function login() { return adminService(); }
  async function logout() {
    const { auth, authApi } = await connect(); await authApi.signOut(auth);
  }
  async function questions() {
    const { db, fs } = await adminService();
    const snap = await fs.getDocs(fs.query(fs.collection(db, "robQuestions"), fs.where("status", "==", "pending"), fs.limit(200)));
    return snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => b.createdAt - a.createdAt);
  }
  async function publish(item, answer, publicQuestion = item.question) {
    const text = answer.trim(), question = publicQuestion.trim();
    if (!text || text.length > 4000 || !question || question.length > 1000) throw new Error("Controlla domanda e risposta.");
    const { db, fs, user } = await adminService();
    const batch = fs.writeBatch(db), now = Date.now();
    batch.set(fs.doc(db, "robAnswers", item.id), { question, answer: text, module: item.module, createdAt: now });
    batch.update(fs.doc(db, "robQuestions", item.id), { status: "answered", answeredAt: now, answeredBy: user.uid });
    await batch.commit(); refreshedAt = 0;
    try { await refresh(); } catch (_) {}
  }
  async function dismiss(id) {
    const { db, fs } = await adminService();
    await fs.updateDoc(fs.doc(db, "robQuestions", id), { status: "ignored" });
  }
  async function wikipedia(question) {
    const q = String(question || "").trim();
    const prefix = /^(?:che cosa (?:è|sono)|che cos['’]è|cos['’]è|cosa (?:è|sono|significa)|chi (?:è|era|ha scoperto|ha inventato)|quando (?:è nato|è|fu)|dove (?:è|si trova)|perch[eé]|come funziona|spiegami|parlami di)(?:\s+|$)/i;
    // Evita di inviare conversazioni, codice e dati personali alla ricerca.
    if (q.length > 160 || /@|https?:|[\r\n{}<>\\]|\b(telefono|indirizzo|password|codice|email|mia|mio|miei|mie|nostro|nostra|progetto|utente|script|roblox|token)\b/i.test(q) || !prefix.test(q)) return null;
    const query = q.replace(prefix, "").replace(/[?!.]+$/, "").trim()
      .replace(/^(?:il|lo|la|i|gli|le|un|uno|una)\s+/i, "");
    if (query.length < 3 || !/^[\p{L}\p{N}\s'’(),-]+$/u.test(query)) return null;
    const params = new URLSearchParams({ action: "query", generator: "search", gsrsearch: query, gsrlimit: "5",
      prop: "extracts|info", exintro: "1", exlimit: "5", explaintext: "1", inprop: "url", format: "json", origin: "*" });
    try {
      const data = await C14.RobWikiApi.get("https://it.wikipedia.org/w/api.php?" + params);
      const pages = Object.values(data.query?.pages || {}).sort((a,b) => a.index - b.index);
      const queryWords = [...tokens(query)].filter(w=>!["scoperto","inventato","nato","trova","significa"].includes(w));
      const stem=w=>w.length>=5?w.replace(/[aeiou]$/,""):w;
      const page = pages.find(p => p.extract && p.fullurl && /^https:\/\/it\.wikipedia\.org\//.test(p.fullurl) &&
        queryWords.some(w => normalized(p.title).split(" ").some(t=>stem(t)===stem(w))));
      if (!page) return null;
      const excerpt=page.extract.length>900 ? page.extract.slice(0,900).replace(/\s+\S*$/,"")+"…" : page.extract;
      return { title: page.title, text: excerpt, url: page.fullurl,
        license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/" };
    } catch { return null; }
  }
  function openAdmin() {
    const make = (tag, text, cls) => { const el = document.createElement(tag); if (text) el.textContent = text; if (cls) el.className = cls; return el; };
    const button = (text, fn) => { const el = make("button", text); el.type = "button"; el.onclick = fn; return el; };
    document.getElementById("robKnowledgeAdmin")?.remove();
    const dialog = make("dialog", "", "rob-admin-dialog"); dialog.id = "robKnowledgeAdmin";
    const header = make("div", "", "row"), title = make("h2", "Risposte di ROB"), body = make("div");
    header.append(title, button("Chiudi", () => dialog.close())); dialog.append(header, body);
    dialog.onclose = () => dialog.remove(); document.body.append(dialog); dialog.showModal();
    const status = make("p"); status.setAttribute("role", "status");
    async function render() {
      body.replaceChildren(status); status.textContent = "Caricamento…";
      try {
        await adminService();
        const items = await questions();
        status.textContent = items.length ? "Domande da revisionare" : "Non ci sono domande in attesa.";
        body.append(button("Aggiorna", render), button("Esci dall'account admin", async () => { await logout(); render(); }));
        for (const item of items) {
          const card = make("section", "", "rob-admin-card"), q = make("h3", item.question);
          const meta = make("small", item.module || "Chat"), answer = make("textarea"), publicQuestion = make("textarea");
          publicQuestion.value = item.question; publicQuestion.maxLength = 1000; publicQuestion.rows = 2;
          publicQuestion.setAttribute("aria-label", "Domanda pubblica, modificabile per rimuovere dati personali");
          answer.placeholder = "Scrivi una risposta verificata"; answer.maxLength = 4000; answer.rows = 5;
          const save = button("Approva e aggiungi agli esempi", async () => {
            save.disabled = true;
            try { await publish(item, answer.value, publicQuestion.value); card.remove(); status.textContent = "Risposta pubblicata negli esempi."; }
            catch (e) { status.textContent = e.message; save.disabled = false; }
          });
          const ignore = button("Ignora", async () => {
            try { await dismiss(item.id); card.remove(); status.textContent = "Domanda ignorata."; }
            catch (e) { status.textContent = e.message; }
          });
          card.append(q, meta, make("small", "Domanda pubblica, modifica eventuali dati personali prima di approvare."), publicQuestion, answer, save, ignore); body.append(card);
        }
      } catch (error) {
        status.textContent = "Serve una sessione admin del sito verificata da Firebase. Torna al sito ed entra con il tuo codice dopo la configurazione descritta nella guida.";
        body.append(button("Riprova", render));
      }
    }
    render();
  }
  return { match, refresh, submit, retryPending, login, logout, questions, publish, dismiss, wikipedia, openAdmin,
    webEnabled: () => read("rob:web-enabled", true) === true,
    setWebEnabled: value => write("rob:web-enabled", !!value) };
})();
