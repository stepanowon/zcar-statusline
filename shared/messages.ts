import { ITEMS, ITEM_IDS, type ItemId } from './items'
import type { Light } from './layout'

/** The languages the settings are shown in, each by its own name. */
export const LANGUAGES = {
  en: 'English',
  ko: '한국어',
  ja: '日本語',
  zh: '简体中文',
  es: 'Español',
  pt: 'Português',
  fr: 'Français',
  de: 'Deutsch',
  vi: 'Tiếng Việt',
} as const

export type Language = keyof typeof LANGUAGES

/** What the person can type after `/zcar lang`. */
export const LANGUAGE_USAGE = `/zcar lang ${['auto', ...Object.keys(LANGUAGES)].join(' | ')}`

/** The language of a tag such as `ko`, `pt-BR` or `ja_JP.UTF-8`, if it is one here. */
export function readLanguage(tag: unknown): Language | undefined {
  const [, code] =
    (typeof tag === 'string' &&
      /^([a-z]{2})(?:[-_.@]|$)/.exec(tag.trim().toLowerCase())) ||
    []

  return code !== undefined && Object.hasOwn(LANGUAGES, code)
    ? (code as Language)
    : undefined
}

/**
 * Everything the pane, the command and the toast say. The status line itself
 * is not here: its short labels stay English, as do the words `/zcar` takes.
 */
export type Messages = {
  title: string
  description: string
  opened: string
  updated: string
  colorsUpdated: string
  /** Said in place of a change, as it would have replaced what is saved. */
  unread: string
  unsaved: string
  lit: Record<Light, string>
  /** Said of a sign with too many lines or too long a one. */
  signLimits: (max: number) => string
  language: (name: string) => string
  unknownLanguage: (typed: string) => string
  unknownItem: (typed: string) => string
  /** Stands before the list of the items there are. */
  items: string
  listedOnce: string
  tooManyLines: (max: number) => string
  twoColors: string
  /** Stands before the list of the colors, and on their button. */
  colors: string
  keys: string
  off: string
  line: (line: number) => string
  suggested: string
  clear: string
  showOwn: string
  hideOwn: string
  /** Stands before `on` or `off`. */
  notify: string
  finished: (time: string) => string
  light: string
  newer: (version: string) => string
  toast: (newer: string, version: string) => string
  noRoom: (lines: number) => string
  likeIt: string
  star: string
  starred: string
  starFailed: string
  starLink: string
  names: Record<ItemId, string>
}

export const ENGLISH: Messages = {
  title: 'Status line',
  description: 'Choose what the status line shows',
  opened: 'Choose the status line items in the pane.',
  updated: 'Status line updated.',
  colorsUpdated: 'Status line colors updated.',
  unread: 'Your settings could not be read, so nothing was changed. Try again.',
  unsaved: 'Your change could not be saved. Try again.',
  lit: {
    scanner: 'The scanner is back.',
    kitt: 'The car is here, its scanner on. /zcar scanner brings the plain scanner back.',
    fire: 'The campfire is lit. /zcar scanner brings the scanner back.',
    candle: 'The candle is lit. /zcar scanner brings the scanner back.',
    wave: 'The sea is rolling. /zcar scanner brings the scanner back.',
    rocket: 'The rocket is ready to fly. /zcar scanner brings the scanner back.',
    penguin: 'The penguin is out for a walk. /zcar scanner brings the scanner back.',
    cat: 'The cat is at the keyboard. /zcar scanner brings the scanner back.',
    sign: 'The sign is up. /zcar sign one / two changes its words, /zcar scanner brings the scanner back.',
  },
  signLimits: max =>
    `Write one or two lines with a / between them, each up to ${max} columns (East Asian letters take two).`,
  language: name => `Language: ${name}`,
  unknownLanguage: typed => `Unknown language: ${typed}`,
  unknownItem: typed => `Unknown item: ${typed}`,
  items: 'Items',
  listedOnce: 'Each item can be listed once.',
  tooManyLines: max => `At most ${max} lines fit.`,
  twoColors: 'Name two different colors, or off.',
  colors: 'Colors',
  keys: 'Space: change line · ←/→: reorder · ↑/↓: select · Esc: close',
  off: 'off',
  line: line => `${line}${['st', 'nd', 'rd'][line - 1] ?? 'th'} line`,
  suggested: 'Suggested',
  clear: 'Clear added items',
  showOwn: 'Show own status line',
  hideOwn: 'Hide own status line',
  notify: 'Notify when done (1m+)',
  finished: time => `Finished after ${time}.`,
  light: 'Light',
  newer: version =>
    `v${version} is out: /plugin → Marketplaces → zcar-statusline → Update marketplace, then /reload-plugins`,
  toast: (newer, version) =>
    `zcar-statusline v${newer} is out (you have v${version}). Update it in /plugin → Marketplaces.`,
  noRoom: lines =>
    `No room for ${lines} line(s): hide your own status line or use fewer lines.`,
  likeIt: 'Like it?',
  star: 'Star on GitHub',
  starred: 'Starred, thank you!',
  starFailed: 'That did not work.',
  starLink: 'Star zcar-statusline on GitHub',
  names: Object.fromEntries(
    ITEM_IDS.map(id => [id, ITEMS[id].name]),
  ) as Record<ItemId, string>,
}

export const MESSAGES: Record<Language, Messages> = {
  en: ENGLISH,
  ko: {
    title: '상태 줄',
    description: '상태 줄에 표시할 항목을 고릅니다',
    opened: '패널에서 상태 줄에 표시할 항목을 고르세요.',
    updated: '상태 줄을 바꿨습니다.',
    colorsUpdated: '상태 줄 색을 바꿨습니다.',
    unread: '설정을 읽지 못해 아무것도 바꾸지 않았습니다. 다시 시도해 주세요.',
    unsaved: '변경한 내용을 저장하지 못했습니다. 다시 시도해 주세요.',
    lit: {
      scanner: '스캐너로 돌아왔습니다.',
      kitt: '스캐너를 단 자동차가 나왔습니다. /zcar scanner를 입력하면 스캐너로 돌아갑니다.',
      fire: '모닥불을 피웠습니다. /zcar scanner를 입력하면 스캐너로 돌아갑니다.',
      candle: '촛불을 켰습니다. /zcar scanner를 입력하면 스캐너로 돌아갑니다.',
      wave: '파도를 띄웠습니다. /zcar scanner를 입력하면 스캐너로 돌아갑니다.',
      rocket: '로켓을 준비했습니다. /zcar scanner를 입력하면 스캐너로 돌아갑니다.',
      penguin: '펭귄이 산책을 나왔습니다. /zcar scanner를 입력하면 스캐너로 돌아갑니다.',
      cat: '고양이가 키보드 앞에 앉았습니다. /zcar scanner를 입력하면 스캐너로 돌아갑니다.',
      sign: '전광판을 켰습니다. 문구는 /zcar sign 첫 줄 / 둘째 줄로 바꾸고, /zcar scanner로 스캐너로 돌아갑니다.',
    },
    signLimits: max =>
      `문구를 한 줄이나 두 줄로 적고 줄 사이에 /를 넣어 주세요. 한 줄은 최대 ${max}칸이고 한글은 두 칸입니다.`,
    language: name => `언어: ${name}`,
    unknownLanguage: typed => `지원하지 않는 언어: ${typed}`,
    unknownItem: typed => `알 수 없는 항목: ${typed}`,
    items: '항목',
    listedOnce: '같은 항목은 한 번만 적을 수 있습니다.',
    tooManyLines: max => `최대 ${max}줄까지 표시할 수 있습니다.`,
    twoColors: '서로 다른 두 색이나 off를 적어 주세요.',
    colors: '색',
    keys: '스페이스: 줄 바꾸기 · ←/→: 순서 · ↑/↓: 이동 · Esc: 닫기',
    off: '꺼짐',
    line: line => `${line}번 줄`,
    suggested: '추천 구성',
    clear: '추가 항목 모두 끄기',
    showOwn: '기존 상태 줄 보이기',
    hideOwn: '기존 상태 줄 숨기기',
    notify: '완료 알림(1분 이상)',
    finished: time => `작업이 끝났습니다(${time}).`,
    light: '불빛',
    newer: version =>
      `새 버전 v${version}: /plugin → Marketplaces → zcar-statusline → Update marketplace 실행 후 /reload-plugins`,
    toast: (newer, version) =>
      `zcar-statusline 새 버전이 나왔습니다: v${newer} (현재 v${version}). /plugin → Marketplaces에서 업데이트하세요.`,
    noRoom: lines =>
      `${lines}줄을 표시할 자리가 없습니다. 기존 상태 줄을 숨기거나 줄 수를 줄이세요.`,
    likeIt: '마음에 드시나요?',
    star: 'GitHub에서 스타 주기',
    starred: '스타를 주셔서 고맙습니다!',
    starFailed: '스타를 주지 못했습니다.',
    starLink: 'GitHub에서 zcar-statusline에 스타 주기',
    names: {
      model: '모델',
      effort: 'Thinking effort',
      context: '컨텍스트 사용량',
      branch: 'Git 브랜치',
      diff: 'Git 변경 줄 수',
      '5h': '5시간 사용률',
      '5h-reset': '5시간 초기화까지',
      '5h-pace': '5시간 사용 예측',
      week: '주간 사용률',
      'week-reset': '주간 초기화까지',
      'week-pace': '주간 사용 예측',
      'week-opus': '주간 사용률 (Opus)',
      'week-sonnet': '주간 사용률 (Sonnet)',
      'week-fable': '주간 사용률 (Fable)',
      cwd: '작업 폴더',
      tokens: '토큰 입력/출력/캐시',
      'cache-hit': '캐시 적중률',
      duration: '세션 경과 시간',
      turns: '보낸 프롬프트 수',
      version: 'Claude Code 버전',
    },
  },
  ja: {
    title: 'ステータスライン',
    description: 'ステータスラインに表示する項目を選びます',
    opened: 'パネルでステータスラインの項目を選んでください。',
    updated: 'ステータスラインを変更しました。',
    colorsUpdated: 'ステータスラインの色を変更しました。',
    unread: '設定を読み込めなかったため、何も変更していません。もう一度お試しください。',
    unsaved: '変更を保存できませんでした。もう一度お試しください。',
    lit: {
      scanner: 'スキャナーに戻しました。',
      kitt: 'スキャナー付きの車を出しました。/zcar scanner でスキャナーに戻ります。',
      fire: '焚き火をつけました。/zcar scanner でスキャナーに戻ります。',
      candle: 'ろうそくをつけました。/zcar scanner でスキャナーに戻ります。',
      wave: '波を立てました。/zcar scanner でスキャナーに戻ります。',
      rocket: 'ロケットを用意しました。/zcar scanner でスキャナーに戻ります。',
      penguin: 'ペンギンが散歩に出ました。/zcar scanner でスキャナーに戻ります。',
      cat: '猫がキーボードの前に座りました。/zcar scanner でスキャナーに戻ります。',
      sign: '電光掲示板を点けました。文字は /zcar sign 1行目 / 2行目 で変更、/zcar scanner でスキャナーに戻ります。',
    },
    signLimits: max =>
      `1 行か 2 行を / で区切って入力してください。1 行は最大 ${max} 桁で、全角文字は 2 桁です。`,
    language: name => `言語: ${name}`,
    unknownLanguage: typed => `対応していない言語: ${typed}`,
    unknownItem: typed => `不明な項目: ${typed}`,
    items: '項目',
    listedOnce: '同じ項目は 1 回だけ指定できます。',
    tooManyLines: max => `表示できるのは最大 ${max} 行です。`,
    twoColors: '異なる 2 色、または off を指定してください。',
    colors: '色',
    keys: 'スペース: 行を変更 · ←/→: 順番 · ↑/↓: 移動 · Esc: 閉じる',
    off: 'オフ',
    line: line => `${line} 行目`,
    suggested: 'おすすめ',
    clear: '追加項目をすべてオフ',
    showOwn: '既存のステータスラインを表示',
    hideOwn: '既存のステータスラインを隠す',
    notify: '完了通知（1分以上）',
    finished: time => `作業が終わりました（${time}）。`,
    light: '光',
    newer: version =>
      `新バージョン v${version}: /plugin → Marketplaces → zcar-statusline → Update marketplace の後に /reload-plugins`,
    toast: (newer, version) =>
      `zcar-statusline v${newer} が公開されました (現在 v${version})。/plugin → Marketplaces で更新できます。`,
    noRoom: lines =>
      `${lines} 行分の空きがありません。既存のステータスラインを隠すか、行数を減らしてください。`,
    likeIt: '気に入りましたか?',
    star: 'GitHub でスターを付ける',
    starred: 'スターをありがとうございます!',
    starFailed: 'スターを付けられませんでした。',
    starLink: 'GitHub で zcar-statusline にスターを付ける',
    names: {
      model: 'モデル',
      effort: 'Thinking effort',
      context: 'コンテキスト使用量',
      branch: 'Git ブランチ',
      diff: 'Git 変更行数',
      '5h': '5 時間の使用率',
      '5h-reset': '5 時間のリセットまで',
      '5h-pace': '5 時間の使用予測',
      week: '週間使用率',
      'week-reset': '週間リセットまで',
      'week-pace': '週間使用予測',
      'week-opus': '週間使用率 (Opus)',
      'week-sonnet': '週間使用率 (Sonnet)',
      'week-fable': '週間使用率 (Fable)',
      cwd: '作業フォルダー',
      tokens: 'トークン 入/出/キャッシュ',
      'cache-hit': 'キャッシュヒット率',
      duration: 'セッション経過時間',
      turns: '送信プロンプト数',
      version: 'Claude Code バージョン',
    },
  },
  zh: {
    title: '状态栏',
    description: '选择状态栏显示的内容',
    opened: '请在面板中选择状态栏项目。',
    updated: '状态栏已更新。',
    colorsUpdated: '状态栏颜色已更新。',
    unread: '无法读取你的设置，因此未做任何更改。请重试。',
    unsaved: '无法保存更改。请重试。',
    lit: {
      scanner: '已恢复扫描灯。',
      kitt: '带扫描灯的汽车已就位。输入 /zcar scanner 可恢复普通扫描灯。',
      fire: '篝火已点燃。输入 /zcar scanner 可恢复扫描灯。',
      candle: '蜡烛已点燃。输入 /zcar scanner 可恢复扫描灯。',
      wave: '海浪已涌起。输入 /zcar scanner 可恢复扫描灯。',
      rocket: '火箭已就位。输入 /zcar scanner 可恢复扫描灯。',
      penguin: '企鹅出来散步了。输入 /zcar scanner 可恢复扫描灯。',
      cat: '猫咪坐到键盘前了。输入 /zcar scanner 可恢复扫描灯。',
      sign: '电子屏已点亮。输入 /zcar sign 第一行 / 第二行 可更改文字，输入 /zcar scanner 可恢复扫描灯。',
    },
    signLimits: max =>
      `请输入一行或两行文字，用 / 分隔，每行最多 ${max} 列（汉字占两列）。`,
    language: name => `语言: ${name}`,
    unknownLanguage: typed => `不支持的语言: ${typed}`,
    unknownItem: typed => `未知项目: ${typed}`,
    items: '项目',
    listedOnce: '每个项目只能写一次。',
    tooManyLines: max => `最多只能显示 ${max} 行。`,
    twoColors: '请输入两种不同的颜色，或 off。',
    colors: '颜色',
    keys: '空格: 切换行 · ←/→: 调整顺序 · ↑/↓: 移动 · Esc: 关闭',
    off: '关闭',
    line: line => `第 ${line} 行`,
    suggested: '推荐配置',
    clear: '关闭所有添加项',
    showOwn: '显示原有状态栏',
    hideOwn: '隐藏原有状态栏',
    notify: '完成通知（1 分钟以上）',
    finished: time => `任务已完成（${time}）。`,
    light: '灯光',
    newer: version =>
      `新版本 v${version}: /plugin → Marketplaces → zcar-statusline → Update marketplace，然后 /reload-plugins`,
    toast: (newer, version) =>
      `zcar-statusline v${newer} 已发布（当前 v${version}）。请在 /plugin → Marketplaces 中更新。`,
    noRoom: lines => `有 ${lines} 行放不下: 请隐藏原有状态栏或减少行数。`,
    likeIt: '喜欢吗?',
    star: '在 GitHub 上加星标',
    starred: '已加星标，谢谢!',
    starFailed: '加星标失败。',
    starLink: '在 GitHub 上为 zcar-statusline 加星标',
    names: {
      model: '模型',
      effort: 'Thinking effort',
      context: '上下文用量',
      branch: 'Git 分支',
      diff: 'Git 改动行数',
      '5h': '5 小时使用率',
      '5h-reset': '距 5 小时重置',
      '5h-pace': '5 小时用量预测',
      week: '每周使用率',
      'week-reset': '距每周重置',
      'week-pace': '每周用量预测',
      'week-opus': '每周使用率 (Opus)',
      'week-sonnet': '每周使用率 (Sonnet)',
      'week-fable': '每周使用率 (Fable)',
      cwd: '工作目录',
      tokens: 'Token 输入/输出/缓存',
      'cache-hit': '缓存命中率',
      duration: '会话时长',
      turns: '已发送提示数',
      version: 'Claude Code 版本',
    },
  },
  es: {
    title: 'Línea de estado',
    description: 'Elige qué muestra la línea de estado',
    opened: 'Elige en el panel los elementos de la línea de estado.',
    updated: 'Línea de estado actualizada.',
    colorsUpdated: 'Colores de la línea de estado actualizados.',
    unread:
      'No se pudo leer tu configuración, así que no se cambió nada. Inténtalo de nuevo.',
    unsaved: 'No se pudo guardar el cambio. Inténtalo de nuevo.',
    lit: {
      scanner: 'El escáner ha vuelto.',
      kitt: 'El coche con escáner está aquí. /zcar scanner recupera el escáner normal.',
      fire: 'La hoguera está encendida. /zcar scanner recupera el escáner.',
      candle: 'La vela está encendida. /zcar scanner recupera el escáner.',
      wave: 'El mar está en marcha. /zcar scanner recupera el escáner.',
      rocket: 'El cohete está listo. /zcar scanner recupera el escáner.',
      penguin: 'El pingüino ha salido a pasear. /zcar scanner recupera el escáner.',
      cat: 'El gato está ante el teclado. /zcar scanner recupera el escáner.',
      sign: 'El letrero está encendido. /zcar sign uno / dos cambia el texto y /zcar scanner recupera el escáner.',
    },
    signLimits: max =>
      `Escribe una o dos líneas separadas por /, de hasta ${max} columnas cada una.`,
    language: name => `Idioma: ${name}`,
    unknownLanguage: typed => `Idioma no disponible: ${typed}`,
    unknownItem: typed => `Elemento desconocido: ${typed}`,
    items: 'Elementos',
    listedOnce: 'Cada elemento solo puede aparecer una vez.',
    tooManyLines: max => `Caben ${max} líneas como máximo.`,
    twoColors: 'Indica dos colores distintos, u off.',
    colors: 'Colores',
    keys: 'Espacio: línea · ←/→: ordenar · ↑/↓: elegir · Esc: cerrar',
    off: 'apagado',
    line: line => `línea ${line}`,
    suggested: 'Sugeridos',
    clear: 'Apagar los añadidos',
    showOwn: 'Mostrar tu línea de estado',
    hideOwn: 'Ocultar tu línea de estado',
    notify: 'Avisar al terminar (1 min+)',
    finished: time => `Trabajo terminado en ${time}.`,
    light: 'Luz',
    newer: version =>
      `Ya está la v${version}: /plugin → Marketplaces → zcar-statusline → Update marketplace y luego /reload-plugins`,
    toast: (newer, version) =>
      `Ya está disponible zcar-statusline v${newer} (tienes la v${version}). Actualízalo en /plugin → Marketplaces.`,
    noRoom: lines =>
      `Líneas sin espacio: ${lines}. Oculta tu línea de estado o usa menos líneas.`,
    likeIt: '¿Te gusta?',
    star: 'Dar una estrella en GitHub',
    starred: '¡Gracias por la estrella!',
    starFailed: 'No ha funcionado.',
    starLink: 'Dar una estrella a zcar-statusline en GitHub',
    names: {
      model: 'Modelo',
      effort: 'Thinking effort',
      context: 'Uso del contexto',
      branch: 'Rama de Git',
      diff: 'Cambios en Git',
      '5h': 'Uso de 5 h',
      '5h-reset': 'Reinicio de 5 h',
      '5h-pace': 'Previsión de 5 h',
      week: 'Uso semanal',
      'week-reset': 'Reinicio semanal',
      'week-pace': 'Previsión semanal',
      'week-opus': 'Uso semanal (Opus)',
      'week-sonnet': 'Uso semanal (Sonnet)',
      'week-fable': 'Uso semanal (Fable)',
      cwd: 'Carpeta de trabajo',
      tokens: 'Tokens entr./sal./caché',
      'cache-hit': 'Aciertos de caché',
      duration: 'Duración de la sesión',
      turns: 'Prompts enviados',
      version: 'Versión de Claude Code',
    },
  },
  pt: {
    title: 'Linha de status',
    description: 'Escolha o que a linha de status mostra',
    opened: 'Escolha no painel os itens da linha de status.',
    updated: 'Linha de status atualizada.',
    colorsUpdated: 'Cores da linha de status atualizadas.',
    unread:
      'Não foi possível ler suas configurações, então nada foi alterado. Tente de novo.',
    unsaved: 'Não foi possível salvar a alteração. Tente de novo.',
    lit: {
      scanner: 'O scanner voltou.',
      kitt: 'O carro com scanner chegou. /zcar scanner traz o scanner normal de volta.',
      fire: 'A fogueira está acesa. /zcar scanner traz o scanner de volta.',
      candle: 'A vela está acesa. /zcar scanner traz o scanner de volta.',
      wave: 'O mar está em movimento. /zcar scanner traz o scanner de volta.',
      rocket: 'O foguete está pronto. /zcar scanner traz o scanner de volta.',
      penguin: 'O pinguim saiu para passear. /zcar scanner traz o scanner de volta.',
      cat: 'O gato está no teclado. /zcar scanner traz o scanner de volta.',
      sign: 'O letreiro está aceso. /zcar sign um / dois muda o texto e /zcar scanner traz o scanner de volta.',
    },
    signLimits: max =>
      `Escreva uma ou duas linhas separadas por /, de até ${max} colunas cada.`,
    language: name => `Idioma: ${name}`,
    unknownLanguage: typed => `Idioma não disponível: ${typed}`,
    unknownItem: typed => `Item desconhecido: ${typed}`,
    items: 'Itens',
    listedOnce: 'Cada item só pode aparecer uma vez.',
    tooManyLines: max => `Cabem no máximo ${max} linhas.`,
    twoColors: 'Informe duas cores diferentes, ou off.',
    colors: 'Cores',
    keys: 'Espaço: linha · ←/→: ordenar · ↑/↓: escolher · Esc: fechar',
    off: 'desligado',
    line: line => `linha ${line}`,
    suggested: 'Sugeridos',
    clear: 'Desligar os adicionados',
    showOwn: 'Mostrar sua linha de status',
    hideOwn: 'Ocultar sua linha de status',
    notify: 'Avisar ao terminar (1 min+)',
    finished: time => `Trabalho concluído em ${time}.`,
    light: 'Luz',
    newer: version =>
      `A v${version} saiu: /plugin → Marketplaces → zcar-statusline → Update marketplace e depois /reload-plugins`,
    toast: (newer, version) =>
      `zcar-statusline v${newer} já saiu (você tem a v${version}). Atualize em /plugin → Marketplaces.`,
    noRoom: lines =>
      `Linhas sem espaço: ${lines}. Oculte sua linha de status ou use menos linhas.`,
    likeIt: 'Gostou?',
    star: 'Dar uma estrela no GitHub',
    starred: 'Obrigado pela estrela!',
    starFailed: 'Não funcionou.',
    starLink: 'Dar uma estrela ao zcar-statusline no GitHub',
    names: {
      model: 'Modelo',
      effort: 'Thinking effort',
      context: 'Uso do contexto',
      branch: 'Branch do Git',
      diff: 'Alterações no Git',
      '5h': 'Uso de 5 h',
      '5h-reset': 'Reinício de 5 h',
      '5h-pace': 'Previsão de 5 h',
      week: 'Uso semanal',
      'week-reset': 'Reinício semanal',
      'week-pace': 'Previsão semanal',
      'week-opus': 'Uso semanal (Opus)',
      'week-sonnet': 'Uso semanal (Sonnet)',
      'week-fable': 'Uso semanal (Fable)',
      cwd: 'Pasta de trabalho',
      tokens: 'Tokens entr./saída/cache',
      'cache-hit': 'Acertos de cache',
      duration: 'Duração da sessão',
      turns: 'Prompts enviados',
      version: 'Versão do Claude Code',
    },
  },
  fr: {
    title: "Ligne d'état",
    description: "Choisir ce qu'affiche la ligne d'état",
    opened: "Choisissez les éléments de la ligne d'état dans le panneau.",
    updated: "Ligne d'état mise à jour.",
    colorsUpdated: "Couleurs de la ligne d'état mises à jour.",
    unread:
      "Vos réglages n'ont pas pu être lus, rien n'a donc été modifié. Réessayez.",
    unsaved: "La modification n'a pas pu être enregistrée. Réessayez.",
    lit: {
      scanner: 'Le scanner est de retour.',
      kitt: 'La voiture au scanner est là. /zcar scanner rétablit le scanner simple.',
      fire: 'Le feu de camp est allumé. /zcar scanner rétablit le scanner.',
      candle: 'La bougie est allumée. /zcar scanner rétablit le scanner.',
      wave: 'La mer est levée. /zcar scanner rétablit le scanner.',
      rocket: 'La fusée est prête. /zcar scanner rétablit le scanner.',
      penguin: 'Le manchot est parti se promener. /zcar scanner rétablit le scanner.',
      cat: 'Le chat est au clavier. /zcar scanner rétablit le scanner.',
      sign: 'Le panneau est allumé. /zcar sign un / deux change le texte, /zcar scanner rétablit le scanner.',
    },
    signLimits: max =>
      `Écrivez une ou deux lignes séparées par /, de ${max} colonnes au plus chacune.`,
    language: name => `Langue : ${name}`,
    unknownLanguage: typed => `Langue non disponible : ${typed}`,
    unknownItem: typed => `Élément inconnu : ${typed}`,
    items: 'Éléments',
    listedOnce: "Chaque élément ne peut figurer qu'une fois.",
    tooManyLines: max => `${max} lignes au maximum.`,
    twoColors: 'Indiquez deux couleurs différentes, ou off.',
    colors: 'Couleurs',
    keys: 'Espace : ligne · ←/→ : ordre · ↑/↓ : aller · Échap : fermer',
    off: 'désactivé',
    line: line => `ligne ${line}`,
    suggested: 'Suggérés',
    clear: 'Désactiver les ajouts',
    showOwn: "Afficher votre ligne d'état",
    hideOwn: "Masquer votre ligne d'état",
    notify: 'Notifier à la fin (1 min+)',
    finished: time => `Travail terminé en ${time}.`,
    light: 'Lumière',
    newer: version =>
      `v${version} disponible : /plugin → Marketplaces → zcar-statusline → Update marketplace, puis /reload-plugins`,
    toast: (newer, version) =>
      `zcar-statusline v${newer} est disponible (vous avez la v${version}). Mettez à jour dans /plugin → Marketplaces.`,
    noRoom: lines =>
      `Lignes sans place : ${lines}. Masquez votre ligne d'état ou utilisez moins de lignes.`,
    likeIt: 'Ça vous plaît ?',
    star: 'Ajouter une étoile sur GitHub',
    starred: "Merci pour l'étoile !",
    starFailed: "Cela n'a pas fonctionné.",
    starLink: 'Ajouter une étoile à zcar-statusline sur GitHub',
    names: {
      model: 'Modèle',
      effort: 'Thinking effort',
      context: 'Contexte utilisé',
      branch: 'Branche Git',
      diff: 'Modifications Git',
      '5h': 'Utilisation 5 h',
      '5h-reset': 'Réinitialisation 5 h',
      '5h-pace': 'Prévision 5 h',
      week: 'Utilisation hebdo',
      'week-reset': 'Réinitialisation hebdo',
      'week-pace': 'Prévision hebdo',
      'week-opus': 'Utilisation hebdo (Opus)',
      'week-sonnet': 'Utilisation hebdo (Sonnet)',
      'week-fable': 'Utilisation hebdo (Fable)',
      cwd: 'Dossier de travail',
      tokens: 'Tokens entrée/sortie/cache',
      'cache-hit': 'Taux de cache',
      duration: 'Durée de la session',
      turns: 'Prompts envoyés',
      version: 'Version de Claude Code',
    },
  },
  de: {
    title: 'Statuszeile',
    description: 'Auswählen, was die Statuszeile zeigt',
    opened: 'Wähle die Elemente der Statuszeile im Fenster aus.',
    updated: 'Statuszeile aktualisiert.',
    colorsUpdated: 'Farben der Statuszeile aktualisiert.',
    unread:
      'Deine Einstellungen konnten nicht gelesen werden, daher wurde nichts geändert. Versuche es noch einmal.',
    unsaved:
      'Die Änderung konnte nicht gespeichert werden. Versuche es noch einmal.',
    lit: {
      scanner: 'Der Scanner ist zurück.',
      kitt: 'Das Auto mit Scanner ist da. /zcar scanner holt den einfachen Scanner zurück.',
      fire: 'Das Lagerfeuer brennt. /zcar scanner holt den Scanner zurück.',
      candle: 'Die Kerze brennt. /zcar scanner holt den Scanner zurück.',
      wave: 'Das Meer wogt. /zcar scanner holt den Scanner zurück.',
      rocket: 'Die Rakete steht bereit. /zcar scanner holt den Scanner zurück.',
      penguin: 'Der Pinguin geht spazieren. /zcar scanner holt den Scanner zurück.',
      cat: 'Die Katze sitzt an der Tastatur. /zcar scanner holt den Scanner zurück.',
      sign: 'Die Anzeigetafel leuchtet. /zcar sign eins / zwei ändert den Text, /zcar scanner holt den Scanner zurück.',
    },
    signLimits: max =>
      `Schreib eine oder zwei Zeilen, getrennt durch /, mit je höchstens ${max} Spalten.`,
    language: name => `Sprache: ${name}`,
    unknownLanguage: typed => `Nicht verfügbare Sprache: ${typed}`,
    unknownItem: typed => `Unbekanntes Element: ${typed}`,
    items: 'Elemente',
    listedOnce: 'Jedes Element darf nur einmal vorkommen.',
    tooManyLines: max => `Höchstens ${max} Zeilen sind möglich.`,
    twoColors: 'Gib zwei verschiedene Farben an, oder off.',
    colors: 'Farben',
    keys: 'Leertaste: Zeile · ←/→: ordnen · ↑/↓: wählen · Esc: Ende',
    off: 'aus',
    line: line => `Zeile ${line}`,
    suggested: 'Vorschlag',
    clear: 'Hinzugefügte aus',
    showOwn: 'Eigene Statuszeile einblenden',
    hideOwn: 'Eigene Statuszeile ausblenden',
    notify: 'Bei Abschluss melden (ab 1 min)',
    finished: time => `Fertig nach ${time}.`,
    light: 'Licht',
    newer: version =>
      `v${version} ist da: /plugin → Marketplaces → zcar-statusline → Update marketplace, dann /reload-plugins`,
    toast: (newer, version) =>
      `zcar-statusline v${newer} ist da (du hast v${version}). Aktualisiere unter /plugin → Marketplaces.`,
    noRoom: lines =>
      `Zeilen ohne Platz: ${lines}. Blende deine eigene Statuszeile aus oder nutze weniger Zeilen.`,
    likeIt: 'Gefällt es dir?',
    star: 'Stern auf GitHub geben',
    starred: 'Danke für den Stern!',
    starFailed: 'Das hat nicht geklappt.',
    starLink: 'zcar-statusline auf GitHub einen Stern geben',
    names: {
      model: 'Modell',
      effort: 'Thinking effort',
      context: 'Kontextnutzung',
      branch: 'Git-Branch',
      diff: 'Git-Änderungen',
      '5h': '5-Std.-Nutzung',
      '5h-reset': '5-Std.-Zurücksetzung',
      '5h-pace': '5-Std.-Prognose',
      week: 'Wochennutzung',
      'week-reset': 'Wochen-Zurücksetzung',
      'week-pace': 'Wochenprognose',
      'week-opus': 'Wochennutzung (Opus)',
      'week-sonnet': 'Wochennutzung (Sonnet)',
      'week-fable': 'Wochennutzung (Fable)',
      cwd: 'Arbeitsverzeichnis',
      tokens: 'Tokens ein/aus/Cache',
      'cache-hit': 'Cache-Trefferquote',
      duration: 'Sitzungsdauer',
      turns: 'Gesendete Prompts',
      version: 'Claude-Code-Version',
    },
  },
  vi: {
    title: 'Dòng trạng thái',
    description: 'Chọn nội dung hiện trên dòng trạng thái',
    opened: 'Hãy chọn các mục của dòng trạng thái trong bảng.',
    updated: 'Đã cập nhật dòng trạng thái.',
    colorsUpdated: 'Đã cập nhật màu của dòng trạng thái.',
    unread: 'Không đọc được cài đặt của bạn nên chưa thay đổi gì. Hãy thử lại.',
    unsaved: 'Không lưu được thay đổi. Hãy thử lại.',
    lit: {
      scanner: 'Đèn quét đã trở lại.',
      kitt: 'Chiếc xe gắn đèn quét đã đến. Gõ /zcar scanner để quay lại đèn quét thường.',
      fire: 'Lửa trại đã cháy. Gõ /zcar scanner để quay lại đèn quét.',
      candle: 'Nến đã được thắp. Gõ /zcar scanner để quay lại đèn quét.',
      wave: 'Sóng đã nổi lên. Gõ /zcar scanner để quay lại đèn quét.',
      rocket: 'Tên lửa đã sẵn sàng. Gõ /zcar scanner để quay lại đèn quét.',
      penguin: 'Chim cánh cụt đã ra ngoài đi dạo. Gõ /zcar scanner để quay lại đèn quét.',
      cat: 'Mèo đã ngồi vào bàn phím. Gõ /zcar scanner để quay lại đèn quét.',
      sign: 'Bảng chữ đã bật. Gõ /zcar sign một / hai để đổi chữ, /zcar scanner để quay lại đèn quét.',
    },
    signLimits: max =>
      `Hãy viết một hoặc hai dòng, cách nhau bằng /, mỗi dòng tối đa ${max} cột.`,
    language: name => `Ngôn ngữ: ${name}`,
    unknownLanguage: typed => `Ngôn ngữ không được hỗ trợ: ${typed}`,
    unknownItem: typed => `Mục không xác định: ${typed}`,
    items: 'Các mục',
    listedOnce: 'Mỗi mục chỉ được ghi một lần.',
    tooManyLines: max => `Chỉ hiện được tối đa ${max} dòng.`,
    twoColors: 'Hãy nhập hai màu khác nhau, hoặc off.',
    colors: 'Màu',
    keys: 'Phím cách: dòng · ←/→: thứ tự · ↑/↓: chọn · Esc: đóng',
    off: 'tắt',
    line: line => `dòng ${line}`,
    suggested: 'Gợi ý',
    clear: 'Tắt các mục đã thêm',
    showOwn: 'Hiện dòng trạng thái của bạn',
    hideOwn: 'Ẩn dòng trạng thái của bạn',
    notify: 'Báo khi xong (từ 1 phút)',
    finished: time => `Đã xong sau ${time}.`,
    light: 'Ánh sáng',
    newer: version =>
      `Đã có v${version}: /plugin → Marketplaces → zcar-statusline → Update marketplace, rồi /reload-plugins`,
    toast: (newer, version) =>
      `Đã có zcar-statusline v${newer} (bạn đang dùng v${version}). Cập nhật trong /plugin → Marketplaces.`,
    noRoom: lines =>
      `Không đủ chỗ cho ${lines} dòng: hãy ẩn dòng trạng thái của bạn hoặc dùng ít dòng hơn.`,
    likeIt: 'Bạn thích chứ?',
    star: 'Tặng sao trên GitHub',
    starred: 'Cảm ơn bạn đã tặng sao!',
    starFailed: 'Không thành công.',
    starLink: 'Tặng sao cho zcar-statusline trên GitHub',
    names: {
      model: 'Mô hình',
      effort: 'Thinking effort',
      context: 'Mức dùng ngữ cảnh',
      branch: 'Nhánh Git',
      diff: 'Thay đổi Git',
      '5h': 'Mức dùng 5 giờ',
      '5h-reset': 'Đặt lại 5 giờ',
      '5h-pace': 'Dự báo 5 giờ',
      week: 'Mức dùng tuần',
      'week-reset': 'Đặt lại tuần',
      'week-pace': 'Dự báo tuần',
      'week-opus': 'Mức dùng tuần (Opus)',
      'week-sonnet': 'Mức dùng tuần (Sonnet)',
      'week-fable': 'Mức dùng tuần (Fable)',
      cwd: 'Thư mục làm việc',
      tokens: 'Token vào/ra/bộ đệm',
      'cache-hit': 'Tỷ lệ trúng bộ đệm',
      duration: 'Thời lượng phiên',
      turns: 'Số prompt đã gửi',
      version: 'Phiên bản Claude Code',
    },
  },
}

/** East Asian letters, which take two columns of a terminal each. */
const WIDE =
  /[\u1100-\u115f\u2e80-\u303e\u3041-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff01-\uff60\uffe0-\uffe6]/g

/** The columns a text takes in a terminal. */
export const columnsOf = (text: string) =>
  text.length + (text.match(WIDE)?.length ?? 0)
