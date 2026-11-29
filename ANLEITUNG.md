# Einladung Maja & Eric: Einrichtung

Zwei Teile:
1. **Google Sheet:** Gästeliste und Zusagen. Nur ihr seht es.
2. **GitHub Pages:** die Einladungsseite. Öffentlich, enthält aber keine Gästenamen.

---

## Teil 1: Google Sheet (ca. 10 Minuten)

1. Neues Google Sheet anlegen, Name z. B. `Hochzeit Maja & Eric`.
2. **Erweiterungen → Apps Script**. Den vorhandenen Code löschen, den Inhalt von `apps-script/Code.gs` einfügen und speichern.
3. Zurück im Sheet die Seite neu laden. Oben erscheint das Menü **Einladungen**.
4. **Einladungen → 1. Tabellen einrichten.** Google fragt einmal nach Berechtigungen: auf „Erweitert → Trotzdem öffnen“ klicken. Das ist euer eigenes Skript.
   Danach gibt es drei Tabs: `Gäste`, `Zusagen`, `Übersicht`.
5. Im Tab **Gäste** pro Haushalt eine Zeile ausfüllen:

   | Code | Umschlag | Anrede | Erwachsene | Kind | Zusatz |
   |---|---|---|---|---|---|
   | *(leer lassen)* | Familie Müller | Liebe Familie Müller, | 2 | ja | Patentante Maja freut sich besonders auf … |
   | | Jonas | Lieber Jonas, | 1 | | |
   | | Robin & Ronja | Lieber Robin, liebe Ronja, | 2 | | |

   - **Anrede:** immer komplett ausschreiben, bei mehreren Personen alle Namen (`Lieber Robin, liebe Ronja,`).
   - **Zusatz:** optional, ein ganzer Satz. Er erscheint als eigene Zeile unter der Anrede. Keine Namen hier.

6. **Einladungen → 2. Codes & Links erzeugen.** In der Spalte `Link` steht danach für jeden Haushalt der persönliche Link.
7. Web-App veröffentlichen: im Apps-Script-Editor **Bereitstellen → Neue Bereitstellung → Typ: Web-App**
   - Ausführen als: **Ich**
   - Zugriff: **Jeder**

   → **Bereitstellen**, dann die URL kopieren (endet auf `/exec`).

> **Wichtig:** Wenn ihr den Code später ändert, nicht neu bereitstellen, sondern **Bereitstellungen verwalten → Bearbeiten → Version: Neue Version**. Sonst ändert sich die URL.

## Teil 2: Die URL in die Seite eintragen

In `index.html` ganz oben im Script:

```js
api: "https://script.google.com/macros/s/…/exec",
```

Damit ist die Seite live: echte Google-Karte, Gäste werden über den Code geladen, Zusagen landen im Sheet.

## Teil 3: GitHub Pages

1. Repo `maja-eric` ist angelegt und befüllt, die Web-App-URL ist eingetragen.
2. Auf GitHub: **Settings → Pages → Source: Deploy from a branch → Branch: `main` / `(root)` → Save**.
3. Nach 1–2 Minuten ist die Seite erreichbar: `https://robinkober-droid.github.io/maja-eric/`

## Testen, bevor ihr verschickt

- Euren eigenen Link aus dem Sheet öffnen, zusagen, im Tab `Zusagen` nachsehen.
- Link noch einmal öffnen: Die Antwort ist vorausgefüllt und lässt sich ändern. Es entsteht keine doppelte Zeile.
- Die Seite ohne `#code` öffnen: Das Formular ist gesperrt.
- Den Link per WhatsApp an euch selbst schicken: Das Vorschaubild sollte erscheinen.
- Die Testzeile danach im Tab `Zusagen` löschen.

## Was wo geändert wird

| Was | Wo |
|---|---|
| Gäste, Anrede, Personenzahl | Google Sheet, Tab `Gäste` |
| Uhrzeit, Frist, Hotel, Geschenke, Kontakt, Ablauf | `index.html` → `CONFIG` |
| Uhrzeit bestätigt | `timeConfirmed: true` |
