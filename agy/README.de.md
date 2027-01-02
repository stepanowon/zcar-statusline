# zcar-statusline für Antigravity CLI (experimentell)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | **Deutsch** | [Tiếng Việt](README.vi.md)

Zeigt in vier Zeilen der Statuszeile von Antigravity CLI (`agy`) eine Figur, die sich bewegt, solange Tokens verbraucht werden, dazu die Token-Geschwindigkeit und Angaben zur Sitzung. Das ist noch experimentell und kann sich ändern.

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## Installation

Benötigt werden Antigravity CLI 1.6.2 oder neuer (getestet mit 1.6.4), Node.js 22.18 oder neuer und Git.

Installiere das Plugin in einem Terminal.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

Starte dann `agy` neu und schalte die Statuszeile ein. Das ist einmal nötig, weil ein Plugin eine Statuszeile nicht selbst einrichten kann.

```
/zcar-statusline:agy:zcar on
```

**Beende `agy` danach und starte es erneut**, damit die Statuszeile erscheint.

`/zcar-statusline:agy:zcar on` trägt die Statuszeile in `~/.gemini/antigravity-cli/settings.json` ein. Verwendest du eine andere, bleibt sie unverändert, und du wirst zuerst darauf hingewiesen.

### Aktualisierung

Führe dies in einem Terminal aus, beende dann `agy` und starte es erneut. Deine Einstellungen bleiben erhalten.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### Ohne das Plugin

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

Du kannst es auch aus einem Klon verwenden. Führe `/skills reload` und dann `/zcar on` aus. Wenn du den Klon verschiebst, wiederhole beide Schritte. Installiere es nicht neben dem Plugin.

## Einstellungen

| Eingabe | Wirkung |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | Schaltet die Statuszeile ein |
| `/zcar` | Öffnet den Einstellungsbildschirm in einem neuen Fenster |
| `/zcar cat`, `/zcar kitt` … | Wählt die Figur |
| `/zcar sign eins / zwei` | Zeigt deine eigenen Worte auf der Anzeigetafel, eine oder zwei Zeilen |
| `/zcar model effort / context week` | Wählt die Elemente. Ein `/` beginnt eine neue Zeile, höchstens vier; die vierte folgt auf die Kosten |
| `/zcar color amber blue`, `/zcar color off` | Wählt die zwei Hintergrundfarben oder keine |
| `/zcar off` | Schaltet alle Elemente aus |
| `/zcar default` | Stellt alle Standardwerte wieder her |
| `/zcar remove` | Nimmt die Statuszeile aus den Einstellungen |

Figuren: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. Standard ist `cat`.

| Element | Anzeige |
| --- | --- |
| `model` | Modell |
| `effort` | Denkaufwand |
| `context` | Genutzter Kontext und sein Anteil am Fenster |
| `branch` | Git-Branch |
| `diff` | Hinzugefügte und entfernte Zeilen seit dem letzten Commit |
| `week` | Nutzung des Wochenlimits |
| `week-reset` | Zeit bis zum Zurücksetzen des Wochenlimits |
| `week-pace` | Wohin die Wochennutzung führt: die Zeit, bis das Limit aufgebraucht ist, falls vor dem Zurücksetzen, sonst die Nutzung beim Zurücksetzen |
| `cwd` | Arbeitsordner |
| `cache-hit` | Cache-Trefferquote |
| `version` | Antigravity CLI-Version |

`/zcar` ist ein Skill: Das Modell führt den Einstellungsbefehl für dich aus. Das kostet ein paar Tokens, und `agy` fragt eventuell nach. Die Einstellungen stehen in `~/.gemini/antigravity-cli/zcar.json` und erscheinen bei der nächsten Aktualisierung der Statuszeile.

### Der Einstellungsbildschirm

Aus einem Terminal geöffnet, verwendet er kein Modell. Das neue Fenster öffnet sich unter Windows und macOS von selbst; nutze unter Linux diesen Befehl.

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| Taste | Wirkung |
| --- | --- |
| ↑ ↓ | Bewegen |
| Space | Ein Element weiterschalten (aus → 1 → 2 → 3 → 4), einen Knopf drücken, die Anzeigetafel beschriften |
| ← → | Figur und Farben ändern, ein Element verschieben |
| Esc | Schließen |

Jede Änderung wird sofort gespeichert. Die Werte in der Vorschau sind Beispiele.

## Unterschiede zur Version für Claude Code

- `agy` aktualisiert die Statuszeile nur, wenn sich sein Zustand ändert, und hat keine Einstellung für feste Abstände. Die Figur nimmt bei jeder Aktualisierung die nächste Haltung ein und steht dazwischen still. Die Worte auf der Anzeigetafel bewegen sich nicht, damit sie nie abgeschnitten stehen bleiben.
- `tok/s` zählt nur die Ausgabe-Tokens der letzten fünf Sekunden. `total` ist die Summe der Ein- und Ausgabewerte, die `agy` sendet.
- Der Kontext bezieht sich auf die Grenze, mit der `agy` seinen Anteil berechnet, etwa `512K`. Sie liegt unter dem vollen Fenster des Modells.
- Das Wochenlimit erscheint nur mit einem Gemini-Modell. Ein 5-Stunden-Limit, `tokens`, `duration` und `turns` gibt es nicht.
- Die Figur wechselt die Farbe, während ein Werkzeug läuft, während auf eine Freigabe gewartet wird und wenn der Kontext voll ist (die Anzeigetafel nicht).
- In einem schmalen Terminal entfallen Elemente, die nicht passen, und die Figur. Mit `NO_COLOR` wird ohne Farbe gezeichnet.

Die Haltung der Figur, die Zahl der Ausgabe-Tokens, die Git-Angaben und der Pfad des Arbeitsordners werden in `~/.cache/zcar-statusline/agy` abgelegt. Die E-Mail-Adresse, die `agy` ebenfalls sendet, wird nicht gespeichert.

## Entwicklung

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## Deinstallation

Führe vor dem Entfernen des Plugins in `agy` `/zcar remove` aus, um die Statuszeile aus den Einstellungen zu nehmen. Danach in einem Terminal:

```
agy plugin uninstall zcar-statusline
```

Um auch Einstellungen und gespeicherte Daten zu entfernen, lösche Folgendes. Das Erste gibt es nur, wenn du ohne das Plugin installiert hast.

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
