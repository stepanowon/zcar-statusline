# zcar-statusline

[한국어](README.md) | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | **Português** | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

<a href="https://namu.wiki/w/%EC%A0%84%EA%B2%A9%20Z%20%EC%9E%91%EC%A0%84"><img src="images/knight-rider.png" alt="David Hasselhoff sentado no capô do KITT com o polegar para cima (link para a Namuwiki, em coreano)" width="270" align="left" hspace="12"></a>
Um plugin que coloca o olho vermelho do KITT, de *A Super Máquina* (*Knight Rider*), na linha de status do Claude Code.
Quanto mais tokens você usa, mais rápido a luz se move de um lado para o outro; ao lado dela aparecem o total de tokens e o custo da sessão.
No início aparece um carro com o scanner na frente. No lugar dele, você pode [escolher](#escolher-a-luz) só o scanner, uma fogueira, uma vela, um gato que digita, um pinguim gingando, ondas, um foguete ou um letreiro com seu próprio texto.
Também dá para mostrar o modelo, o contexto, o Git, os limites de uso e mais, sem precisar de outra ferramenta de linha de status.

<br clear="left"><br>

No aplicativo para desktop, uma cena que combina com a sua luz aparece [atrás da conversa](#fundo-da-conversa) e se move enquanto o Claude trabalha. `/zcar backdrop` desliga e liga.

![Captura de tela do aplicativo Claude para desktop: uma estrada no deserto ao anoitecer atrás da conversa, um carro preto com uma luz vermelha embaixo à direita e a linha de status acima do prompt](images/desktop.webp)

Instale no Claude Code com o comando abaixo. Os requisitos e outras formas de instalar estão em [Instalação](#instalação).

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

- [Prévia](#prévia): [Fundo da conversa](#fundo-da-conversa) · [Luzes da linha de status](#luzes-da-linha-de-status) · [Efeito acima do prompt](#efeito-acima-do-prompt)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Como ler a tela](#como-ler-a-tela)
- [Uso no Codex CLI (experimental)](#uso-no-codex-cli-experimental)
- [Uso no Antigravity CLI (experimental)](#uso-no-antigravity-cli-experimental)
- [Atualização e desinstalação](#atualização-e-desinstalação)
- [Bom saber](#bom-saber)

## Prévia

### Fundo da conversa

![Animação em que os 20 fundos passam um a um, cada um com o seu comando](images/backdrops.webp)

<h3><details>
<summary>Ver todos</summary>

![Os fundos das 20 luzes: uma luz vermelha sob uma cidade, um carro preto em uma estrada no deserto, uma fogueira, velas, golfinhos junto a um farol, um foguete, pinguins, um gato no telhado, um cachorrinho, uma coruja, uma xícara de café, peixes, um trem a vapor, um menino e uma menina que se curvam no pátio de uma casa coreana, uma ampulheta em um deserto ao luar, dinossauros olhando um vulcão em erupção, um urso de pelúcia dormindo no hospital ao lado do seu monitor cardíaco, um robô cochilando ao lado de uma grande bateria, um sapo de guarda-chuva na tempestade, e um letreiro](images/backdrops.png)

</details></h3>

<br>

Na aba Code do aplicativo para desktop, uma cena em movimento que combina com a sua luz aparece atrás da conversa. A fogueira arde ao lado de uma barraca em uma floresta à noite, o aquário vira o mar, o trem atravessa um viaduto nas montanhas e o letreiro mostra as suas próprias palavras. A cena muda junto com a luz. Ela só se move enquanto a sessão trabalha: alguns segundos depois do fim do trabalho ela para, e continua dali no trabalho seguinte.

A cena começa ativada, e `/zcar backdrop` a desativa e ativa de novo, como lembra o canto superior direito da cena. O efeito do terminal fica como está. Sua escolha continua valendo nas próximas sessões. Não aparece em um terminal nem no VS Code.

Todas as cenas são escuras, então o aplicativo fica no modo escuro enquanto uma delas aparece. O aplicativo tem só um tema por vez, por isso o fundo substitui o de outro plugin. Esse tema volta em uma nova sessão depois que o fundo é desativado com `/zcar backdrop off`.

### Luzes da linha de status

São os desenhos que aparecem na linha de status. Como cada um se move em cada estado está em [Escolher a luz](#escolher-a-luz).

| Padrão · Carro `/zcar car` ou `/zcar kitt` |
| :---: |
| ![Animação: a luz na frente de um carro vai de um lado para o outro e se apaga quando o trabalho termina](images/kitt.gif) |
| **Scanner `/zcar scanner`** |
| ![Animação: a luz vermelha se move de um lado para o outro, acelera conforme os tokens são usados e se apaga quando o trabalho termina](images/scanner.gif) |

| Fogueira<br>`/zcar fire` | Vela<br>`/zcar candle` | Ondas<br>`/zcar wave` | Foguete<br>`/zcar rocket` |
| :---: | :---: | :---: | :---: |
| ![Animação: uma fogueira arde sobre a lenha e vira brasa quando o trabalho termina](images/campfire.gif) | ![Animação: uma vela tremula e se apaga quando o trabalho termina, deixando o pavio em brasa](images/candle.gif) | ![Animação: um mar calmo se ergue em ondas e se acalma quando o trabalho termina](images/wave.gif) | ![Animação: um foguete deixa a plataforma com uma chama e pousa quando o trabalho termina](images/rocket.gif) |
| **Pinguim**<br>`/zcar penguin` | **Gato**<br>`/zcar cat` | **Cachorrinho**<br>`/zcar puppy` | **Coruja**<br>`/zcar owl` |
| ![Animação: um pinguim anda gingando no gelo e para no centro quando o trabalho termina](images/penguin.gif) | ![Animação: um gato adormecido acorda para digitar e volta a dormir quando o trabalho termina](images/cat.gif) | ![Animação: um cachorrinho que dorme ao lado da bola acorda para correr atrás dela e volta a dormir quando o trabalho termina](images/puppy.gif) | ![Animação: uma coruja que dorme no galho acorda para olhar ao redor e volta a dormir quando o trabalho termina](images/owl.gif) |
| **Café**<br>`/zcar coffee` | **Aquário**<br>`/zcar fish` | **Trem**<br>`/zcar train` | **Letreiro**<br>`/zcar sign` |
| ![Animação: um café frio começa a soltar vapor, transborda e se acalma quando o trabalho termina](images/coffee.gif) | ![Animação: um peixe deixa a areia para nadar e volta ao fundo quando o trabalho termina](images/fish.gif) | ![Animação: um trem a vapor parte soltando fumaça e para quando o trabalho termina](images/train.gif) | ![Animação: duas linhas do seu próprio texto passam por um letreiro para baixo, para cima, para a esquerda e para a direita](images/sign.gif) |
| **Ampulheta**<br>`/zcar hourglass` | **Vulcão**<br>`/zcar volcano` | **Eletrocardiograma**<br>`/zcar ecg` | **Bateria**<br>`/zcar battery` |
| ![Animação: a areia de uma ampulheta escorre, depois mais rápido, e fica vermelha em cima quando resta pouca](images/hourglass.gif) | ![Animação: um vulcão solta fumaça, a lava sobe, ele entra em erupção, transborda e se acalma](images/volcano.gif) | ![Animação: um coração bate ao lado do seu traçado, depois mais rápido, e a linha fica plana quando o trabalho termina](images/ecg.gif) | ![Animação: as células de uma bateria brilham uma após a outra, cai um raio, e a carga diminui e fica vermelha](images/battery.gif) |
| **Tempo**<br>`/zcar weather` | | | |
| ![Animação: o sol dá lugar a nuvens e chuva, depois a uma tempestade, e o céu fica vermelho quando o limite se esgota](images/weather.gif) | | | |

### Efeito acima do prompt

A figura da sua luz aparece acima do prompt, e cada uma se move do seu jeito. O carro passa correndo e salta, o gato persegue um novelo, o cachorrinho corre atrás de uma bola que quica e o pinguim entra gingando e desliza de barriga. O foguete voa entre as estrelas, o trem passa soltando fumaça, golfinhos saltam das ondas e uma chama acende as velas uma a uma. A coruja chega voando, olha ao redor de um galho e vai embora voando. A ampulheta entra rolando, fica no centro até a areia escorrer toda e sai rolando. O vulcão se enche de lava até entrar em erupção, lança rochas pelo chão, deixa a lava escorrer e volta a se acalmar. O eletrocardiograma cruza a tela e desenha no caminho um coração, que se enche e começa a bater. A bateria é carregada por um fio, solta faíscas quando fica cheia e acende uma a uma as lâmpadas ao lado. O tempo vai do sol à chuva e à tempestade, e termina com um arco-íris.

![Animação de um carro desenhado em pontos que vai e volta acima do prompt e salta, com Toggle Effect : /zcar effect abaixo à direita](images/effect.gif)

![Animação de uma coruja desenhada em pontos que chega voando acima do prompt, olha ao redor de um galho e vai embora voando](images/effect-owl.gif)

![Animação de uma ampulheta desenhada em pontos que entra rolando, deixa escorrer toda a areia e sai rolando](images/effect-hourglass.gif)

![Animação de um vulcão desenhado em pontos que entra em erupção, lança rochas, deixa a lava correr pelo chão e se acalma](images/effect-volcano.gif)

![Animação de um eletrocardiograma desenhado em pontos que cruza a tela, desenha um coração e o faz bater](images/effect-ecg.gif)

![Animação de uma bateria desenhada em pontos que carrega, solta faíscas e acende as lâmpadas ao lado](images/effect-battery.gif)

![Animação do tempo desenhado em pontos: sol, nuvens, tempestade e depois um arco-íris](images/effect-weather.gif)

As figuras movem-se em velocidade constante, não importa quantos tokens sejam usados, e mudam junto com a luz. Começa ativado; `/zcar effect` o desativa e ativa de novo, como diz também a linha abaixo da figura. O [fundo](#fundo-da-conversa) é ativado e desativado à parte. As figuras são desenhadas em pontos, como as luzes da linha de status, e, em um terminal sem cores, como silhuetas, com olhos, janelas e outros detalhes vazados. Ocupam até oito linhas, incluindo essa, e não aparecem com menos de seis. Só aparece em um terminal e não tem botão no painel.

## Instalação

### Requisitos

- Recomenda-se o Claude Code 2.1.348 ou posterior (a versão em que o plugin foi desenvolvido e testado)
- Claude Code em um terminal, a aba Code do aplicativo para desktop (sessões locais) ou a extensão do VS Code
- Recomenda-se um terminal com suporte a true color

### Dentro do Claude Code

```
/plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Responda `y` a `Add marketplace?` e escolha um escopo (scope). Escolha user para ter o plugin em todos os projetos.

### Pelo shell

```
claude plugin install zcar-statusline --marketplace stepanowon/zcar-statusline
```

Reinicie as sessões do Claude Code que já estavam abertas. Se você já o tem instalado, consulte [Atualizar de uma versão anterior](#atualizar-de-uma-versão-anterior).

## Configuração

### Escolher itens no painel

Digite `/zcar` no Claude Code para abrir o painel de configuração. As mudanças aparecem na hora na linha de status e são mantidas nas próximas sessões.

| Tecla | Ação |
| --- | --- |
| ↑ ↓ ou Tab | Mover entre os itens |
| Espaço | Alternar o item selecionado: `desligado → linha 1 → linha 2 → linha 3 → linha 4` |
| ← → | Adiantar ou atrasar o item selecionado na linha dele (nos botões: mover entre eles) |
| Esc | Fechar o painel |

`[1]` a `[4]` antes de um item indicam a linha dele; `[ ]` significa que está desligado. Os botões no topo também são alcançados com as setas e acionados com Espaço. O painel mostra essa ordem no topo e, abaixo dos botões, um link para dar uma estrela ao repositório no GitHub. Se você estiver conectado ao GitHub CLI (`gh`), ao abrir o painel é verificado se você já deu uma estrela e, se não, aparece o botão `★ Dar uma estrela no GitHub` no lugar do link. A estrela só é adicionada quando você aciona esse botão.

| Botão | Ação |
| --- | --- |
| `Sugeridos` | Usar os itens sugeridos |
| `Desligar os adicionados` | Desligar todos os itens adicionados (seu próprio `statusLine` continua) |
| `Ocultar sua linha de status` / `Mostrar sua linha de status` | Ocultar ou mostrar a saída do seu próprio `statusLine` |
| `Cores: …` | Mudar as duas cores que se alternam nos itens |
| `Luz: …` | Percorrer `kitt → fire → candle → wave → rocket → penguin → cat → puppy → owl → coffee → fish → train → sebae → hourglass → volcano → ecg → battery → weather → sign → scanner` |
| `Avisar ao terminar (1 min+): …` | Ativar / desativar o aviso ao fim de um trabalho longo |
| `Idioma: …` | Percorrer `auto` (o idioma do sistema) e os nove idiomas |

### Definir itens com um comando

Os itens aparecem na ordem em que você os digita. Uma `/` começa uma nova linha, até o máximo de quatro. Os itens da linha 4 vêm depois de `tok/s`, `total` e do custo, na última linha. Para deixar linhas vazias, digite só as barras, como em `/zcar model / / / cwd duration`. Um terminal estreito corta a linha pela direita.

```
/zcar model effort branch diff / context 5h 5h-reset week
```

| Comando | Ação |
| --- | --- |
| `/zcar` | Abrir o painel de configuração |
| `/zcar <item> … / <item> …` | Mostrar somente estes itens, nesta ordem |
| `/zcar default` | Usar os itens sugeridos |
| `/zcar off` | Desligar todos os itens adicionados (o scanner, a fogueira ou a vela continua) |
| `/zcar <luz>` | Mudar para uma luz da tabela em [Escolher a luz](#escolher-a-luz) (ex.: `/zcar fire`) |
| `/zcar sign um / dois` | Mostrar seu próprio texto em um letreiro |
| `/zcar effect` / `/zcar effect on` / `/zcar effect off` | Chamar a figura da luz para cima do prompt / recolhê-la |
| `/zcar backdrop` / `/zcar backdrop on` / `/zcar backdrop off` | Mostrar a cena da luz atrás da conversa / ocultá-la |
| `/zcar color <cor> <cor>` | Definir as duas cores que se alternam nos itens |
| `/zcar color off` | Desativar as cores dos itens |
| `/zcar lang <idioma>` | Mudar o idioma da configuração |
| `/zcar lang auto` | Seguir o idioma do sistema |
| `/zcar notify on` / `/zcar notify off` | Avisar, ou não, quando termina um trabalho de um minuto ou mais (desativado por padrão) |

Com `/zcar notify on`, ao fim de um trabalho de um minuto ou mais aparece um aviso na tela e é enviada uma notificação pelo canal configurado no Claude Code (`preferredNotifChannel`). Conforme o terminal e a configuração, será uma notificação na área de trabalho ou um sinal sonoro; se o terminal não oferecer nenhum dos dois, só o aviso na tela aparece. O tempo inclui a espera pela sua resposta.

Um item ligado no painel vai para o fim da linha e muda de lugar com ← →. Para definir toda a ordem de uma vez, o comando é mais prático.

### Escolher a luz

Logo após a instalação aparece o carro, nas quatro linhas da esquerda. `/zcar fire` acende uma fogueira nas quatro linhas da esquerda, no lugar do carro. Seus itens ficam ao lado, nas linhas 1 a 3, e o estado da sessão, `tok/s`, o total e o custo, na linha 4, seguidos dos itens da linha 4. `/zcar candle` acende uma vela, com cerca de metade da largura. `/zcar scanner` mostra só o scanner na última linha, e `/zcar kitt` volta ao carro. O botão `Luz` do painel também faz a troca.

| Luz | Em repouso | Durante o trabalho | Com muitos tokens |
| --- | --- | --- | --- |
| Carro `/zcar kitt` ou `/zcar car` | Parado, com a luz apagada | A luz na frente vai de um lado para o outro | Uma luz mais rápida |
| Scanner `/zcar scanner` | Com a luz apagada | A luz vai de um lado para o outro | Uma luz mais rápida |
| Fogueira `/zcar fire` | Lenha e brasas | Arde | Chamas mais altas e vivas |
| Vela `/zcar candle` | Um pavio em brasa | Tremula | Uma chama mais alta e viva |
| Ondas `/zcar wave` | Mar calmo | Ondula | Ondas mais altas, rápidas e espumosas |
| Foguete `/zcar rocket` | Espera na plataforma | Voa | Uma chama mais longa |
| Pinguim `/zcar penguin` | Fica no centro do gelo | Anda gingando de um lado para o outro | Bate as asas e neva mais |
| Gato `/zcar cat` | Dorme | Digita no teclado | Digita mais rápido, de rabo em pé |
| Cachorrinho `/zcar puppy` | Dorme ao lado da bola | Corre atrás da bola que quica | Põe a língua para fora, e a bola quica mais alto |
| Coruja `/zcar owl` | Dorme no galho | Vira a cabeça e olha ao redor | Arregala os olhos e bate as asas |
| Café `/zcar coffee` | Café frio no copo | Solta vapor | Ferve e transborda |
| Aquário `/zcar fish` | O peixe descansa na areia | Nada de um lado para o outro | Nada mais rápido, com mais bolhas |
| Trem `/zcar train` | Espera na plataforma | Anda soltando fumaça | Anda mais rápido, com um rastro de fumaça maior |
| Ampulheta `/zcar hourglass` | A areia está parada; a de cima é o que resta do limite de 5 h | A areia escorre | Escorre mais rápido, com grãos saltando |
| Vulcão `/zcar volcano` | Só solta fumaça; a lava dentro dele é o contexto usado | A lava ferve e espirra da cratera | Entra em erupção e a lava desce pelas encostas |
| Eletrocardiograma `/zcar ecg` | Uma linha plana | O coração bate e passam batimentos regulares | Os batimentos ficam mais próximos e altos; os de há pouco ainda aparecem |
| Bateria `/zcar battery` | Luz suave; a carga é o contexto que resta | As células brilham uma após a outra | Cai um raio e as células piscam rápido |
| Tempo `/zcar weather` | Sol em céu limpo; a cor do céu é o que resta do limite de 5 horas | Passam nuvens e chove | Uma tempestade com raios |

`/zcar sign Hoje tem entrega / sem nenhum bug` coloca seu próprio texto em um letreiro. Durante o trabalho, as duas linhas passam juntas para baixo, para cima, para a esquerda e para a direita, com uma pausa no centro; em repouso ficam ali. Elas usam as duas cores dos itens e, ao contrário das outras luzes, não mudam de cor conforme o estado. Cada linha tem até 30 colunas, e uma só já basta. `/zcar sign` mostra de novo o texto salvo.

Para duas linhas, escreva o texto depois de `sign` e coloque uma `/`, com um espaço de cada lado, onde a linha deve quebrar.

```
/zcar sign Hoje tem entrega / sem nenhum bug
```

A vírgula não separa as linhas, ela aparece no texto, e não é preciso usar aspas. Sem `sign`, o texto é lido como nomes de itens e dá erro.

- A saída do seu próprio `statusLine` fica no topo, à direita do desenho, e os itens ocupam as linhas que sobram.
- Com menos de quatro linhas livres, o desenho fica menor.
- No Codex CLI, escolha com `$zcar`. O Codex mostra no máximo três linhas na linha de status, então lá o desenho tem três linhas de altura.
- No Antigravity CLI, escolha com `/zcar`. O desenho tem quatro linhas de altura, como no Claude Code.

### Itens disponíveis

| Nome | Mostra | Exemplo |
| --- | --- | --- |
| `model` | Modelo | `Opus 5.5` |
| `effort` | Esforço de raciocínio (thinking effort) | `effort high` |
| `context` | Contexto usado, em tokens e porcentagem | `ctx 230.0k/1M 23%` |
| `branch` | Branch do Git | `git main` |
| `diff` | Alterações sem commit (arquivos rastreados) | `+81 -45` |
| `5h` / `5h-reset` | Uso do bloco de 5 horas / tempo até reiniciar | `5h 7%` / `5h reset 1h 28m` |
| `week` / `week-reset` | Uso semanal / tempo até reiniciar | `week 5%` / `week reset 3d 4h` |
| `5h-pace` / `week-pace` | Para onde o uso caminha no ritmo mantido desde o início do período: o tempo até acabar, se isso acontecer antes de reiniciar, senão o uso no momento de reiniciar (`--` nos primeiros 5% do período) | `5h pace ~64%` / `5h pace out in 1h 20m` |
| `week-opus` / `week-sonnet` / `week-fable` | Uso semanal de um único modelo | `week opus 12%` |
| `cwd` | Diretório de trabalho | `~/app` |
| `tokens` | Tokens da sessão: entrada (com gravações em cache) / saída / leituras de cache | `in 5.2k out 613 cached 39.8k` |
| `cache-hit` | Parte da entrada que foi lida do cache | `cache hit 93%` |
| `duration` | Tempo desde o início da sessão | `session 1h 5m` |
| `turns` | Prompts enviados | `prompts 12` |
| `version` | Versão do Claude Code | `v2.1.348` |

Os itens sugeridos são `model effort branch diff cwd / context 5h 5h-reset week week-reset`.

O uso fica amarelo em 60% e vermelho em 85%. Os valores são atualizados por volta de cada solicitação e a cada 10 segundos; o uso semanal de cada modelo é consultado no máximo uma vez a cada 5 minutos.

Se um valor mostra `--` ou um item não aparece, veja [os motivos](#quando-um-item-mostra----ou-não-aparece).

### Cores dos itens

Escolha duas cores e os itens as alternam como fundo, cada um com uma cor de texto adequada, no lugar dos separadores `|`. Os `tok/s`, o `total` e o custo na última linha também as usam. O padrão é `amber + blue`; configurações sem cores salvas por uma versão anterior continuam com elas desativadas. Cada vez que você aciona o botão `Cores` do painel, ele passa para o próximo par:

`amber + blue → cyan + pink → teal + purple → amber + purple → teal + pink → cyan + purple → off → amber + blue`

O comando aceita quaisquer duas cores. Elas se distinguem melhor quando uma é dos fundos claros com texto escuro (`cyan`, `teal`, `amber`) e a outra dos fundos intensos com texto claro (`blue`, `purple`, `pink`).

```
/zcar color teal pink
```

Os avisos de uso (amarelo, vermelho) e o verde e o vermelho de `diff` continuam como cor do texto, em um tom adequado a cada fundo. Terminais com `NO_COLOR` definido não mostram cores nos itens.

### Idioma

O painel de configuração, a descrição e as respostas de `/zcar` e o aviso de nova versão usam o idioma do sistema, ou o inglês se ele não estiver disponível. Para escolher por conta própria, digite por exemplo `/zcar lang pt`. Os idiomas são `en`, `ko`, `ja`, `zh`, `es`, `pt`, `fr`, `de`, `vi`; `/zcar lang` sozinho mostra o atual. Os rótulos curtos da linha de status (`ctx`, `5h reset` etc.) e os nomes digitados depois de `/zcar` ficam em inglês em todos os idiomas.

## Como ler a tela

![Linha de status com o modelo, o esforço, o Git, o contexto, os limites de uso e o detalhamento de tokens em três linhas com cores de fundo, ao lado de um carro com o scanner na frente e acima do estado da sessão, dos tokens por segundo, do total de tokens e do custo](images/color-snapshot.png)

| Indicador | Significado |
| --- | --- |
| Carro, scanner | Move-se mais rápido quanto mais tokens foram usados nos últimos 5 segundos. Desacelera e se apaga quando o trabalho termina. |
| Fogueira, vela | Queima mais alta e mais viva quanto mais tokens foram usados nos últimos 5 segundos. Vai se apagando quando o trabalho termina. |
| `working` | O que a sessão está fazendo. Aparece sempre antes de `tok/s`, quaisquer que sejam os itens escolhidos. |
| `1.2k tok/s` | Média de tokens por segundo nos últimos 5 segundos; `0 tok/s` em repouso |
| `total 2.73M tok` | Todos os tokens usados nesta sessão |
| `~$3.41` | Custo estimado desta sessão, o mesmo valor de `/cost` |

Em um terminal onde a variável de ambiente `NO_COLOR` desativa as cores, o brilho do scanner é desenhado com caracteres sombreados (`·░▒▓█`) e as outras luzes como arte ASCII; o scanner do carro usa o mesmo sombreado.

![Linha de status sem cor, com o carro desenhado com linhas e a luz com caracteres sombreados](images/no-color-snapshot.png)

![Animação do carro, do scanner, da fogueira, da vela, da onda, do foguete, do pinguim, do gato, do cachorrinho, da coruja, do café, do aquário e do trem desenhados sem cor, que se movem durante o trabalho e param quando ele termina](images/no-color-lights.gif)

### Velocidade do scanner e intensidade do fogo

| Média em 5 segundos | Velocidade do scanner | Intensidade da fogueira ou da vela |
| --- | --- | --- |
| 0 tok/s (trabalhando, por exemplo executando uma ferramenta) | 4 células por segundo | 75% |
| 60 tok/s | cerca de 23 células por segundo | cerca de 87% |
| 700 tok/s | cerca de 35 células por segundo | cerca de 94% |
| 5.000 tok/s ou mais | 44 células por segundo (velocidade máxima) | 100% |

### Cores da luz

O scanner, a fogueira e a vela mudam de cor para mostrar o que o Claude está fazendo. Quando vários casos valem ao mesmo tempo, vence o que está mais acima na tabela.

| Cor | Quando |
| --- | --- |
| Âmbar, piscando | Algo espera sua resposta: um pedido de permissão, uma pergunta ou uma caixa de diálogo. Pisca por um minuto e depois fica acesa. |
| Violeta | O contexto chegou ao ponto em que a compactação automática (auto-compact) roda, ou a 85% da janela se ela estiver desligada. |
| Ciano | Uma ferramenta está rodando. |
| Verde | Um turno acabou de terminar (por 2,5 segundos). |
| Rosa | 90% do limite de 5 horas foi usado, ou ele vai se esgotar em menos de 30 minutos no ritmo médio atual. |
| As cores próprias da luz | Qualquer outro caso. |

Mesmo quando nada está rodando, o scanner fica aceso para mostrar a cor, e as brasas da fogueira ou o pavio da vela assumem essa cor. Com `NO_COLOR` definido, o scanner mostra isso ficando parado, sem a cor.

O estado da sessão, antes de `tok/s`, diz o mesmo em palavras: na ordem da tabela, `waiting`, `ctx full`, `tool`, `done` e `5h low`; nos demais casos, `working` durante o trabalho ou `idle` em repouso. Assim você também vê o estado ao lado do letreiro, cujas cores não mudam, e em um terminal com `NO_COLOR`. `tool` e sua cor permanecem por um segundo depois que uma ferramenta termina, para não piscarem com ferramentas curtas em sequência.

Quando o contexto está cheio ou passa de 90% da janela, ou resta pouco do limite de 5 horas, o desenho também muda: o carro pisca o pisca-alerta, a vela fica curta e o foguete acende a luz de combustível com a chama fraca. O café fica quase no fim, o aquário perde água e um sinal vermelho pisca ao lado do trem. Em repouso as luzes ficam acesas sem piscar. As outras luzes avisam só pela cor e pelas palavras. Na ampulheta, a areia de cima fica vermelha quando restam 15% ou menos do limite de 5 horas. No vulcão, a lava transborda pelas encostas, mesmo em repouso, quando 90% ou mais da janela de contexto está em uso. A bateria fica âmbar quando restam 30% ou menos da janela de contexto, e vermelha com 10%. O céu do tempo vai do azul ao laranja e ao vermelho conforme o limite de 5 horas é usado.

### O que é contado

| Tokens | `tok/s` | `total` |
| --- | :---: | :---: |
| Entrada | ✓ | ✓ |
| Gravações em cache | ✓ | ✓ |
| Saída | ✓ | ✓ |
| Leituras de cache | | ✓ |

- Os tokens usados por subagentes estão incluídos.
- As leituras de cache ficam fora de `tok/s` porque cada solicitação relê a conversa inteira, o que manteria o scanner sempre na velocidade máxima.
- A saída que ainda está sendo escrita é estimada pelo tamanho e corrigida com a contagem da API quando a resposta termina.

### Quando um item mostra `--` ou não aparece

- **O valor ainda não é conhecido.** O item ocupa o seu lugar com um valor inicial: `0` para o que é contado e `--` para o que ainda não dá para saber. `context` é preenchido após a primeira resposta. `effort` começa com o nível que você configurou ou com o último usado por esse modelo; sem nenhum dos dois, é preenchido após a primeira solicitação.
- **Não há espaço.** A linha de status tem cinco linhas ao todo. Se o seu próprio `statusLine` ocupa três, só cabe mais uma além do scanner, e as últimas linhas são as primeiras a serem ocultadas. `Ocultar sua linha de status` no painel libera espaço.
- **O modelo não tem um limite próprio.** `week-opus`, `week-sonnet` e `week-fable` ficam em `--` se a sua conta não tiver um limite semanal para esse modelo.
- **Você não usa uma assinatura.** Os itens `5h` e `week` ficam em `--` se você não entrou com uma assinatura do claude.ai.
- **Seu Git é anterior ao 2.26.** `diff` não aparece: antes de lê-lo, o zcar lê a configuração do Git, o que exige Git 2.26 ou mais recente.

## Uso no Codex CLI (experimental)

O mesmo repositório também pode ser instalado como plugin do Codex CLI. Linhas de status personalizadas ainda são um recurso experimental do Codex e podem mudar.
É necessário o Codex CLI 0.173 ou posterior e o Node.js 22.18 ou posterior.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Reinicie o Codex e escolha `/statusline` → **Choose a status line provider** → **zcar statusline**.

Envie apenas `$zcar` para abrir a tela de configuração em uma nova janela (Windows), ou escreva a alteração em seguida, como `$zcar owl`.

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

| Item | Mostra |
| --- | --- |
| `model` | Modelo |
| `effort` | Esforço de raciocínio |
| `context` | Contexto usado e quanto ele ocupa da janela |
| `branch` | Branch do Git |
| `diff` | Linhas adicionadas e removidas desde o último commit |
| `5h` | Uso do limite de 5 horas |
| `5h-reset` | Tempo até o limite de 5 horas reiniciar |
| `week` | Uso do limite semanal |
| `week-reset` | Tempo até o limite semanal reiniciar |
| `cwd` | Diretório de trabalho |
| `tokens` | Tokens de entrada, de saída e em cache |
| `cache-hit` | Taxa de acerto do cache de prompts |
| `duration` | Tempo desde a criação da conversa |
| `version` | Versão do Codex |

- Cores: duas diferentes entre `cyan teal amber blue purple pink`, ou `off`
- Luz: `scanner` (padrão), `kitt` / `car` (carro), `fire`, `candle`, `wave` (ondas), `rocket` (foguete), `penguin` (pinguim), `cat` (gato), `puppy` (cachorrinho), `owl` (coruja), `coffee` (café), `fish` (aquário), `train` (trem), `hourglass` (ampulheta), `volcano` (vulcão), `ecg` (eletrocardiograma), `battery` (bateria), `weather` (tempo) ou `sign` (letreiro)
- `$zcar sign um / dois`: mostra suas próprias palavras no letreiro, em uma ou duas linhas de até 30 colunas cada.
- Itens para os quais o Codex não envia valor mostram `0` ou `--`.

| Carro `$zcar car` ou `$zcar kitt` |
| :---: |
| ![Linha de status de três linhas no Codex CLI com o carro e seu scanner](images/codex-car.png) |

O Codex redesenha a linha de status apenas uma vez por segundo, então a luz do scanner avança aos saltos, em uma única velocidade, enquanto tokens são usados, e a fogueira e a vela mudam de forma uma vez por segundo. Só três linhas são mostradas, por isso os itens da terceira e da quarta linha vêm depois do custo. Os detalhes e como desinstalar estão em [codex/README.pt.md](codex/README.pt.md).

### Atualização

Execute isto em um terminal e depois feche o Codex e inicie-o novamente. Suas configurações são mantidas.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## Uso no Antigravity CLI (experimental)

As mesmas figuras e itens podem ser mostrados em quatro linhas da linha de status do Antigravity CLI (`agy`). Ainda é experimental.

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

Mude a figura, os itens e as cores com `/zcar`. O `agy` só atualiza a linha de status quando seu estado muda, então a figura não se move o tempo todo, mas assume uma nova pose a cada atualização. Os detalhes e como desinstalar estão em [agy/README.pt.md](agy/README.pt.md).

### Atualização

Execute isto em um terminal e depois feche o `agy` e inicie-o novamente. Suas configurações são mantidas.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

## Atualização e desinstalação

### Atualizar de uma versão anterior

O que você salvou com `/zcar` é mantido na atualização.

**Dentro do Claude Code**

1. Digite `/plugin`, vá até a aba **Marketplaces** e selecione `zcar-statusline`.
2. Escolha **Update marketplace**. A lista é renovada e o plugin é atualizado.
3. Digite `/reload-plugins` para aplicar a uma sessão aberta. Caso contrário, a atualização vale a partir da próxima vez que você iniciar o Claude Code.

Ative a atualização automática (auto-update) no mesmo menu para receber as próximas versões automaticamente.

O zcar avisa quando sai uma versão nova: um aviso (toast), uma vez por versão, e uma linha no topo do painel `/zcar` explicando como atualizar, até que você atualize. Ele lê a versão do `plugin.json` no GitHub no máximo uma vez por dia, e nunca enquanto `CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC` estiver definida.

**Pelo shell**

Execute os dois comandos em ordem e reinicie o Claude Code. O primeiro só renova a lista, então o segundo também é necessário.

```
claude plugin marketplace update zcar-statusline
claude plugin update zcar-statusline@zcar-statusline
```

**Verificar a versão**

Este comando mostra a versão instalada.

```
claude plugin list
```

### Desativar temporariamente

Execute isto em um shell e reinicie o Claude Code. Use `enable` no lugar de `disable` para ativá-lo de novo.

```
claude plugin disable zcar-statusline@zcar-statusline
```

### Remover por completo

1. Desinstale o plugin. Dentro do Claude Code, `/plugin uninstall zcar-statusline` também funciona.

   ```
   claude plugin uninstall zcar-statusline@zcar-statusline
   ```

   Se você o instalou em um escopo diferente de user, acrescente `--scope project` ou `--scope local`.

2. Remova o marketplace que foi adicionado com ele.

   ```
   claude plugin marketplace remove zcar-statusline
   ```

3. O que você salvou com `/zcar` permanece após a desinstalação. Se não precisar mais, apague o arquivo cujo nome começa com `zcar-statusline_` em `~/.claude/plugins/store/`. Se o mantiver, suas configurações voltam quando você instalar de novo.

4. Reinicie as sessões do Claude Code que estiverem abertas.

Se você removeu `statusLine` de `settings.json`, a linha de status fica vazia até você colocá-lo de volta.

## Bom saber

- **O custo é uma estimativa, não a sua fatura.** O uso coberto por uma assinatura não é cobrado por esse valor.
- Os tokens de entrada são contados de uma vez quando uma resposta termina, então a velocidade pode dar um salto nesse momento.
- As solicitações que o mecanismo faz por conta própria, como compactar a conversa, não entram em `total`.
- Se a linha de status não tiver nenhuma linha livre, o scanner ou o fogo fica à esquerda da sua própria saída ou não é mostrado.
- **O Git não executa nada que uma pasta defina.** `branch` e `diff` executam `git` na pasta de trabalho a cada poucos segundos. Uma pasta que chega com seu próprio `.git`, como uma extraída de um arquivo compactado, pode indicar na configuração comandos que o `git diff` executaria: `core.fsmonitor`, ou o `clean` ou `process` de um filtro. O zcar os desativa. Os filtros da sua própria configuração do Git, como os do Git LFS, continuam funcionando; as mudanças em arquivos sob um filtro definido pela pasta são contadas sem ele, e as mudanças dentro de submódulos não são contadas. Corrigido na 0.8.4 (0.2.4 para o Codex). Desde a 0.11.1 (0.3.1 para o Codex), o `git diff` também não busca mais objetos ausentes em um remoto indicado pela pasta, o que podia executar o `core.sshCommand` dela, e na versão para o Codex no Windows um `git.exe` que esteja na pasta não é mais executado no lugar do Git. Atualize se estiver usando uma versão anterior.

## Licença

[MIT](LICENSE)
