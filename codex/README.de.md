# zcar-statusline für Codex CLI (experimentell)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | **Deutsch** | [Tiếng Việt](README.vi.md)

Ein MCP-Server, der in der benutzerdefinierten Statuszeile von Codex CLI ein wanderndes Licht, die Token-Geschwindigkeit und Sitzungsinfos anzeigt.
Statt des Scanners kannst du auch ein Auto mit dem Scanner in der Front, ein Lagerfeuer oder eine Kerze anzeigen.
Benutzerdefinierte Statuszeilen sind in Codex noch experimentell, die Schnittstelle kann sich also ändern.

| Auto `$zcar car` oder `$zcar kitt` |
| :---: |
| ![Eine dreizeilige Statuszeile in Codex CLI mit dem Auto und seinem Scanner](../images/codex-car.png) |

## Installation

Benötigt werden Codex CLI 0.173 oder neuer und Node.js 22.18 oder neuer.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Starte Codex neu und wähle `/statusline` → **Choose a status line provider** → **zcar statusline**.

### Aktualisierung

Führe dies in einem Terminal aus, beende dann Codex und starte es erneut. Deine Einstellungen bleiben erhalten.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Einstellungen

Gib in Codex `$zcar` ein, wähle den Skill zcar aus der Liste und schreib dahinter, was du ändern willst. Ohne weitere Angabe öffnet sich der Einstellungsbildschirm in einem neuen Fenster: mit ↑/↓ bewegen, mit Leertaste und ←/→ ändern; jede Änderung wird sofort gespeichert. Das Fenster öffnet sich nur unter Windows; unter macOS und Linux wird dir der Befehl für ein Terminal genannt.

| Eingabe | Wirkung |
| --- | --- |
| `$zcar` | Öffnet den Einstellungsbildschirm in einem neuen Fenster |
| `$zcar owl`, `$zcar kitt` … | Wählt die Figur |
| `$zcar sign eins / zwei` | Zeigt deine eigenen Worte auf der Anzeigetafel, eine oder zwei Zeilen |
| `$zcar model effort branch / context 5h week` | Wählt die Elemente |
| `$zcar color amber blue`, `$zcar color off` | Wählt die zwei Hintergrundfarben oder keine |
| `$zcar off` | Schaltet alle Elemente aus |
| `$zcar default` | Stellt die empfohlenen Elemente wieder her |

Ein `/` beginnt eine neue Zeile, und eine Änderung erscheint nach etwa einer Sekunde.

Es ist ein Skill, weil ein Codex-Plugin keinen Slash-Befehl wie `/zcar` hinzufügen kann. Das Modell führt den Einstellungsbefehl für dich aus. Das kostet ein paar Tokens, und Codex fragt eventuell nach, bevor die Einstellungsdatei außerhalb des Arbeitsbereichs geschrieben wird.

| Element | Zeigt |
| --- | --- |
| `model` | Modell |
| `effort` | Denkaufwand |
| `context` | Genutzter Kontext und sein Anteil am Fenster |
| `branch` | Git-Branch |
| `diff` | Hinzugefügte und entfernte Zeilen seit dem letzten Commit |
| `5h` | Nutzung des 5-Stunden-Limits |
| `5h-reset` | Zeit bis zum Zurücksetzen des 5-Stunden-Limits |
| `5h-pace` | Wohin die 5-Stunden-Nutzung führt: die Zeit, bis sie aufgebraucht ist, wenn vor dem Zurücksetzen, sonst die Nutzung beim Zurücksetzen |
| `week` | Nutzung des Wochenlimits |
| `week-reset` | Zeit bis zum Zurücksetzen des Wochenlimits |
| `week-pace` | Wohin die Wochennutzung führt, auf dieselbe Weise |
| `cwd` | Arbeitsordner |
| `tokens` | Eingabe-, Ausgabe- und Cache-Tokens |
| `cache-hit` | Cache-Trefferquote |
| `duration` | Zeit seit dem Anlegen der Unterhaltung |
| `version` | Codex-Version |

- Elemente: Ein `/` beginnt eine neue Zeile, höchstens vier Zeilen. Codex zeigt höchstens drei Zeilen einer Statuszeile an, daher folgen die Elemente der dritten und vierten Zeile auf die Kosten. `off` zeigt nur das Licht, die Tokens und die Kosten.
- Farben: zwei verschiedene Farben oder `off`. `cyan teal amber blue purple pink`
- Licht: `scanner` (Standard), `fire` (Lagerfeuer) oder `candle` (Kerze). Lagerfeuer und Kerze belegen links drei Zeilen, die Elemente rechts die Zeilen 1 und 2, Tokens und Kosten die Zeile 3. `wave` (Wellen), `rocket` (Rakete), `penguin` (Pinguin), `cat` (Katze), `puppy` (Welpe), `owl` (Eule), `coffee` (Kaffee), `fish` (Aquarium), `train` (Zug), `sebae` / `bow` (Neujahrsverbeugung), `hourglass` (Sanduhr), `volcano` (Vulkan), `ecg` (EKG), `battery` (Batterie), `weather` (Wetter), `sheep` (rotes Schaf): auch sie belegen links drei Zeilen. `kitt` / `car` (ein Auto mit dem Scanner in der Front) belegt ebenfalls links drei Zeilen.
- `$zcar sign eins / zwei`: zeigt deine eigenen Worte auf der Anzeigetafel, in einer oder zwei Zeilen mit je höchstens 30 Spalten.
- Elemente, für die Codex keinen Wert liefert, zeigen `0` oder `--`.
- Ist dein Git älter als 2.26, wird `diff` nicht angezeigt: Bevor zcar den Diff liest, liest es die Git-Konfiguration, und dafür braucht es Git 2.26 oder neuer.
- Git führt nichts aus, was ein Ordner festlegt. `branch` und `diff` starten alle paar Sekunden `git` im Arbeitsordner. Ein Ordner, der mit seinem eigenen `.git` kommt, etwa aus einem entpackten Archiv, kann in seiner Konfiguration Befehle festlegen, die `git diff` ausführen würde: `core.fsmonitor` oder `clean` bzw. `process` eines Filters. zcar schaltet sie ab. Filter aus deiner eigenen Git-Konfiguration, etwa die von Git LFS, laufen weiter; Änderungen an Dateien unter einem Filter des Ordners werden ohne ihn gezählt, Änderungen in Submodulen gar nicht. Behoben in 0.2.4. Seit 0.3.1 holt `git diff` auch keine fehlenden Objekte mehr von einem Remote, das der Ordner angibt, was dessen `core.sshCommand` ausführen konnte, und unter Windows wird eine `git.exe` im Ordner nicht mehr anstelle von Git ausgeführt. Hol dir wie oben beschrieben die neue Version, wenn du eine ältere nutzt.

### Ohne Farbe

In einem Terminal mit gesetztem `NO_COLOR` werden die Elemente statt durch Hintergrundfarben durch `|` getrennt, und die Helligkeit des Scanners wird mit schattierten Zeichen (`·░▒▓█`) dargestellt. Die übrigen Lichter werden als ASCII-Art gezeichnet; der Scanner des Autos ist ebenso schattiert.

## Unterschiede zur Version für Claude Code

- Codex zeichnet die Statuszeile etwa einmal pro Sekunde neu, daher gleitet das Licht nicht, sondern springt vier Felder pro Sekunde weiter. Das Intervall ist von Codex fest vorgegeben, öfter lässt sich nicht zeichnen. Die Geschwindigkeit ist konstant, und das Licht bewegt sich nur, solange Tokens verbraucht werden. Auch Lagerfeuer und Kerze ändern einmal pro Sekunde ihre Form.
- Codex zeigt höchstens drei Zeilen einer Statuszeile an, daher werden das vierzeilige Lagerfeuer und die Kerze drei Zeilen hoch gezeichnet.
- Tokens pro Sekunde werden daraus berechnet, wie stark die Gesamtzahl in den letzten fünf Sekunden gestiegen ist. Cache-Lesezugriffe zählen nicht mit.
- `duration` wird ab dem Anlegen des Threads gemessen, daher zeigt ein fortgesetzter Thread eine lange Zeit.
- Es gibt kein `turns`, `week-opus`, `week-sonnet` oder `week-fable`. Der Einstellungsbildschirm öffnet sich in einem eigenen Fenster, nicht in Codex.
- Die Kosten werden nur angezeigt, wenn Codex sie liefert.
- Das Licht wird violett, wenn der Kontext 85% des Fensters erreicht, da Codex nicht mitteilt, wann es komprimiert. Die Farben für eine wartende Eingabe, ein laufendes Werkzeug und einen beendeten Durchgang gibt es nur in der Version für Claude Code. Aus demselben Grund zeigt der Sitzungsstatus, der immer vor `tok/s` steht, nur `ctx full`, `working` und `idle`.

## Entwicklung

```
node --test codex/tests/check.mjs          # Tests
npm --prefix codex install                 # Typprüfer installieren (einmalig)
npm --prefix codex run types               # Typprüfung
codex plugin marketplace add ./            # deinen Klon als Marketplace hinzufügen
codex plugin add zcar-statusline@zcar-statusline
```

Bei der Installation werden die Dateien in den Cache von Codex kopiert. Erhöhe nach einer Änderung daher die Version in `.codex-plugin/plugin.json` und installiere neu.

## Deinstallation

Wähle in `/statusline` einen anderen Anbieter und führe dann aus:

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` bleibt erhalten; lösche die Datei, wenn du sie nicht mehr brauchst.
