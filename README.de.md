# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | **Deutsch** | [Tiếng Việt](README.vi.md)

Ein Plugin, das K.I.T.T.s rotes Auge aus *Knight Rider* in die Statuszeile von Claude Code bringt.
Je mehr Tokens du verbrauchst, desto schneller wandert das Licht hin und her; daneben stehen die gesamten Tokens und die Kosten der Sitzung.
Statt des Scanners kannst du ein [Lagerfeuer oder eine Kerze](#lagerfeuer-und-kerze) anzünden und beim Brennen zusehen, während Claude arbeitet.
Auf Wunsch zeigt es auch Modell, Kontext, Git, Nutzungslimits und mehr an, sodass du kein weiteres Werkzeug für die Statuszeile brauchst.

![Animation: Das rote Licht wandert hin und her, wird bei steigendem Tokenverbrauch schneller und erlischt, wenn die Arbeit endet](images/scanner.gif)

| Lagerfeuer `/zcar fire` | Kerze `/zcar candle` |
| --- | --- |
| ![Animation: Ein Lagerfeuer lodert über den Holzscheiten und brennt zu Glut herunter, wenn die Arbeit endet](images/campfire.gif) | ![Animation: Eine Kerze flackert und erlischt, wenn die Arbeit endet; nur der Docht glüht rot nach](images/candle.gif) |

[![David Hasselhoff sitzt mit erhobenem Daumen auf der Motorhaube von K.I.T.T. (Link zu Namuwiki, auf Koreanisch)](images/knight-rider.png)](https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84)

- [Installation](#installation)
- [Einstellungen](#einstellungen)
- [Die Anzeige lesen](#die-anzeige-lesen)
- [Verwendung in Codex CLI (experimentell)](#verwendung-in-codex-cli-experimentell)
- [Deinstallation](#deinstallation)
- [Gut zu wissen](#gut-zu-wissen)
- [Datenschutz](#datenschutz)
- [Entwicklung](#entwicklung)

## Installation

### Voraussetzungen

- Claude Code 2.1.348 oder neuer wird empfohlen (mit dieser Version wurde das Plugin entwickelt und getestet)
- Claude Code im Terminal, im Code-Tab der Desktop-App (lokale Sitzungen) oder in der VS-Code-Erweiterung
- Ein Terminal mit True Color wird empfohlen

### In Claude Code

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Beantworte `Add marketplace?` mit `y` und wähle dann einen Geltungsbereich (Scope). Mit user steht das Plugin in allen Projekten zur Verfügung.

### In einer Shell

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Starte bereits geöffnete Claude-Code-Sitzungen neu.

### Von einer älteren Version aktualisieren

Was du mit `/zcar` gespeichert hast, bleibt beim Aktualisieren erhalten.

**In Claude Code**

1. Gib `/plugin` ein, wechsle zum Tab **Marketplaces** und wähle `zcar-statusline`.
2. Wähle **Update marketplace**. Damit wird die Liste neu geladen und das Plugin aktualisiert.
3. Gib `/reload-plugins` ein, um die neue Version in einer offenen Sitzung zu übernehmen. Andernfalls gilt sie ab dem nächsten Start von Claude Code.

Schalte im selben Menü die automatische Aktualisierung (auto-update) ein, um spätere Versionen automatisch zu erhalten.

**In einer Shell**

Führe beide Befehle nacheinander aus und starte Claude Code dann neu. Der erste lädt nur die Liste neu, daher ist auch der zweite nötig.

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**Version prüfen**

Dieser Befehl zeigt die installierte Version.

```
claude plugin list
```

## Einstellungen

### Elemente im Fenster auswählen

Gib in Claude Code `/zcar` ein, um das Einstellungsfenster zu öffnen. Änderungen erscheinen sofort in der Statuszeile und bleiben für spätere Sitzungen erhalten.

| Taste | Aktion |
| --- | --- |
| ↑ ↓ oder Tab | Zwischen den Elementen wechseln |
| Leertaste | Das gewählte Element weiterschalten: `aus → Zeile 1 → Zeile 2 → Zeile 3` |
| Esc | Fenster schließen |

`[1]`, `[2]` und `[3]` vor einem Element geben seine Zeile an; `[ ]` bedeutet, dass es ausgeschaltet ist. Auch die Schaltflächen oben erreichst du mit den Pfeiltasten und drückst sie mit der Leertaste. Das Fenster zeigt diese Reihenfolge oben an und unter den Schaltflächen einen Link, über den du dem Repository auf GitHub einen Stern geben kannst.

| Schaltfläche | Aktion |
| --- | --- |
| `Suggested` | Die vorgeschlagenen Elemente verwenden |
| `Clear` | Alle hinzugefügten Elemente ausschalten |
| `Hide own status line` / `Show own status line` | Die Ausgabe deiner eigenen `statusLine`-Einstellung aus- oder einblenden |
| `Colors: …` | Die beiden Farben ändern, die sich bei den Elementen abwechseln |
| `Light: …` | Der Reihe nach umschalten: `scanner → fire → candle` |

### Elemente per Befehl festlegen

Die Elemente erscheinen in der Reihenfolge, in der du sie eingibst. Ein `/` beginnt eine neue Zeile, bis zu drei Zeilen sind möglich.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Befehl | Aktion |
| --- | --- |
| `/zcar` | Das Einstellungsfenster öffnen |
| `/zcar <Element> … / <Element> …` | Genau diese Elemente in dieser Reihenfolge anzeigen |
| `/zcar default` | Die vorgeschlagenen Elemente verwenden |
| `/zcar off` | Alle hinzugefügten Elemente ausschalten (Scanner, Lagerfeuer oder Kerze bleiben) |
| `/zcar fire` / `/zcar candle` / `/zcar scanner` | Zum Lagerfeuer / zur Kerze / zum Scanner wechseln |
| `/zcar color <Farbe> <Farbe>` | Die beiden Farben festlegen, die sich bei den Elementen abwechseln |
| `/zcar color off` | Die Farben der Elemente ausschalten |

Ein im Fenster eingeschaltetes Element wird ans Ende seiner Zeile gesetzt. Wenn es auf die Reihenfolge ankommt, ist der Befehl daher einfacher.

### Lagerfeuer und Kerze

`/zcar fire` entzündet links über vier Zeilen ein Lagerfeuer anstelle des Scanners. Deine Elemente stehen daneben in den Zeilen 1 bis 3, `tok/s`, die Gesamtzahl und die Kosten in Zeile 4. `/zcar candle` zündet stattdessen eine Kerze an, die etwa halb so breit ist. `/zcar scanner` wechselt zurück. Auch mit der Schaltfläche `Light` im Fenster lässt sich das umstellen.

![Eine Statuszeile mit brennendem Lagerfeuer](images/campfire.gif)

![Eine Statuszeile mit brennender Kerze](images/candle.gif)

- Je mehr Tokens du verbrauchst, desto höher und lebhafter werden die Flammen. Wenn die Arbeit endet, bleiben vom Lagerfeuer nur Holzscheite und Glut und von der Kerze ein rot glühender Docht.
- Die Ausgabe einer eigenen `statusLine` steht ganz oben rechts neben dem Feuer, und die Elemente nutzen die übrigen Zeilen.
- Sind weniger als vier Zeilen frei, wird das Feuer kleiner gezeichnet.
- In Codex CLI wählst du es mit `light` in `~/.codex/zcar.json`. Codex zeigt höchstens drei Zeilen einer Statuszeile an, daher ist das Feuer dort drei Zeilen hoch.

### Farben der Elemente

Wähle zwei Farben, und die Elemente erhalten sie abwechselnd, jeweils als Hintergrund mit passender Textfarbe; die Trennzeichen `|` entfallen. Das gilt auch für `tok/s`, `total` und die Kosten in der letzten Zeile. Voreingestellt ist `amber + blue`; Einstellungen, die eine frühere Version ohne Farben gespeichert hat, bleiben ohne Farben. Jeder Druck auf die Schaltfläche `Colors` im Fenster wechselt zum nächsten Paar:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

Der Befehl nimmt zwei beliebige Farben an. Am besten heben sie sich voneinander ab, wenn du eine von den hellen Hintergründen mit dunklem Text (`cyan`, `teal`, `amber`) und eine von den satten Hintergründen mit hellem Text (`blue`, `purple`, `pink`) nimmst.

```
/zcar color teal pink
```

Nutzungswarnungen (Gelb, Rot) sowie das Grün und Rot von `diff` bleiben als Textfarbe erhalten, in einem zum jeweiligen Hintergrund passenden Ton. Terminals, in denen `NO_COLOR` gesetzt ist, zeigen keine Elementfarben.

### Verfügbare Elemente

| Name | Zeigt | Beispiel |
| --- | --- | --- |
| `model` | Modell | `Opus 5.5` |
| `effort` | Denkaufwand (Thinking effort) | `effort high` |
| `context` | Belegter Kontext in Tokens und Prozent | `ctx 46.0k/200k 23%` |
| `branch` | Git-Branch | `git main` |
| `diff` | Nicht committete Änderungen (versionierte Dateien) | `+81 -45` |
| `5h` / `5h-reset` | Nutzung des 5-Stunden-Blocks / Zeit bis zum Zurücksetzen | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Wöchentliche Nutzung / Zeit bis zum Zurücksetzen | `week 5%` / `week reset 3d 4h` |
| `week-opus` / `week-sonnet` / `week-fable` | Wöchentliche Nutzung eines einzelnen Modells | `week opus 12%` |
| `cwd` | Arbeitsverzeichnis | `~/app` |
| `tokens` | Tokens der Sitzung: Eingabe (mit Cache-Schreibvorgängen) / Ausgabe / Cache-Lesevorgänge | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Anteil der Eingabe, der aus dem Cache gelesen wurde | `cache hit 93%` |
| `duration` | Zeit seit Beginn der Sitzung | `session 1h 5m` |
| `turns` | Gesendete Prompts | `prompts 12` |
| `version` | Version von Claude Code | `v2.1.348` |

Die vorgeschlagenen Elemente sind `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

### Wenn ein Element nicht erscheint

- **Sein Wert ist noch nicht bekannt.** Ein Element ohne Wert wird ausgeblendet. `context` erscheint nach der ersten Antwort. `effort` beginnt mit der eingestellten Stufe oder mit der zuletzt bei diesem Modell verwendeten; gibt es keine von beiden, erscheint es nach der ersten Anfrage.
- **Es ist kein Platz.** Eine Statuszeile hat insgesamt fünf Zeilen. Belegt deine eigene `statusLine` drei davon, passt neben dem Scanner nur noch eine Zeile, und die letzten Zeilen werden zuerst ausgeblendet. `Hide own status line` im Fenster schafft Platz.
- **Das Modell hat kein eigenes Limit.** `week-opus`, `week-sonnet` und `week-fable` erscheinen nur, wenn dein Konto ein wöchentliches Limit für dieses Modell hat.
- **Du nutzt kein Abo.** Die Elemente `5h` und `week` erscheinen nur, wenn du mit einem claude.ai-Abo angemeldet bist.

Die Nutzung wird ab 60 % gelb und ab 85 % rot. Die Werte werden rund um jede Anfrage und alle 10 Sekunden aktualisiert; die wöchentliche Nutzung einzelner Modelle wird höchstens einmal alle 5 Minuten abgefragt.

### Geschwindigkeit und Farben ändern

Klone das Repository, bearbeite die folgenden Konstanten und führe `claude --plugin-dir <Ordner>` aus.

| Konstante | Standard | Bedeutung |
| --- | --- | --- |
| `WINDOW_MS` in `shared/rate.ts` | `5000` | Zeitraum, dessen Nutzung die Geschwindigkeit bestimmt, in Millisekunden |
| `TRACK_CELLS` in `shared/scanner.ts` | `24` | Breite des Scanners in Zellen |
| `MIN_SPEED` / `MAX_SPEED` in `shared/scanner.ts` | `4` / `44` | Niedrigste / höchste Geschwindigkeit in Zellen pro Sekunde |
| `MAX_RATE` in `shared/scanner.ts` | `5000` | `tok/s`, bei denen der Scanner seine Höchstgeschwindigkeit erreicht |
| `BASE_HEAT` in `shared/scene.ts` | `0.75` | Stärke des Feuers beim Arbeiten ohne Tokens, 0 bis 1 |
| `MIN_PACE` / `MAX_PACE` in `shared/scene.ts` | `0.8` / `1.7` | Wie schnell sich die Flammen bewegen |
| `MAX_RATE` in `shared/scene.ts` | `5000` | `tok/s`, bei denen das Feuer am höchsten brennt |
| `columns` in `shared/campfire.ts` | `13` | Breite des Lagerfeuers in Zellen |

Die Farben des Scanners stehen in `LAMP` (die Lampen) und `HOUSING` (der Schein dahinter) in `shared/scanner.ts`, die der Flammen in `FLAME` in `shared/scene.ts`.

## Die Anzeige lesen

![Eine Statuszeile mit Modell, Effort, Git, Kontext, Nutzungslimits und Token-Aufschlüsselung auf drei Zeilen mit farbigem Hintergrund, darunter der rote Scanner, Tokens pro Sekunde, gesamte Tokens und Kosten](images/color-snapshot.png)

| Anzeige | Bedeutung |
| --- | --- |
| Scanner | Bewegt sich umso schneller, je mehr Tokens in den letzten 5 Sekunden verbraucht wurden. Er wird langsamer und erlischt, wenn die Arbeit endet. |
| Lagerfeuer, Kerze | Brennt umso höher und lebhafter, je mehr Tokens in den letzten 5 Sekunden verbraucht wurden. Das Feuer brennt herunter, wenn die Arbeit endet. |
| `1.2k tok/s` | Durchschnittliche Tokens pro Sekunde in den letzten 5 Sekunden; `idle` im Ruhezustand |
| `total 2.73M tok` | Alle in dieser Sitzung verbrauchten Tokens |
| `~$3.41` | Geschätzte Kosten dieser Sitzung, derselbe Wert wie bei `/cost` |

In einem Terminal, in dem die Umgebungsvariable `NO_COLOR` die Farben abschaltet, wird die Helligkeit mit schattierten Zeichen dargestellt, auch bei Lagerfeuer und Kerze.

![Der Scanner während der Arbeit, ohne Farbe mit schattierten Zeichen gezeichnet](images/no-color-snapshot.png)

### Geschwindigkeit des Scanners und Stärke des Feuers

| Durchschnitt über 5 Sekunden | Geschwindigkeit des Scanners | Stärke von Lagerfeuer oder Kerze |
| --- | --- | --- |
| 0 tok/s (bei der Arbeit, etwa beim Ausführen eines Tools) | 4 Zellen pro Sekunde | 75 % |
| 60 tok/s | etwa 23 Zellen pro Sekunde | etwa 87 % |
| 700 tok/s | etwa 35 Zellen pro Sekunde | etwa 94 % |
| 5.000 tok/s oder mehr | 44 Zellen pro Sekunde (Höchstgeschwindigkeit) | 100 % |

### Was gezählt wird

| Tokens | `tok/s` | `total` |
| --- | :---: | :---: |
| Eingabe | ✓ | ✓ |
| Cache-Schreibvorgänge | ✓ | ✓ |
| Ausgabe | ✓ | ✓ |
| Cache-Lesevorgänge | | ✓ |

- Von Subagenten verbrauchte Tokens sind enthalten.
- Cache-Lesevorgänge zählen nicht zu `tok/s`, weil jede Anfrage die gesamte Unterhaltung erneut liest und der Scanner sonst ständig mit Höchstgeschwindigkeit liefe.
- Ausgaben, die noch geschrieben werden, werden anhand ihrer Länge geschätzt und am Ende der Antwort mit dem Wert der API korrigiert.

## Verwendung in Codex CLI (experimentell)

Dasselbe Repository lässt sich auch als Plugin für Codex CLI installieren. Eigene Statuszeilen sind in Codex noch eine experimentelle Funktion und können sich ändern.
Erforderlich sind Codex CLI 0.173 oder neuer und Node.js 22.18 oder neuer.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Starte Codex neu und wähle dann `/statusline` → **Choose a status line provider** → **zcar statusline**.

Die Elemente legst du in `~/.codex/zcar.json` fest. Ein `/` beginnt eine neue Zeile, und eine gespeicherte Änderung erscheint nach etwa einer Sekunde.

```json
{
  "items": "model effort branch / context 5h week",
  "colors": "amber blue",
  "light": "fire"
}
```

| Element | Zeigt |
| --- | --- |
| `model` | Modell |
| `effort` | Denkaufwand (Reasoning effort) |
| `context` | Belegter Kontext und sein Anteil am Kontextfenster |
| `branch` | Git-Branch |
| `diff` | Seit dem letzten Commit hinzugefügte und entfernte Zeilen |
| `5h` | Nutzung des 5-Stunden-Limits |
| `5h-reset` | Zeit bis zum Zurücksetzen des 5-Stunden-Limits |
| `week` | Nutzung des Wochenlimits |
| `week-reset` | Zeit bis zum Zurücksetzen des Wochenlimits |
| `cwd` | Arbeitsverzeichnis |
| `tokens` | Eingabe-, Ausgabe- und Cache-Tokens |
| `cache-hit` | Trefferquote des Prompt-Caches |
| `duration` | Zeit seit dem Anlegen der Unterhaltung |
| `version` | Version von Codex |

- Farben: zwei verschiedene aus `cyan teal amber blue purple pink` oder `off`
- Licht (`light`): `scanner` (Standard), `fire` (Lagerfeuer) oder `candle` (Kerze)
- Ist der Name eines Elements oder einer Farbe falsch, erscheint anstelle der zweiten Elementzeile ein Hinweis wie `zcar: Unknown item: …`. Bei einem falschen Element werden stattdessen die vorgeschlagenen Elemente angezeigt.
- Elemente, für die Codex keinen Wert sendet, werden weggelassen.

![Eine dreizeilige Statuszeile in Codex CLI mit brennendem Lagerfeuer](images/codex-campfire.png)

![Eine dreizeilige Statuszeile in Codex CLI mit brennender Kerze](images/codex-candle.png)

Codex zeichnet die Statuszeile nur einmal pro Sekunde neu. Deshalb bewegt sich das Licht des Scanners ruckweise und mit gleichbleibender Geschwindigkeit, solange Tokens verbraucht werden, und Lagerfeuer und Kerze ändern einmal pro Sekunde ihre Form. Es werden nur drei Zeilen angezeigt, daher folgen die Elemente der dritten Zeile auf die Kosten. Ein `/zcar`-Fenster gibt es nicht. Einzelheiten und eine Anleitung zum Entfernen stehen in [codex/README.md](codex/README.md) (auf Koreanisch).

## Deinstallation

### Vorübergehend ausschalten

Führe dies in einer Shell aus und starte Claude Code dann neu. Mit `enable` statt `disable` schaltest du das Plugin wieder ein.

```
claude plugin disable zcar-statusline@zcar-statusline
```

### Vollständig entfernen

1. Deinstalliere das Plugin. In Claude Code geht das auch mit `/plugin uninstall zcar-statusline`.

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   Wenn du es in einem anderen Geltungsbereich als user installiert hast, füge `--scope project` oder `--scope local` hinzu.

2. Entferne den Marketplace, der bei der Installation hinzugefügt wurde.

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. Was du mit `/zcar` gespeichert hast, bleibt nach der Deinstallation erhalten. Brauchst du es nicht mehr, lösche in `~/.claude/plugins/store/` die Datei, deren Name mit `zcar-statusline_` beginnt. Behältst du sie, sind deine Einstellungen nach einer erneuten Installation wieder da.

4. Starte alle geöffneten Claude-Code-Sitzungen neu.

Wenn du `statusLine` aus `settings.json` entfernt hast, bleibt die Statuszeile leer, bis du den Eintrag wiederherstellst.

## Gut zu wissen

- **Die Kosten sind eine Schätzung, nicht deine Rechnung.** Nutzung, die ein Abo abdeckt, wird nicht in dieser Höhe berechnet.
- Eingabe-Tokens werden am Ende einer Antwort auf einmal gezählt, daher kann die Geschwindigkeit in diesem Moment sprunghaft steigen.
- Anfragen, die die Engine von sich aus stellt, etwa zum Komprimieren der Unterhaltung, sind nicht in `total` enthalten.
- Hat die Statuszeile keine Zeile mehr frei, steht der Scanner oder das Feuer links neben deiner eigenen Ausgabe oder wird nicht angezeigt.

## Datenschutz

- **Netzwerk:** Mit den vorgeschlagenen Elementen wird keine Anfrage gesendet. Nur wenn `week-opus`, `week-sonnet` oder `week-fable` eingeschaltet ist, fragt das Plugin beim Server von Anthropic (`api.anthropic.com`) die Nutzung deines Kontos ab. Die Anmeldedaten fügt Claude Code selbst hinzu; das Plugin kann sie nicht sehen.
- **Gespeichert:** Nur deine `/zcar`-Einstellungen, die abgefragte Nutzung einzelner Modelle und der zuletzt bei jedem Modell verwendete Effort werden gespeichert, und zwar auf diesem Computer.
- **Gelesen:** Um Tokens zu zählen, die vor der Installation oder in früheren Läufen verbraucht wurden, liest das Plugin die Protokolle der aktuellen Sitzung und ihrer Subagenten und verwendet daraus nur die Tokenzahlen.
- **Befehle:** Es führt `git` aus, solange `branch` oder `diff` eingeschaltet oder das Einstellungsfenster geöffnet ist.

## Entwicklung

```
claude --plugin-dir .       # ohne Installation aus diesem Ordner starten
claude plugin test .        # Tests ausführen
claude plugin validate .    # Manifest und Module prüfen
node --test codex/tests/check.mjs  # Codex-Version prüfen
npx -p typescript@5 tsc -p .  # Typen prüfen, sobald der erste Befehl sie erzeugt hat
```

| Datei | Aufgabe |
| --- | --- |
| **`claude/`** | **Für Claude Code** |
| `claude/hooks.json` | Nennt das Modul, das Claude Code lädt |
| `claude/register.tsx` | Bindet Ereignisse an, zählt Tokens, führt `/zcar` aus |
| `claude/statusline.tsx` | Zeichnet die Anzeige für das Terminal |
| `claude/band.tsx` | Zeichnet die Anzeige für die Desktop-App und VS Code |
| `claude/pane.tsx` | Das Einstellungsfenster: Schaltflächen und Tasten |
| `claude/meter.ts` | Misst die Geschwindigkeit und bewegt das Licht |
| `claude/totals.ts` | Summiert Tokens und Kosten der Sitzung |
| `claude/facts.ts`, `claude/effort.ts` | Sammeln, was die Elemente anzeigen |
| `claude/settings.ts` | Speichert die gewählte Anordnung |
| `claude/theme.ts` | Die Warnfarben, wenn kein Hintergrund gefärbt ist |
| `claude/limits.ts` | Fragt die wöchentliche Nutzung einzelner Modelle ab und wertet sie aus |
| **`codex/`** | **Für Codex CLI** |
| `codex/statusline.mjs`, `codex/provider.ts` | Der MCP-Server hinter der Statuszeile und was er zeichnet |
| `codex/resolve.mjs` | Lässt Node die gemeinsamen Module finden |
| `codex/fire.ts` | Zeichnet Lagerfeuer und Kerze in dem Format, das Codex erwartet |
| `codex/mcp.json` | Wie der Server gestartet wird |
| **`shared/`** | **Code, den beide Plugins verwenden** |
| `shared/items.ts` | Die verfügbaren Elemente und ihre Schreibweise |
| `shared/colors.ts` | Hintergrund- und Textfarben der Elemente und ihre Paare |
| `shared/layout.ts` | Verteilt Elemente auf Zeilen und liest die Argumente von `/zcar` |
| `shared/display.ts` | Was beide Anzeigen gemeinsam haben: Zeilen, Werte und Warnfarben |
| `shared/rate.ts` | Tokens pro Sekunde in den letzten 5 Sekunden |
| `shared/git.ts` | Liest Branch und Diff |
| `shared/scanner.ts` | Geschwindigkeit, Nachleuchten und Farben des Scanners |
| `shared/campfire.ts` | Zeichnet Flammen, Holzscheite und Funken des Lagerfeuers |
| `shared/candle.ts` | Zeichnet die Kerze und ihre Flamme |
| `shared/scene.ts` | Setzt beide Feuer in Zeichen und Farben um und bestimmt ihre Stärke |
| `shared/usage.ts` | Summiert die Nutzung und formatiert Zahlen |
| `*/tests/` | Die Tests des jeweiligen Ordners |
| `.claude-plugin/`, `.codex-plugin/`, `.agents/` | Die Manifeste; sie liegen im Stammverzeichnis, weil die Installation sie dort sucht |

Mit `--plugin-dir` werden die `/zcar`-Einstellungen getrennt von denen des installierten Plugins gespeichert.

## Lizenz

[MIT](LICENSE), ausgenommen `images/knight-rider.png`; dieses Bild wird mit Genehmigung verwendet und bleibt Eigentum des Rechteinhabers.

---

Ein inoffizielles Fanprojekt ohne Verbindung zu den Rechteinhabern von *Knight Rider*, zu Anthropic oder zu OpenAI.
