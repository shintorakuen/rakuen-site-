/* Catalogue public : aucun secret ni HTML provenant du manifeste. */
(() => {
  "use strict";
  const validText = (value, limit) =>
    typeof value === "string" && value.trim().length > 0 && value.length <= limit;
  const validArray = (value, check) =>
    Array.isArray(value) && value.length > 0 && value.length <= 300 && value.every(check);
  const valid = data => data && data.schema === 1 &&
    typeof data.revision === "string" && /^[a-f0-9]{12}$/.test(data.revision) &&
    typeof data.published_at === "string" && Number.isFinite(Date.parse(data.published_at)) &&
    validArray(data.commandes, c => c && validText(c.name, 32) &&
      validText(c.signature, 500) && validText(c.description, 1000) && validText(c.groupe, 100)) &&
    ["fonctionnalites", "historique"].every(key =>
      validArray(data[key], entry => entry && validText(entry.title, 150) &&
        validText(entry.description, 3000)));
  const element = (tag, content) => {
    const node = document.createElement(tag);
    if (content !== undefined) node.textContent = content;
    return node;
  };
  function render(key, entries) {
    const fragment = document.createDocumentFragment();
    if (key === "commandes") {
      const groups = new Map();
      for (const command of entries) {
        if (!groups.has(command.groupe)) groups.set(command.groupe, []);
        groups.get(command.groupe).push(command);
      }
      const preferred = ["Identité et informations", "Progression", "Vie et interactions",
        "Conversation et apprentissage", "Gardiens", "Modération — permissions Discord requises",
        "Propriétaire"];
      const ordered = [...preferred.filter(title => groups.has(title)),
        ...Array.from(groups.keys()).filter(title => !preferred.includes(title))];
      for (const title of ordered) {
        const commands = groups.get(title);
        fragment.append(element("h2", title));
        const list = element("ul");
        list.className = "command-list";
        for (const command of commands) {
          const li = element("li");
          li.append(element("code", command.signature), element("br"),
            document.createTextNode(command.description));
          list.append(li);
        }
        fragment.append(list);
      }
    } else {
      const ordered = key === "historique"
        ? [...entries].sort((a, b) => b.ordre - a.ordre) : entries;
      for (const entry of ordered) {
        fragment.append(element("h2", entry.title));
        if (key === "historique") {
          const repere = element("p", entry.repere);
          repere.className = "history-repere";
          fragment.append(repere);
        }
        fragment.append(element("p", entry.description));
      }
    }
    return fragment;
  }
  async function load() {
    try {
      const response = await fetch("manifest-rakuen.json", {cache: "no-cache"});
      if (!response.ok) return;
      const data = await response.json();
      if (!valid(data)) return;
      const lists = Array.from(document.querySelectorAll("[data-rakuen-list]"));
      const updates = lists.filter(node => node.dataset.rakuenList !== "historique" ||
        (data.historique.every(entry => validText(entry.repere, 100) &&
          Number.isSafeInteger(entry.ordre) && entry.ordre > 0) &&
          new Set(data.historique.map(entry => entry.ordre)).size === data.historique.length))
        .map(node => [node, render(node.dataset.rakuenList,
        data[node.dataset.rakuenList])]);
      const date = new Intl.DateTimeFormat("fr-FR", {
        dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris"
      }).format(new Date(data.published_at));
      for (const [node, content] of updates) node.replaceChildren(content);
      for (const node of document.querySelectorAll("[data-rakuen-version]")) {
        node.textContent = "Révision publiée : " + data.revision + " · Publication : " + date + " (Paris)";
      }
    } catch {
      // La documentation de référence reste accessible si la publication échoue.
    }
  }
  load();
})();
