/* Classificatore locale TF-IDF/k-nearest-example addestrato dai dati ROB inclusi nella pagina. */
window.C14 = window.C14 || {};
C14.RobClassifier = (() => {
  const stop = new Set(["che","cosa","come","quando","dove","quale","quali","sono","puoi","perche","con","una","uno","gli","delle","della","dello","alla","allo","agli","per","nel","nella","dalla","dallo","vorrei","voglio","fammi","fai","crea","creare","aggiungi","fare","dare","questo","questa","mio","mia","miei","mie","the","and","are","you","what","how","does","this","that"]);
  const plain = value => String(value || "").toLocaleLowerCase("it").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  function features(value) {
    const tokens = plain(value).split(/\s+/).filter(w => w.length > 1 && !stop.has(w));
    const out = tokens.slice();
    for (let i = 0; i < tokens.length - 1; i++) out.push(tokens[i] + "_" + tokens[i + 1]);
    return out;
  }
  function train(dataset) {
    const documents = [], frequency = new Map();
    for (const intent of dataset?.intents || []) for (const phrase of intent.examples || []) {
      const counts = new Map();
      for (const token of features(phrase)) counts.set(token, (counts.get(token) || 0) + 1);
      if (!counts.size) continue;
      for (const token of counts.keys()) frequency.set(token, (frequency.get(token) || 0) + 1);
      documents.push({ intent: intent.id, module: intent.module, example: phrase, counts });
    }
    if (!documents.length) return null;
    const n = documents.length;
    const idf = token => Math.log(1 + (n + 1) / ((frequency.get(token) || 0) + 1));
    const vectors = documents.map(doc => {
      const values = new Map(); let norm = 0;
      for (const [token, count] of doc.counts) { const weight = (1 + Math.log(count)) * idf(token); values.set(token, weight); norm += weight * weight; }
      return { intent: doc.intent, module: doc.module, example: doc.example, values, norm: Math.sqrt(norm) || 1 };
    });
    return {
      exampleCount: n,
      intentCount: new Set(documents.map(d => d.intent)).size,
      classify(message) {
        const counts = new Map();
        for (const token of features(message)) counts.set(token, (counts.get(token) || 0) + 1);
        if (!counts.size) return null;
        const query = new Map(); let norm = 0;
        for (const [token, count] of counts) { const weight = (1 + Math.log(count)) * idf(token); query.set(token, weight); norm += weight * weight; }
        norm = Math.sqrt(norm) || 1;
        const best = new Map();
        for (const doc of vectors) {
          let dot = 0;
          for (const [token, weight] of query) dot += weight * (doc.values.get(token) || 0);
          const score = dot / (norm * doc.norm), previous = best.get(doc.intent);
          if (!previous || score > previous.score) best.set(doc.intent, { score, module: doc.module, example: doc.example });
        }
        const ranked = [...best].map(([intent, result]) => ({ intent, module: result.module, example: result.example, score: result.score })).sort((a, b) => b.score - a.score);
        if (!ranked.length || ranked[0].score < 0.12) return null;
        return { ...ranked[0], margin: ranked[0].score - (ranked[1]?.score || 0), alternatives: ranked.slice(1, 4) };
      }
    };
  }
  const dataset = window.C14_ROB_TRAINING;
  const model = train(dataset);
  return {
    classify: message => model?.classify(message) || null,
    intents: () => (dataset?.intents || []).map(({ id, module, purpose }) => ({ id, module, purpose })),
    status: () => ({ trained: !!model, examples: model?.exampleCount || 0, intents: model?.intentCount || 0 })
  };
})();
