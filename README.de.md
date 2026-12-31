# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | **Deutsch** | [Tiếng Việt](README.vi.md)

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="David Hasselhoff sitzt mit erhobenem Daumen auf der Motorhaube von K.I.T.T. (Link zu Namuwiki, auf Koreanisch)" width="270" align="left" hspace="12"></a>
Ein Plugin, das K.I.T.T.s rotes Auge aus *Knight Rider* in die Statuszeile von Claude Code bringt.
Je mehr Tokens du verbrauchst, desto schneller wandert das Licht hin und her; daneben stehen die gesamten Tokens und die Kosten der Sitzung.
Zu Beginn erscheint ein Auto mit dem Scanner in der Front. Stattdessen kannst du auch den Scanner allein, ein Lagerfeuer, eine Kerze, eine tippende Katze, einen watschelnden Pinguin, Wellen, eine Rakete oder eine Anzeigetafel mit deinem eigenen Text [wählen](#licht-wählen).
Auf Wunsch zeigt es auch Modell, Kontext, Git, Nutzungslimits und mehr an, sodass du kein weiteres Werkzeug für die Statuszeile brauchst.

<br clear="left"><br>

In der Desktop-App erscheint [hinter der Unterhaltung](#hintergrund-der-unterhaltung) eine Szene passend zu deinem Licht, die sich bewegt, während Claude arbeitet. `/zcar backdrop` schaltet sie aus und ein.

![Bildschirmfoto der Claude-Desktop-App: hinter der Unterhaltung eine Wüstenstraße in der Abenddämmerung, unten rechts ein schwarzes Auto mit rotem Licht und über dem Prompt die Statuszeile](images/desktop.webp)

Installiere es in Claude Code mit dem folgenden Befehl. Voraussetzungen und andere Wege stehen unter [Installation](#installation).

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

- [Vorschau](#vorschau): [Hintergrund der Unterhaltung](#hintergrund-der-unterhaltung) · [Lichter der Statuszeile](#lichter-der-statuszeile) · [Effekt über dem Prompt](#effekt-über-dem-prompt)
- [Installation](#installation)
- [Einstellungen](#einstellungen)
- [Die Anzeige lesen](#die-anzeige-lesen)
- [Verwendung in Codex CLI (experimentell)](#verwendung-in-codex-cli-experimentell)
- [Verwendung in Antigravity CLI (experimentell)](#verwendung-in-antigravity-cli-experimentell)
- [Aktualisierung und Deinstallation](#aktualisierung-und-deinstallation)
- [Gut zu wissen](#gut-zu-wissen)

## Vorschau

### Hintergrund der Unterhaltung

![Animation, in der die 20 Hintergründe nacheinander vorbeiziehen, jeder mit seinem Befehl](images/backdrops.webp)

<h3><details>
<summary>Alle anzeigen</summary>

![Die Hintergründe der 20 Lichter: ein rotes Licht unter einer Stadt, ein schwarzes Auto auf einer Wüstenstraße, ein Lagerfeuer, Kerzen, Delfine vor einem Leuchtturm, eine Rakete, Pinguine, eine Katze auf einem Dach, ein Welpe, eine Eule, eine Tasse Kaffee, Fische, eine Dampflok, ein Junge und ein Mädchen, die sich im Hof eines koreanischen Hauses verbeugen, eine Sanduhr in einer Wüste im Mondlicht, Dinosaurier vor einem ausbrechenden Vulkan, ein schlafender Teddybär im Krankenzimmer neben seinem EKG-Monitor, ein dösender Roboter an einer großen Batterie, ein Frosch mit Regenschirm im Gewitter und eine Anzeigetafel](images/backdrops.png)

</details></h3>

<br>

Im Code-Tab der Desktop-App steht hinter der Unterhaltung eine bewegte Szene, die zu deinem Licht passt. Das Lagerfeuer brennt neben einem Zelt im nächtlichen Wald, aus dem Aquarium wird das Meer, der Zug fährt in den Bergen über ein Viadukt, und die Anzeigetafel zeigt deine eigenen Worte. Mit dem Licht wechselt auch die Szene. Sie bewegt sich nur, während die Sitzung arbeitet: Wenige Sekunden nach dem Ende der Arbeit kommt sie zur Ruhe und läuft bei der nächsten von dort weiter.

Die Szene ist anfangs an; `/zcar backdrop` schaltet sie aus und wieder ein, woran die obere rechte Ecke der Szene erinnert. Der Effekt im Terminal bleibt, wie er ist. Deine Wahl gilt auch in späteren Sitzungen. Im Terminal und in VS Code erscheint es nicht.

Alle Szenen sind dunkel, deshalb ist die App im Dunkelmodus, solange eine zu sehen ist. Die App hat immer nur ein Design, der Hintergrund ersetzt also das eines anderen Plugins. Dieses ist in einer neuen Sitzung wieder da, sobald der Hintergrund mit `/zcar backdrop off` ausgeschaltet ist.

### Lichter der Statuszeile

Das sind die Bilder, die in der Statuszeile erscheinen. Wie sie sich in welchem Zustand bewegen, steht unter [Licht wählen](#licht-wählen).

| Standard · Auto `/zcar car` oder `/zcar kitt` |
| :---: |
| ![Animation: Das Licht in der Front eines Autos wandert hin und her und erlischt, wenn die Arbeit endet](images/kitt.gif) |
| **Scanner `/zcar scanner`** |
| ![Animation: Das rote Licht wandert hin und her, wird bei steigendem Tokenverbrauch schneller und erlischt, wenn die Arbeit endet](images/scanner.gif) |

| Lagerfeuer<br>`/zcar fire` | Kerze<br>`/zcar candle` | Wellen<br>`/zcar wave` | Rakete<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![Animation: Ein Lagerfeuer lodert über den Holzscheiten und brennt zu Glut herunter, wenn die Arbeit endet](images/campfire.gif) | ![Animation: Eine Kerze flackert und erlischt, wenn die Arbeit endet; nur der Docht glüht rot nach](images/candle.gif) | ![Animation: Auf stiller See türmen sich Wellen auf und legen sich, wenn die Arbeit endet](images/wave.gif) | ![Animation: Eine Rakete hebt auf einer Flamme von der Rampe ab und landet, wenn die Arbeit endet](images/rocket.gif) |
| **Pinguin**<br>`/zcar penguin` | **Katze**<br>`/zcar cat` | **Welpe**<br>`/zcar puppy` | **Eule**<br>`/zcar owl` |
| ![Animation: Ein Pinguin watschelt über das Eis und bleibt in der Mitte stehen, wenn die Arbeit endet](images/penguin.gif) | ![Animation: Eine schlafende Katze wacht auf, tippt auf der Tastatur und schläft wieder ein, wenn die Arbeit endet](images/cat.gif) | ![Animation: Ein Welpe schläft neben seinem Ball, läuft ihm dann nach und schläft wieder ein, wenn die Arbeit endet](images/puppy.gif) | ![Animation: Eine schlafende Eule wacht auf ihrem Ast auf, schaut sich um und schläft wieder ein, wenn die Arbeit endet](images/owl.gif) |
| **Kaffee**<br>`/zcar coffee` | **Aquarium**<br>`/zcar fish` | **Zug**<br>`/zcar train` | **Anzeigetafel**<br>`/zcar sign` |
| ![Animation: Kalter Kaffee beginnt zu dampfen, kocht über und beruhigt sich, wenn die Arbeit endet](images/coffee.gif) | ![Animation: Ein Fisch schwimmt vom Sand los und sinkt zurück, wenn die Arbeit endet](images/fish.gif) | ![Animation: Ein Dampfzug fährt rauchend los und hält an, wenn die Arbeit endet](images/train.gif) | ![Animation: Zwei Zeilen eigener Text ziehen auf einer Anzeigetafel nach unten, oben, links und rechts durch](images/sign.gif) |
| **Sanduhr**<br>`/zcar hourglass` | **Vulkan**<br>`/zcar volcano` | **EKG**<br>`/zcar ecg` | **Batterie**<br>`/zcar battery` |
| ![Animation: Der Sand einer Sanduhr rinnt, dann schneller, und wird oben rot, wenn wenig übrig ist](images/hourglass.gif) | ![Animation: Ein Vulkan raucht, die Lava steigt, er bricht aus, läuft über und beruhigt sich](images/volcano.gif) | ![Animation: Ein Herz schlägt neben seiner Kurve, dann schneller, und die Linie wird flach, wenn die Arbeit endet](images/ecg.gif) | ![Animation: Die Zellen einer Batterie leuchten nacheinander auf, ein Blitz schlägt ein, die Ladung sinkt und wird rot](images/battery.gif) |
| **Wetter**<br>`/zcar weather` | | | |
| ![Animation: Auf Sonne folgen Wolken und Regen, dann ein Gewitter, und der Himmel wird rot, wenn das Limit knapp wird](images/weather.gif) | | | |

### Effekt über dem Prompt

Die Figur deines Lichts erscheint über dem Prompt, und jede bewegt sich auf ihre Art. Das Auto rast vorbei und springt, die Katze belauert ein Wollknäuel, der Welpe rennt einem hüpfenden Ball nach, und der Pinguin watschelt herein und rutscht auf dem Bauch davon. Die Rakete fliegt zwischen den Sternen, der Zug fährt unter seinem Rauch vorbei, Delfine springen aus den Wellen, und eine Flamme zündet die Kerzen der Reihe nach an. Die Eule fliegt herbei, schaut sich auf einem Ast um und fliegt wieder davon. Die Sanduhr rollt herein, bleibt in der Mitte stehen, bis ihr Sand durchgelaufen ist, und rollt weiter. Der Vulkan füllt sich mit Lava, bis er ausbricht, schleudert Steine über den Boden, lässt die Lava hinablaufen und wird wieder still. Das EKG läuft quer über die Fläche und zeichnet unterwegs ein Herz, das sich füllt und zu schlagen beginnt. Die Batterie wird über ein Kabel geladen, sprüht Blitze, sobald sie voll ist, und schaltet die Lampen neben ihr nacheinander ein. Das Wetter wechselt von Sonne zu Regen und Gewitter und endet mit einem Regenbogen.

![Animation eines aus Punkten gezeichneten Autos, das über dem Prompt hin und her fährt und springt, rechts darunter Toggle Effect : /zcar effect](images/effect.gif)

![Animation einer aus Punkten gezeichneten Eule, die über dem Prompt herbeifliegt, sich auf einem Ast umschaut und wieder davonfliegt](images/effect-owl.gif)

![Animation einer aus Punkten gezeichneten Sanduhr, die hereinrollt, ihren Sand durchlaufen lässt und weiterrollt](images/effect-hourglass.gif)

![Animation eines aus Punkten gezeichneten Vulkans, der ausbricht, Steine schleudert, Lava über den Boden laufen lässt und sich beruhigt](images/effect-volcano.gif)

![Animation eines aus Punkten gezeichneten EKGs, das quer durchläuft, unterwegs ein Herz zeichnet und es schlagen lässt](images/effect-ecg.gif)

![Animation einer aus Punkten gezeichneten Batterie, die geladen wird, Blitze sprüht und die Lampen neben ihr einschaltet](images/effect-battery.gif)

![Animation von Wetter aus Punkten: Sonne, Wolken, ein Gewitter und dann ein Regenbogen](images/effect-weather.gif)

Die Figuren bewegen sich gleichmäßig schnell, egal wie viele Tokens verbraucht werden, und mit dem Licht wechselt auch die Figur. Das ist anfangs an; `/zcar effect` schaltet es aus und wieder ein, wie auch die Zeile unter der Figur sagt. Der [Hintergrund](#hintergrund-der-unterhaltung) wird für sich geschaltet. Die Figuren sind wie die Lichter der Statuszeile aus Punkten gezeichnet, in einem Terminal ohne Farbe als Silhouetten, in denen etwa Augen und Fenster frei bleiben. Sie nehmen bis zu acht Zeilen ein, diese Zeile mitgezählt, und erscheinen nicht bei weniger als sechs. Der Effekt erscheint nur im Terminal und hat keinen Knopf im Fenster der Einstellungen.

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

Starte bereits geöffnete Claude-Code-Sitzungen neu. Wenn du es schon installiert hast, siehe [Von einer älteren Version aktualisieren](#von-einer-älteren-version-aktualisieren).

## Einstellungen

### Elemente im Fenster auswählen

Gib in Claude Code `/zcar` ein, um das Einstellungsfenster zu öffnen. Änderungen erscheinen sofort in der Statuszeile und bleiben für spätere Sitzungen erhalten.

| Taste | Aktion |
| --- | --- |
| ↑ ↓ oder Tab | Zwischen den Elementen wechseln |
| Leertaste | Das gewählte Element weiterschalten: `aus → Zeile 1 → Zeile 2 → Zeile 3 → Zeile 4` |
| ← → | Das gewählte Element in seiner Zeile nach vorn oder hinten verschieben (bei den Schaltflächen: zwischen ihnen wechseln) |
| Esc | Fenster schließen |

`[1]` bis `[4]` vor einem Element geben seine Zeile an; `[ ]` bedeutet, dass es ausgeschaltet ist. Auch die Schaltflächen oben erreichst du mit den Pfeiltasten und drückst sie mit der Leertaste. Das Fenster zeigt diese Reihenfolge oben an und unter den Schaltflächen einen Link, über den du dem Repository auf GitHub einen Stern geben kannst. Wenn du in der GitHub CLI (`gh`) angemeldet bist, wird beim Öffnen geprüft, ob du schon einen Stern vergeben hast; falls nicht, erscheint statt des Links die Schaltfläche `★ Stern auf GitHub geben`. Ein Stern wird nur vergeben, wenn du sie drückst.

| Schaltfläche | Aktion |
| --- | --- |
| `Vorschlag` | Die vorgeschlagenen Elemente verwenden |
| `Hinzugefügte aus` | Alle hinzugefügten Elemente ausschalten (deine eigene `statusLine` bleibt) |
| `Eigene Statuszeile ausblenden` / `Eigene Statuszeile einblenden` | Die Ausgabe deiner eigenen `statusLine`-Einstellung aus- oder einblenden |
| `Farben: …` | Die beiden Farben ändern, die sich bei den Elementen abwechseln |
| `Licht: …` | Der Reihe nach umschalten: `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sebae → hourglass → volcano → ecg → battery → weather → sign → scanner` |
| `Bei Abschluss melden (ab 1 min): …` | Die Meldung am Ende langer Arbeiten ein- / ausschalten |
| `Sprache: …` | Der Reihe nach umschalten: `auto` (die Systemsprache) und die neun Sprachen |

### Elemente per Befehl festlegen

Die Elemente erscheinen in der Reihenfolge, in der du sie eingibst. Ein `/` beginnt eine neue Zeile, bis zu vier Zeilen sind möglich. Die Elemente der Zeile 4 folgen in der untersten Zeile auf `tok/s`, `total` und die Kosten. Um Zeilen leer zu lassen, gibst du nur die Schrägstriche ein, etwa `/zcar model / / / cwd duration`. Ein schmales Terminal schneidet die Zeile rechts ab.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Befehl | Aktion |
| --- | --- |
| `/zcar` | Das Einstellungsfenster öffnen |
| `/zcar <Element> … / <Element> …` | Genau diese Elemente in dieser Reihenfolge anzeigen |
| `/zcar default` | Die vorgeschlagenen Elemente verwenden |
| `/zcar off` | Alle hinzugefügten Elemente ausschalten (Scanner, Lagerfeuer oder Kerze bleiben) |
| `/zcar <Licht>` | Zu einem Licht aus der Tabelle unter [Licht wählen](#licht-wählen) wechseln (z. B. `/zcar fire`) |
| `/zcar sign eins / zwei` | Eigenen Text auf einer Anzeigetafel zeigen |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | Die Figur des Lichts über den Prompt holen / zurückschicken |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | Die Szene des Lichts hinter der Unterhaltung zeigen / ausblenden |
| `/zcar color <Farbe> <Farbe>` | Die beiden Farben festlegen, die sich bei den Elementen abwechseln |
| `/zcar color off` | Die Farben der Elemente ausschalten |
| `/zcar lang <Sprache>` | Die Sprache der Einstellungen ändern |
| `/zcar lang auto` | Der Systemsprache folgen |
| `/zcar notify on` / `/zcar notify off` | Melden oder nicht, wenn eine Arbeit von mindestens einer Minute endet (standardmäßig aus) |

Mit `/zcar notify on` endet eine Arbeit von mindestens einer Minute mit einer Einblendung und einer Benachrichtigung über den in Claude Code eingestellten Kanal (`preferredNotifChannel`). Je nach Terminal und Einstellung ist das eine Desktop-Benachrichtigung oder ein Signalton; ein Terminal, das beides nicht unterstützt, zeigt nur die Einblendung. Die Zeit schließt das Warten auf deine Antwort ein.

Ein im Fenster eingeschaltetes Element wird ans Ende seiner Zeile gesetzt und lässt sich mit ← → verschieben. Um die ganze Reihenfolge auf einmal festzulegen, ist der Befehl einfacher.

### Licht wählen

Nach der Installation erscheint zunächst das Auto links über vier Zeilen. `/zcar fire` entzündet links über vier Zeilen ein Lagerfeuer anstelle des Autos. Deine Elemente stehen daneben in den Zeilen 1 bis 3, der Sitzungsstatus, `tok/s`, die Gesamtzahl und die Kosten in Zeile 4, gefolgt von den Elementen der Zeile 4. `/zcar candle` zündet stattdessen eine Kerze an, die etwa halb so breit ist. `/zcar scanner` zeigt nur den Scanner in der letzten Zeile, `/zcar kitt` wechselt zurück zum Auto. Auch mit der Schaltfläche `Licht` im Fenster lässt sich das umstellen.

| Licht | In Ruhe | Bei der Arbeit | Bei vielen Tokens |
| --- | --- | --- | --- |
| Auto `/zcar kitt` oder `/zcar car` | Steht mit erloschenem Licht | Das Licht in der Front wandert hin und her | Ein schnelleres Licht |
| Scanner `/zcar scanner` | Das Licht ist erloschen | Das Licht wandert hin und her | Ein schnelleres Licht |
| Lagerfeuer `/zcar fire` | Holzscheite und Glut | Lodert | Höhere, lebhaftere Flammen |
| Kerze `/zcar candle` | Ein rot glühender Docht | Flackert | Eine höhere, lebhaftere Flamme |
| Wellen `/zcar wave` | Stille See | Wogt | Höhere, schnellere, schaumigere Wellen |
| Rakete `/zcar rocket` | Wartet auf ihrer Rampe | Fliegt | Eine längere Flamme |
| Pinguin `/zcar penguin` | Steht in der Mitte des Eises | Watschelt hin und her | Schlägt mit den Flügeln, und es schneit stärker |
| Katze `/zcar cat` | Schläft | Tippt auf der Tastatur | Tippt schneller und stellt den Schwanz auf |
| Welpe `/zcar puppy` | Schläft neben seinem Ball | Läuft dem hüpfenden Ball nach | Streckt die Zunge heraus, und der Ball hüpft höher |
| Eule `/zcar owl` | Schläft auf ihrem Ast | Dreht den Kopf und schaut sich um | Reißt die Augen auf und schlägt mit den Flügeln |
| Kaffee `/zcar coffee` | Kalter Kaffee im Glas | Dampft | Kocht über |
| Aquarium `/zcar fish` | Der Fisch ruht auf dem Sand | Schwimmt hin und her | Schwimmt schneller, mit mehr Blasen |
| Zug `/zcar train` | Wartet am Bahnsteig | Fährt und stößt Rauch aus | Fährt schneller, mit einer längeren Rauchfahne |
| Sanduhr `/zcar hourglass` | Der Sand steht still; oben liegt, was vom 5-Stunden-Limit übrig ist | Der Sand rinnt | Rinnt schneller, Körner springen hoch |
| Vulkan `/zcar volcano` | Raucht nur; die Lava darin zeigt, wie viel vom Kontext belegt ist | Die Lava brodelt und spritzt aus dem Krater | Bricht aus, Lava läuft die Hänge hinab |
| EKG `/zcar ecg` | Eine flache Linie | Das Herz schlägt, gleichmäßige Schläge ziehen vorbei | Die Schläge werden dichter und höher; die von eben bleiben noch zu sehen |
| Batterie `/zcar battery` | Leuchtet sanft; die Ladung ist der restliche Kontext | Die Zellen leuchten nacheinander auf | Ein Blitz schlägt ein, die Zellen flackern schnell |
| Wetter `/zcar weather` | Sonne am klaren Himmel; seine Farbe zeigt den Rest des 5-Stunden-Limits | Wolken ziehen vorbei, und es regnet | Ein Gewitter |

`/zcar sign Heute wird geliefert / ganz ohne Bugs` zeigt deinen eigenen Text auf einer Anzeigetafel. Bei der Arbeit ziehen beide Zeilen gemeinsam nacheinander nach unten, oben, links und rechts durch und halten in der Mitte kurz an; in Ruhe bleiben sie dort stehen. Sie nehmen die beiden Farben der Elemente an und wechseln, anders als die übrigen Lichter, die Farbe nicht je nach Zustand. Eine Zeile fasst bis zu 30 Spalten, und eine einzige genügt. `/zcar sign` zeigt den gespeicherten Text wieder an.

Für zwei Zeilen schreibst du den Text hinter `sign` und setzt an die Trennstelle ein `/` mit je einem Leerzeichen davor und danach.

```
/zcar sign Heute wird geliefert / ganz ohne Bugs
```

Ein Komma trennt die Zeilen nicht, sondern erscheint im Text; Anführungszeichen sind nicht nötig. Ohne `sign` wird der Text als Elementnamen gelesen und es kommt eine Fehlermeldung.

- Die Ausgabe einer eigenen `statusLine` steht ganz oben rechts neben dem Bild, und die Elemente nutzen die übrigen Zeilen.
- Sind weniger als vier Zeilen frei, wird das Bild kleiner gezeichnet.
- In Codex CLI wählst du es mit `$zcar`. Codex zeigt höchstens drei Zeilen einer Statuszeile an, daher ist das Bild dort drei Zeilen hoch.
- In Antigravity CLI wählst du es mit `/zcar`. Das Bild ist wie in Claude Code vier Zeilen hoch.

### Verfügbare Elemente

| Name | Zeigt | Beispiel |
| --- | --- | --- |
| `model` | Modell | `Opus 5.5` |
| `effort` | Denkaufwand (Thinking effort) | `effort high` |
| `context` | Belegter Kontext in Tokens und Prozent | `ctx 230.0k/1M 23%` |
| `branch` | Git-Branch | `git main` |
| `diff` | Nicht committete Änderungen (versionierte Dateien) | `+81 -45` |
| `5h` / `5h-reset` | Nutzung des 5-Stunden-Blocks / Zeit bis zum Zurücksetzen | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Wöchentliche Nutzung / Zeit bis zum Zurücksetzen | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | Wohin die Nutzung beim bisherigen Tempo seit Beginn des Zeitraums führt: die Zeit, bis sie aufgebraucht ist, wenn das vor dem Zurücksetzen geschieht, sonst die Nutzung beim Zurücksetzen (`--` in den ersten 5% des Zeitraums) | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | Wöchentliche Nutzung eines einzelnen Modells | `week opus 12%` |
| `cwd` | Arbeitsverzeichnis | `~/app` |
| `tokens` | Tokens der Sitzung: Eingabe (mit Cache-Schreibvorgängen) / Ausgabe / Cache-Lesevorgänge | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Anteil der Eingabe, der aus dem Cache gelesen wurde | `cache hit 93%` |
| `duration` | Zeit seit Beginn der Sitzung | `session 1h 5m` |
| `turns` | Gesendete Prompts | `prompts 12` |
| `version` | Version von Claude Code | `v2.1.348` |

Die vorgeschlagenen Elemente sind `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

Die Nutzung wird ab 60 % gelb und ab 85 % rot. Die Werte werden rund um jede Anfrage und alle 10 Sekunden aktualisiert; die wöchentliche Nutzung einzelner Modelle wird höchstens einmal alle 5 Minuten abgefragt.

Wenn ein Wert `--` zeigt oder ein Element fehlt, findest du hier [die Gründe](#wenn-ein-element----zeigt-oder-fehlt).

### Farben der Elemente

Wähle zwei Farben, und die Elemente erhalten sie abwechselnd, jeweils als Hintergrund mit passender Textfarbe; die Trennzeichen `|` entfallen. Das gilt auch für `tok/s`, `total` und die Kosten in der letzten Zeile. Voreingestellt ist `amber + blue`; Einstellungen, die eine frühere Version ohne Farben gespeichert hat, bleiben ohne Farben. Jeder Druck auf die Schaltfläche `Farben` im Fenster wechselt zum nächsten Paar:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

Der Befehl nimmt zwei beliebige Farben an. Am besten heben sie sich voneinander ab, wenn du eine von den hellen Hintergründen mit dunklem Text (`cyan`, `teal`, `amber`) und eine von den satten Hintergründen mit hellem Text (`blue`, `purple`, `pink`) nimmst.

```
/zcar color teal pink
```

Nutzungswarnungen (Gelb, Rot) sowie das Grün und Rot von `diff` bleiben als Textfarbe erhalten, in einem zum jeweiligen Hintergrund passenden Ton. Terminals, in denen `NO_COLOR` gesetzt ist, zeigen keine Elementfarben.

### Sprache

Das Einstellungsfenster, die Beschreibung und die Antworten von `/zcar` und der Hinweis auf eine neue Version folgen der Systemsprache; ist sie nicht verfügbar, erscheinen sie auf Englisch. Um sie selbst zu wählen, gib zum Beispiel `/zcar lang de` ein. Verfügbar sind `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi`; `/zcar lang` allein zeigt die aktuelle Sprache. Die kurzen Beschriftungen in der Statuszeile (`ctx`, `5h reset` usw.) und die Namen, die du nach `/zcar` eingibst, sind in jeder Sprache Englisch.

## Die Anzeige lesen

![Eine Statuszeile mit Modell, Effort, Git, Kontext, Nutzungslimits und Token-Aufschlüsselung auf drei Zeilen mit farbigem Hintergrund, links daneben ein Auto mit dem Scanner in der Front, darunter der Sitzungsstatus, Tokens pro Sekunde, gesamte Tokens und Kosten](images/color-snapshot.png)

| Anzeige | Bedeutung |
| --- | --- |
| Auto, Scanner | Bewegt sich umso schneller, je mehr Tokens in den letzten 5 Sekunden verbraucht wurden. Er wird langsamer und erlischt, wenn die Arbeit endet. |
| Lagerfeuer, Kerze | Brennt umso höher und lebhafter, je mehr Tokens in den letzten 5 Sekunden verbraucht wurden. Das Feuer brennt herunter, wenn die Arbeit endet. |
| `working` | Was die Sitzung gerade tut. Steht immer vor `tok/s`, egal welche Elemente du wählst. |
| `1.2k tok/s` | Durchschnittliche Tokens pro Sekunde in den letzten 5 Sekunden; `0 tok/s` im Ruhezustand |
| `total 2.73M tok` | Alle in dieser Sitzung verbrauchten Tokens |
| `~$3.41` | Geschätzte Kosten dieser Sitzung, derselbe Wert wie bei `/cost` |

In einem Terminal, in dem die Umgebungsvariable `NO_COLOR` die Farben abschaltet, wird die Helligkeit des Scanners mit schattierten Zeichen (`·░▒▓█`) dargestellt, die übrigen Lichter als ASCII-Art; der Scanner des Autos ist ebenso schattiert.

![Eine Statuszeile ohne Farbe, das Auto mit Linien und sein Licht mit schattierten Zeichen gezeichnet](images/no-color-snapshot.png)

![Animation von Auto, Scanner, Lagerfeuer, Kerze, Welle, Rakete, Pinguin, Katze, Welpe, Eule, Kaffee, Aquarium und Zug ohne Farbe, die sich während der Arbeit bewegen und danach zur Ruhe kommen](images/no-color-lights.gif)

### Geschwindigkeit des Scanners und Stärke des Feuers

| Durchschnitt über 5 Sekunden | Geschwindigkeit des Scanners | Stärke von Lagerfeuer oder Kerze |
| --- | --- | --- |
| 0 tok/s (bei der Arbeit, etwa beim Ausführen eines Tools) | 4 Zellen pro Sekunde | 75 % |
| 60 tok/s | etwa 23 Zellen pro Sekunde | etwa 87 % |
| 700 tok/s | etwa 35 Zellen pro Sekunde | etwa 94 % |
| 5.000 tok/s oder mehr | 44 Zellen pro Sekunde (Höchstgeschwindigkeit) | 100 % |

### Farben des Lichts

Scanner, Lagerfeuer und Kerze wechseln die Farbe, um zu zeigen, was Claude gerade tut. Treffen mehrere zu, gewinnt die weiter oben in der Tabelle.

| Farbe | Wann |
| --- | --- |
| Bernstein, pulsierend | Eine Eingabe wartet auf dich: eine Berechtigungsabfrage, eine Frage oder ein Dialog. Es pulsiert eine Minute lang und leuchtet dann weiter. |
| Violett | Der Kontext hat den Punkt erreicht, an dem die automatische Komprimierung (auto-compact) läuft, oder 85% des Fensters, wenn sie aus ist. |
| Cyan | Ein Werkzeug läuft. |
| Grün | Ein Durchgang ist gerade zu Ende (für 2,5 Sekunden). |
| Rosa | 90% des 5-Stunden-Limits sind verbraucht, oder es ist beim bisherigen Durchschnittstempo in weniger als 30 Minuten aufgebraucht. |
| Die eigenen Farben des Lichts | Alles andere. |

Auch wenn nichts läuft, bleibt der Scanner an, um die Farbe zu zeigen, und die Glut des Lagerfeuers oder der Docht der Kerze nehmen sie an. Mit gesetztem `NO_COLOR` zeigt der Scanner das, indem er stillsteht, ohne die Farbe.

Der Sitzungsstatus vor `tok/s` sagt dasselbe in Worten: in der Reihenfolge der Tabelle `waiting`, `ctx full`, `tool`, `done` und `5h low`, sonst `working` bei der Arbeit oder `idle` in Ruhe. So erkennst du den Zustand auch neben der Anzeigetafel, deren Farben sich nicht ändern, und in einem Terminal mit `NO_COLOR`. `tool` und seine Farbe bleiben nach dem Ende eines Werkzeugs noch eine Sekunde stehen, damit es bei kurzen Werkzeugen nicht flackert.

Wenn der Kontext voll ist oder 90% des Fensters überschreitet oder das 5-Stunden-Limit knapp wird, ändert sich auch das Bild: Das Auto blinkt mit der Warnblinkanlage, die Kerze ist heruntergebrannt, und an der Rakete leuchtet die Tankanzeige, während ihre Flamme schwächer wird. Der Kaffee ist fast ausgetrunken, im Aquarium sinkt das Wasser, und neben dem Zug blinkt ein rotes Signal. In Ruhe leuchten die Lampen dauerhaft, statt zu blinken. Die anderen Lichter zeigen es nur mit Farbe und Worten. Bei der Sanduhr wird der obere Sand rot, sobald höchstens 15 % des 5-Stunden-Limits übrig sind. Beim Vulkan läuft die Lava auch in Ruhe die Hänge hinab, sobald mindestens 90 % des Kontextfensters belegt sind. Die Batterie wird orange, sobald höchstens 30 % des Kontextfensters übrig sind, und rot bei 10 %. Der Himmel beim Wetter geht von Blau über Orange zu Rot, je mehr vom 5-Stunden-Limit verbraucht ist.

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

### Wenn ein Element `--` zeigt oder fehlt

- **Sein Wert ist noch nicht bekannt.** Das Element steht mit einem Anfangswert an seinem Platz: `0` bei gezählten Werten, `--` bei Werten, die noch nicht bekannt sein können. `context` wird nach der ersten Antwort gefüllt. `effort` beginnt mit der eingestellten Stufe oder mit der zuletzt bei diesem Modell verwendeten; gibt es keine von beiden, wird es nach der ersten Anfrage gefüllt.
- **Es ist kein Platz.** Eine Statuszeile hat insgesamt fünf Zeilen. Belegt deine eigene `statusLine` drei davon, passt neben dem Scanner nur noch eine Zeile, und die letzten Zeilen werden zuerst ausgeblendet. `Eigene Statuszeile ausblenden` im Fenster schafft Platz.
- **Das Modell hat kein eigenes Limit.** `week-opus`, `week-sonnet` und `week-fable` bleiben bei `--`, wenn dein Konto kein wöchentliches Limit für dieses Modell hat.
- **Du nutzt kein Abo.** Die Elemente `5h` und `week` bleiben bei `--`, wenn du nicht mit einem claude.ai-Abo angemeldet bist.
- **Dein Git ist älter als 2.26.** `diff` wird nicht angezeigt: Bevor zcar den Diff liest, liest es die Git-Konfiguration, und dafür braucht es Git 2.26 oder neuer.

## Verwendung in Codex CLI (experimentell)

Dasselbe Repository lässt sich auch als Plugin für Codex CLI installieren. Eigene Statuszeilen sind in Codex noch eine experimentelle Funktion und können sich ändern.
Erforderlich sind Codex CLI 0.173 oder neuer und Node.js 22.18 oder neuer.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Starte Codex neu und wähle dann `/statusline` → **Choose a status line provider** → **zcar statusline**.

Sende nur `$zcar`, um den Einstellungsbildschirm in einem neuen Fenster zu öffnen (Windows), oder schreib die Änderung dahinter, etwa `$zcar owl`.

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
- Licht: `scanner` (Standard), `kitt` / `car` (Auto), `fire` (Lagerfeuer), `candle` (Kerze), `wave` (Wellen), `rocket` (Rakete), `penguin` (Pinguin), `cat` (Katze), `puppy` (Welpe), `owl` (Eule), `coffee` (Kaffee), `fish` (Aquarium), `train` (Zug), `hourglass` (Sanduhr), `volcano` (Vulkan), `ecg` (EKG), `battery` (Batterie), `weather` (Wetter) oder `sign` (Anzeigetafel)
- `$zcar sign eins / zwei`: zeigt deine eigenen Worte auf der Anzeigetafel, in einer oder zwei Zeilen mit je höchstens 30 Spalten.
- Elemente, für die Codex keinen Wert sendet, zeigen `0` oder `--`.

| Auto `$zcar car` oder `$zcar kitt` |
| :---: |
| ![Eine dreizeilige Statuszeile in Codex CLI mit dem Auto und seinem Scanner](images/codex-car.png) |

Codex zeichnet die Statuszeile nur einmal pro Sekunde neu. Deshalb bewegt sich das Licht des Scanners ruckweise und mit gleichbleibender Geschwindigkeit, solange Tokens verbraucht werden, und Lagerfeuer und Kerze ändern einmal pro Sekunde ihre Form. Es werden nur drei Zeilen angezeigt, daher folgen die Elemente der dritten und vierten Zeile auf die Kosten. Einzelheiten und eine Anleitung zum Entfernen stehen in [codex/README.de.md](codex/README.de.md).

### Aktualisierung

Führe dies in einem Terminal aus, beende dann Codex und starte es erneut. Deine Einstellungen bleiben erhalten.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Verwendung in Antigravity CLI (experimentell)

Dieselben Figuren und Elemente lassen sich auch in vier Zeilen der Statuszeile von Antigravity CLI (`agy`) anzeigen. Das ist noch experimentell.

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

Figur, Elemente und Farben änderst du mit `/zcar`. `agy` aktualisiert die Statuszeile nur, wenn sich sein Zustand ändert. Die Figur bewegt sich deshalb nicht ständig, sondern nimmt bei jeder Aktualisierung eine neue Haltung ein. Einzelheiten und eine Anleitung zum Entfernen stehen in [agy/README.de.md](agy/README.de.md).

### Aktualisierung

Führe dies in einem Terminal aus, beende dann `agy` und starte es erneut. Deine Einstellungen bleiben erhalten.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

## Aktualisierung und Deinstallation

### Von einer älteren Version aktualisieren

Was du mit `/zcar` gespeichert hast, bleibt beim Aktualisieren erhalten.

**In Claude Code**

1. Gib `/plugin` ein, wechsle zum Tab **Marketplaces** und wähle `zcar-statusline`.
2. Wähle **Update marketplace**. Damit wird die Liste neu geladen und das Plugin aktualisiert.
3. Gib `/reload-plugins` ein, um die neue Version in einer offenen Sitzung zu übernehmen. Andernfalls gilt sie ab dem nächsten Start von Claude Code.

Schalte im selben Menü die automatische Aktualisierung (auto-update) ein, um spätere Versionen automatisch zu erhalten.

zcar meldet sich, wenn eine neue Version erscheint: ein Toast, einmal pro Version, und oben im `/zcar`-Bereich eine Zeile, wie du aktualisierst, bis du es getan hast. Die Version liest zcar höchstens einmal am Tag aus der `plugin.json` auf GitHub, und gar nicht, solange `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` gesetzt ist.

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
- **Git führt nichts aus, was ein Ordner festlegt.** `branch` und `diff` starten alle paar Sekunden `git` im Arbeitsordner. Ein Ordner, der mit seinem eigenen `.git` kommt, etwa aus einem entpackten Archiv, kann in seiner Konfiguration Befehle festlegen, die `git diff` ausführen würde: `core.fsmonitor` oder `clean` bzw. `process` eines Filters. zcar schaltet sie ab. Filter aus deiner eigenen Git-Konfiguration, etwa die von Git LFS, laufen weiter; Änderungen an Dateien unter einem Filter des Ordners werden ohne ihn gezählt, Änderungen in Submodulen gar nicht. Behoben in 0.8.4 (0.2.4 für Codex). Seit 0.11.1 (0.3.1 für Codex) holt `git diff` auch keine fehlenden Objekte mehr von einem Remote, das der Ordner angibt, was dessen `core.sshCommand` ausführen konnte, und in der Codex-Version unter Windows wird eine `git.exe` im Ordner nicht mehr anstelle von Git ausgeführt. Aktualisiere, wenn du eine ältere Version nutzt.

## Lizenz

[MIT](LICENSE)
