# zcar-statusline para o Antigravity CLI (experimental)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | **Português** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Mostra uma figura que se move enquanto tokens são usados, a velocidade de tokens e os dados da sessão em quatro linhas da linha de status do Antigravity CLI (`agy`). Ainda é experimental e pode mudar.

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## Instalação

É preciso ter o Antigravity CLI 1.6.2 ou mais recente (testado no 1.6.4), o Node.js 22.18 ou mais recente e o Git.

Instale o plugin em um terminal.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

Depois, inicie o `agy` novamente e ative a linha de status. Isso é necessário uma única vez, pois um plugin não pode definir uma linha de status sozinho.

```
/zcar-statusline:agy:zcar on
```

**Depois de executá-lo, feche o `agy` e inicie-o novamente** para que a linha de status apareça.

`/zcar-statusline:agy:zcar on` define a linha de status em `~/.gemini/antigravity-cli/settings.json`. Se você usa outra, ela não é alterada e você é avisado antes.

### Atualização

Execute isto em um terminal e depois feche o `agy` e inicie-o novamente. Suas configurações são mantidas.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### Sem o plugin

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

Também dá para usar a partir de um clone. Execute `/skills reload` e depois `/zcar on`. Se mover o clone, repita os dois passos. Não instale junto com o plugin.

## Configuração

| Digite | O que faz |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | Ativa a linha de status |
| `/zcar` | Abre a tela de configuração em uma nova janela |
| `/zcar cat`, `/zcar kitt` … | Escolhe a figura |
| `/zcar sign um / dois` | Mostra suas próprias palavras no letreiro, uma ou duas linhas |
| `/zcar model effort / context week` | Escolhe os itens. Uma `/` começa uma nova linha, até quatro; a quarta vem depois do custo |
| `/zcar color amber blue`, `/zcar color off` | Escolhe as duas cores de fundo, ou nenhuma |
| `/zcar off` | Desliga todos os itens |
| `/zcar default` | Restaura todos os padrões |
| `/zcar remove` | Tira a linha de status das configurações |

Figuras: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. O padrão é `cat`.

| Item | Mostra |
| --- | --- |
| `model` | Modelo |
| `effort` | Nível de raciocínio |
| `context` | Contexto usado e sua parcela da janela |
| `branch` | Branch do Git |
| `diff` | Linhas adicionadas e removidas desde o último commit |
| `week` | Uso do limite semanal |
| `week-reset` | Tempo até o limite semanal ser redefinido |
| `week-pace` | Para onde vai o uso semanal: o tempo até se esgotar, se for antes da renovação; senão, o uso na renovação |
| `cwd` | Pasta de trabalho |
| `cache-hit` | Taxa de acerto do cache |
| `version` | Versão do Antigravity CLI |

`/zcar` é uma skill: o modelo executa o comando de configuração por você, o que gasta alguns tokens, e o `agy` pode pedir aprovação. As configurações ficam em `~/.gemini/antigravity-cli/zcar.json` e aparecem na próxima atualização da linha de status.

### A tela de configuração

Aberta em um terminal, ela não usa nenhum modelo. A nova janela abre sozinha no Windows e no macOS; no Linux, use este comando.

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| Tecla | O que faz |
| --- | --- |
| ↑ ↓ | Mover |
| Space | Mudar um item de linha (desligado → 1 → 2 → 3 → 4), apertar um botão, digitar o letreiro |
| ← → | Mudar a figura e as cores, reordenar um item |
| Esc | Fechar |

Cada alteração é salva na hora. Os números da prévia são exemplos.

## Diferenças em relação à versão do Claude Code

- O `agy` só atualiza a linha de status quando seu estado muda e não tem opção para fazer isso em intervalos. A figura assume a próxima pose a cada atualização e fica parada nesse meio-tempo. As palavras do letreiro não se movem, para nunca pararem cortadas.
- `tok/s` conta só os tokens de saída acrescentados nos últimos cinco segundos. `total` é a soma dos totais de entrada e saída que o `agy` envia.
- O contexto é mostrado em relação ao limite com que o `agy` calcula sua porcentagem, como `512K`, menor que a janela completa do modelo.
- O limite semanal só aparece com um modelo Gemini. Não há limite de 5 horas, `tokens`, `duration` nem `turns`.
- A figura muda de cor enquanto uma ferramenta é executada, enquanto uma aprovação é aguardada e quando o contexto está cheio (o letreiro não).
- Em um terminal estreito, os itens que não cabem e a figura são omitidos. Com `NO_COLOR`, tudo é desenhado sem cor.

A pose da figura, o número de tokens de saída, os dados do Git e o caminho da pasta de trabalho ficam em `~/.cache/zcar-statusline/agy`. O endereço de e-mail que o `agy` também envia não é guardado.

## Desenvolvimento

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## Desinstalação

Antes de remover o plugin, execute `/zcar remove` no `agy` para tirar a linha de status das configurações. Depois, em um terminal:

```
agy plugin uninstall zcar-statusline
```

Para remover também as configurações e os registros, apague o seguinte. O primeiro só existe se você instalou sem o plugin.

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
