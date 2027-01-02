# zcar-statusline para Codex CLI (experimental)

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | **Português** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Um servidor MCP que mostra uma luz em movimento, a velocidade de tokens e os dados da sessão na linha de status personalizada do Codex CLI.
No lugar do scanner, você também pode usar um carro com o scanner na frente, uma fogueira ou uma vela.
Linhas de status personalizadas ainda são um recurso experimental do Codex, então a interface pode mudar.

| Carro `$zcar car` ou `$zcar kitt` |
| :---: |
| ![Linha de status de três linhas no Codex CLI com o carro e seu scanner](../images/codex-car.png) |

## Instalação

É preciso ter o Codex CLI 0.173 ou mais recente e o Node.js 22.18 ou mais recente.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Reinicie o Codex e escolha `/statusline` → **Choose a status line provider** → **zcar statusline**.

### Atualização

Execute isto em um terminal e depois feche o Codex e inicie-o novamente. Suas configurações são mantidas.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Configuração

Digite `$zcar` no Codex, escolha a skill zcar na lista e escreva em seguida o que quer alterar. Sem nada depois, a tela de configuração abre em uma nova janela: mova-se com ↑/↓ e altere com Espaço e ←/→; cada alteração é salva na hora. A janela só abre no Windows; no macOS e no Linux você recebe o comando para executar em um terminal.

| Digite | O que faz |
| --- | --- |
| `$zcar` | Abre a tela de configuração em uma nova janela |
| `$zcar owl`, `$zcar kitt` … | Escolhe a figura |
| `$zcar sign um / dois` | Mostra suas próprias palavras no letreiro, uma ou duas linhas |
| `$zcar model effort branch / context 5h week` | Escolhe os itens |
| `$zcar color amber blue`, `$zcar color off` | Escolhe as duas cores de fundo, ou nenhuma |
| `$zcar off` | Desliga todos os itens |
| `$zcar default` | Restaura os itens recomendados |

Uma `/` começa uma nova linha, e as mudanças aparecem em cerca de um segundo.

É uma skill porque um plugin do Codex não pode adicionar um comando de barra como `/zcar`. O modelo executa o comando de configuração por você, o que gasta alguns tokens, e o Codex pode pedir aprovação para gravar seu arquivo de configuração fora do espaço de trabalho.

| Item | Mostra |
| --- | --- |
| `model` | Modelo |
| `effort` | Nível de raciocínio |
| `context` | Contexto usado e sua parcela da janela |
| `branch` | Branch do Git |
| `diff` | Linhas adicionadas e removidas desde o último commit |
| `5h` | Uso do limite de 5 horas |
| `5h-reset` | Tempo até o limite de 5 horas ser redefinido |
| `5h-pace` | Para onde o uso de 5 horas caminha: o tempo até acabar, se for antes de reiniciar, senão o uso no momento de reiniciar |
| `week` | Uso do limite semanal |
| `week-reset` | Tempo até o limite semanal ser redefinido |
| `week-pace` | Para onde o uso semanal caminha, da mesma forma |
| `cwd` | Pasta de trabalho |
| `tokens` | Tokens de entrada, saída e cache |
| `cache-hit` | Taxa de acerto do cache |
| `duration` | Tempo desde que a conversa foi criada |
| `version` | Versão do Codex |

- Itens: uma `/` começa uma nova linha, até quatro linhas. O Codex mostra no máximo três linhas na linha de status, por isso os itens da terceira e da quarta linha vêm depois do custo. `off` mostra apenas a luz, os tokens e o custo.
- Cores: duas cores diferentes, ou `off`. `cyan teal amber blue purple pink`
- Luz: `scanner` (padrão), `fire` (fogueira) ou `candle` (vela). A fogueira e a vela ocupam as três linhas da esquerda, os itens as linhas 1 e 2 da direita, e os tokens e o custo a linha 3. `wave` (ondas), `rocket` (foguete), `penguin` (pinguim), `cat` (gato), `puppy` (cachorrinho), `owl` (coruja), `coffee` (café), `fish` (aquário), `train` (trem), `sebae` / `bow` (reverência de Ano-Novo), `hourglass` (ampulheta), `volcano` (vulcão), `ecg` (eletrocardiograma), `battery` (bateria), `weather` (tempo), `sheep` (ovelha vermelha): também ocupam as três linhas da esquerda. `kitt` / `car` (um carro com o scanner na frente) também ocupa as três linhas da esquerda.
- `$zcar sign um / dois`: mostra suas próprias palavras no letreiro, em uma ou duas linhas de até 30 colunas cada.
- Itens para os quais o Codex não envia valor aparecem como `0` ou `--`.
- Se o seu Git for anterior ao 2.26, `diff` não aparece: antes de lê-lo, o zcar lê a configuração do Git, o que exige Git 2.26 ou mais recente.
- O Git não executa nada que uma pasta defina. `branch` e `diff` executam `git` na pasta de trabalho a cada poucos segundos. Uma pasta que chega com seu próprio `.git`, como uma extraída de um arquivo compactado, pode indicar na configuração comandos que o `git diff` executaria: `core.fsmonitor`, ou o `clean` ou `process` de um filtro. O zcar os desativa. Os filtros da sua própria configuração do Git, como os do Git LFS, continuam funcionando; as mudanças em arquivos sob um filtro definido pela pasta são contadas sem ele, e as mudanças dentro de submódulos não são contadas. Corrigido na 0.2.4. Desde a 0.3.1, o `git diff` também não busca mais objetos ausentes em um remoto indicado pela pasta, o que podia executar o `core.sshCommand` dela, e no Windows um `git.exe` que esteja na pasta não é mais executado no lugar do Git. Se estiver usando uma versão anterior, obtenha a nova como mostrado acima.

### Sem cor

Em um terminal com `NO_COLOR` definido, os itens são separados por `|` em vez de cores de fundo, e o brilho do scanner é desenhado com caracteres sombreados (`·░▒▓█`). As outras luzes são desenhadas como arte ASCII; o scanner do carro usa o mesmo sombreado.

## Diferenças em relação à versão para Claude Code

- O Codex redesenha a linha de status cerca de uma vez por segundo, então a luz não desliza, e sim avança quatro células por segundo. O intervalo é fixado pelo Codex e não dá para desenhar com mais frequência. A velocidade é constante, e a luz só se move enquanto tokens são usados. A fogueira e a vela também mudam de forma uma vez por segundo.
- O Codex mostra no máximo três linhas na linha de status, então a fogueira e a vela, de quatro linhas, aparecem com três linhas de altura.
- Os tokens por segundo são calculados pelo quanto o total cresceu nos últimos cinco segundos. Leituras de cache ficam de fora.
- `duration` é medido desde a criação da thread, então uma thread retomada mostra um tempo longo.
- Não há `turns`, `week-opus`, `week-sonnet` nem `week-fable`. A tela de configuração abre em uma janela própria, não dentro do Codex.
- O custo só aparece quando o Codex o fornece.
- A luz fica violeta quando o contexto chega a 85% da janela, pois o Codex não informa quando compacta. As cores de resposta pendente, ferramenta em execução e turno concluído existem só na versão para Claude Code. Pelo mesmo motivo, o estado da sessão, sempre exibido antes de `tok/s`, mostra apenas `ctx full`, `working` e `idle`.

## Desenvolvimento

```
node --test codex/tests/check.mjs          # testes
npm --prefix codex install                 # instala o verificador de tipos (uma vez)
npm --prefix codex run types               # verificação de tipos
codex plugin marketplace add ./            # adiciona seu clone como marketplace
codex plugin add zcar-statusline@zcar-statusline
```

A instalação copia os arquivos para o cache do Codex, então depois de uma mudança aumente a versão em `.codex-plugin/plugin.json` e instale de novo.

## Desinstalação

Escolha outro provedor em `/statusline` e depois execute:

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json` continua lá; apague-o se não precisar mais.
