import http from "node:http";
import { randomBytes } from "node:crypto";

const host = "127.0.0.1";
const port = Number(process.env.ROB_PORT || 8787);
const apiKey = process.env.OPENAI_API_KEY || "";
const model = process.env.ROB_MODEL || "";
const apiUrl = process.env.ROB_API_URL || "https://api.openai.com/v1/responses";
const token = randomBytes(24).toString("hex");
const moods = new Set(["neutral", "happy", "sad", "thinking", "confused", "surprised", "excited", "concerned", "focused", "sleepy", "frustrated", "encouraging"]);
const rate = new Map();

function send(res, status, value, origin = "null") {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(value));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", chunk => {
      body += chunk;
      if (Buffer.byteLength(body, "utf8") > 1_200_000) {
        reject(new Error("Richiesta troppo grande."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(body || "{}")); }
      catch { reject(new Error("Richiesta JSON non valida.")); }
    });
    req.on("error", reject);
  });
}

function getOutputText(data) {
  if (typeof data.output_text === "string") return data.output_text;
  for (const item of data.output || []) {
    if (item.type === "message") {
      const part = (item.content || []).find(x => x.type === "output_text" && typeof x.text === "string");
      if (part) return part.text;
    }
  }
  return "";
}

function parseAssistantJson(text) {
  try { return JSON.parse(text); } catch {}
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
  throw new Error("Il modello non ha restituito una risposta JSON valida.");
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin || "null";
  const localOrigin = origin === "null" || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
  if (!localOrigin) return send(res, 403, { error: "Origine non consentita." }, "null");
  if (req.method === "OPTIONS") return send(res, 204, {}, origin);

  const url = new URL(req.url || "/", `http://${host}:${port}`);
  if (url.pathname !== "/api/rob" || req.method !== "POST") return send(res, 404, { error: "Percorso non trovato." }, origin);
  if (url.searchParams.get("token") !== token) return send(res, 401, { error: "Token locale assente o non valido. Riavvia il server e copia l’indirizzo mostrato." }, origin);
  if (!apiKey || !model) return send(res, 503, { error: "Configura la chiave API e il nome del modello prima di usare ROB." }, origin);

  const now = Date.now(), recent = (rate.get(origin) || []).filter(t => now - t < 60_000);
  if (recent.length >= 20) return send(res, 429, { error: "Troppe richieste ravvicinate. Riprova tra poco." }, origin);
  recent.push(now); rate.set(origin, recent);

  try {
    const request = await readBody(req);
    if (typeof request.message !== "string" || !request.message.trim() || typeof request.context?.module !== "string") {
      return send(res, 400, { error: "Messaggio o modulo mancanti." }, origin);
    }
    const expressionOptions = [...moods];
    const instructions = `Sei ROB, l'assistente dei moduli creativi Confusion14. Rispondi in italiano, con chiarezza e tono adatto al carattere richiesto. Aiuta nel modulo indicato, usando i dati reali del progetto forniti.\n\nREGOLE DI MODIFICA: non dichiarare di aver cambiato il progetto. Puoi solo proporre un'azione che la Dev Tab mostrerà all'utente prima di applicarla. Se la richiesta richiede una modifica, restituisci una sola action di tipo replace_range che sostituisce tutto il testo di contesto, con text uguale al nuovo contenuto completo. Per il modulo Script il testo è codice; per gli altri moduli è JSON del progetto e devi restituire JSON valido compatibile con la struttura ricevuta. Conserva proprietà e dati non coinvolti. Se non puoi fare una modifica precisa, lascia actions vuoto e spiega cosa manca. Non inventare funzioni che il modulo non supporta e non inserire chiavi segrete.\n\nRispondi SOLO con un oggetto JSON: {"reply":"...","expression":"una delle espressioni ammesse","actions":[]}. Le espressioni ammesse sono: ${expressionOptions.join(", ")}. Se proponi una modifica, ogni action deve avere {"type":"replace_range","start":0,"end":0,"text":"..."}. `;
    const input = JSON.stringify({
      message: request.message,
      canEdit: !!request.canEdit,
      character: request.character || {},
      module: request.context.module,
      title: request.context.title || "",
      projectText: typeof request.context.text === "string" ? request.context.text : ""
    });
    const upstream = await fetch(apiUrl, {
      method: "POST",
      headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, instructions, input, store: false, max_output_tokens: 5000 })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const detail = data.error?.message || `Il servizio AI ha risposto ${upstream.status}.`;
      return send(res, 502, { error: detail }, origin);
    }
    const result = parseAssistantJson(getOutputText(data));
    const sourceText = typeof request.context.text === "string" ? request.context.text : "";
    const actions = Array.isArray(result.actions) ? result.actions.slice(0, 1).filter(a =>
      a && a.type === "replace_range" && typeof a.text === "string" && a.text.length <= 1_000_000
    ).map(a => ({ type: "replace_range", start: 0, end: sourceText.length, text: a.text })) : [];
    return send(res, 200, {
      reply: String(result.reply || "ROB non ha prodotto una risposta."),
      expression: moods.has(result.expression) ? result.expression : "neutral",
      actions: request.canEdit ? actions : []
    }, origin);
  } catch (error) {
    return send(res, 500, { error: error.message || "Errore nel server ROB." }, origin);
  }
});

server.listen(port, host, () => {
  console.log("Server ROB attivo solo su questo computer.");
  console.log(`Indirizzo da copiare in ROB > Collegamento: http://${host}:${port}/api/rob?token=${token}`);
  console.log("La chiave API non viene stampata né salvata da questo server.");
});
