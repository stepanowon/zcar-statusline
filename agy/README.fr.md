# zcar-statusline pour Antigravity CLI (expérimental)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | **Français** | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Affiche une figure qui bouge tant que des tokens sont utilisés, la vitesse des tokens et les détails de la session sur quatre rangées de la ligne d'état d'Antigravity CLI (`agy`). C'est encore expérimental et cela peut changer.

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## Installation

Il faut Antigravity CLI 1.6.2 ou plus récent (testé avec 1.6.4), Node.js 22.18 ou plus récent et Git.

Installez le plugin depuis un terminal.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

Relancez ensuite `agy` et activez la ligne d'état. Il faut le faire une fois, car un plugin ne peut pas définir lui-même une ligne d'état.

```
/zcar-statusline:agy:zcar on
```

**Après l'avoir lancée, quittez `agy` et relancez-le** pour que la ligne d'état apparaisse.

`/zcar-statusline:agy:zcar on` définit la ligne d'état dans `~/.gemini/antigravity-cli/settings.json`. Si vous en utilisez une autre, elle n'est pas modifiée et vous êtes d'abord prévenu.

### Mise à jour

Lancez ceci depuis un terminal, puis quittez `agy` et relancez-le. Vos réglages sont conservés.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### Sans le plugin

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

Vous pouvez aussi l'utiliser depuis un clone. Lancez `/skills reload`, puis `/zcar on`. Si vous déplacez le clone, refaites les deux étapes. Ne l'installez pas en même temps que le plugin.

## Configuration

| Saisie | Effet |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | Active la ligne d'état |
| `/zcar` | Ouvre l'écran de réglage dans une nouvelle fenêtre |
| `/zcar cat`, `/zcar kitt` … | Choisit la figure |
| `/zcar sign un / deux` | Affiche vos propres mots sur le panneau, une ou deux lignes |
| `/zcar model effort / context week` | Choisit les éléments. Un `/` commence une nouvelle ligne, quatre au plus ; la quatrième suit le coût |
| `/zcar color amber blue`, `/zcar color off` | Choisit les deux couleurs de fond, ou aucune |
| `/zcar off` | Retire tous les éléments |
| `/zcar default` | Rétablit toutes les valeurs par défaut |
| `/zcar remove` | Retire la ligne d'état des réglages |

Figures: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. La figure par défaut est `cat`.

| Élément | Affiche |
| --- | --- |
| `model` | Modèle |
| `effort` | Niveau de raisonnement |
| `context` | Contexte utilisé et sa part de la fenêtre |
| `branch` | Branche Git |
| `diff` | Lignes ajoutées et supprimées depuis le dernier commit |
| `week` | Utilisation de la limite hebdomadaire |
| `week-reset` | Temps restant avant la réinitialisation de la limite hebdomadaire |
| `week-pace` | Où mène l'usage hebdomadaire : le temps avant épuisement s'il précède la réinitialisation, sinon l'usage à la réinitialisation |
| `cwd` | Dossier de travail |
| `cache-hit` | Taux de succès du cache |
| `version` | Version d'Antigravity CLI |

`/zcar` est une skill : le modèle exécute la commande de réglage à votre place, ce qui consomme quelques tokens, et `agy` peut demander une autorisation. Les réglages sont enregistrés dans `~/.gemini/antigravity-cli/zcar.json` et apparaissent à la prochaine mise à jour de la ligne d'état.

### L'écran de réglage

Ouvert depuis un terminal, il n'utilise aucun modèle. La nouvelle fenêtre s'ouvre d'elle-même sous Windows et macOS ; sous Linux, utilisez cette commande.

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| Touche | Effet |
| --- | --- |
| ↑ ↓ | Se déplacer |
| Space | Changer un élément de ligne (non → 1 → 2 → 3 → 4), presser un bouton, saisir le panneau |
| ← → | Changer la figure et les couleurs, réordonner un élément |
| Esc | Fermer |

Chaque changement est enregistré aussitôt. Les chiffres de l'aperçu sont des exemples.

## Différences avec la version pour Claude Code

- `agy` ne met à jour la ligne d'état que lorsque son état change et n'a pas de réglage pour le faire à intervalles réguliers. La figure prend la pose suivante à chaque mise à jour et reste immobile entre-temps. Les mots du panneau ne bougent pas, pour ne jamais s'arrêter coupés.
- `tok/s` ne compte que les tokens de sortie ajoutés au cours des cinq dernières secondes. `total` est la somme des totaux d'entrée et de sortie envoyés par `agy`.
- Le contexte est rapporté à la limite sur laquelle `agy` calcule son pourcentage, par exemple `512K`, inférieure à la fenêtre complète du modèle.
- La limite hebdomadaire n'apparaît qu'avec un modèle Gemini. Il n'y a ni limite de 5 heures, ni `tokens`, `duration` ou `turns`.
- La figure change de couleur pendant l'exécution d'un outil, pendant l'attente d'une autorisation et lorsque le contexte est plein (pas le panneau).
- Dans un terminal étroit, les éléments qui ne tiennent pas et la figure sont omis. Avec `NO_COLOR`, tout est dessiné sans couleur.

La pose de la figure, le nombre de tokens de sortie, les informations Git et le chemin du dossier de travail sont conservés dans `~/.cache/zcar-statusline/agy`. L'adresse e-mail que `agy` envoie aussi ne l'est pas.

## Développement

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## Désinstallation

Avant de supprimer le plugin, lancez `/zcar remove` dans `agy` pour retirer la ligne d'état de ses réglages. Puis, depuis un terminal :

```
agy plugin uninstall zcar-statusline
```

Pour supprimer aussi les réglages et les données enregistrées, supprimez ce qui suit. Le premier n'existe que si vous avez installé sans le plugin.

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
