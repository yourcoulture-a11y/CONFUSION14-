/* Salvataggio: creazioni, bozze di recupero, impostazioni. */
window.C14 = window.C14 || {};
C14.modules = {};
C14.Store = (() => {
  const P = "c14dev:";
  const read = (k, def) => { try { const v = JSON.parse(localStorage.getItem(P + k)); return v === null ? def : v; } catch (e) { return def; } };
  const write = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const remove = k => { try { localStorage.removeItem(P + k); } catch (e) {} };
  const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const all = () => read("creations", []);
  return {
    read, write, remove, newId, all,
    get: id => all().find(c => c.id === id),
    put(item) {
      // Limite di Firestore: 1 MB per documento
      if (new Blob([JSON.stringify(item)]).size > 1000000) return "Troppo grande: supera 1 MB.";
      const list = all().filter(c => c.id !== item.id);
      list.unshift({ ...item, updatedAt: Date.now() });
      return write("creations", list) ? "" : "Spazio del browser esaurito: esporta e libera spazio.";
    },
    del: id => write("creations", all().filter(c => c.id !== id))
  };
})();
