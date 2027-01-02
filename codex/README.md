# zcar-statusline: Codex CLI용 (실험)

**한국어** | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

Codex CLI의 사용자 지정 상태 줄에 움직이는 불빛, 토큰 속도와 세션 정보를 표시하는 MCP 서버입니다.
스캐너만 띄우는 대신 자동차, 모닥불, 촛불을 켤 수도 있습니다.
Codex의 해당 기능이 아직 실험 단계라 규격이 바뀔 수 있습니다.

| 자동차 `$zcar car` 또는 `$zcar kitt` |
| :---: |
| ![Codex CLI에서 스캐너를 단 자동차가 나오는 세 줄짜리 상태 줄](../images/codex-car.png) |

## 설치

Codex CLI 0.173 이상과 Node.js 22.18 이상이 필요합니다.

```
codex features enable tui_extensions_statusline
codex plugin marketplace add stepanowon/zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

Codex를 다시 시작하고 `/statusline` → **Choose a status line provider** → **zcar statusline**을 선택합니다.

### 업데이트

셸에서 실행한 뒤 Codex를 종료하고 다시 실행합니다. 설정은 그대로 남습니다.

```
codex plugin marketplace upgrade zcar-statusline
codex plugin add zcar-statusline@zcar-statusline
```

## 설정

Codex에서 `$zcar`를 입력하고 목록에서 zcar 스킬을 고른 뒤, 바꿀 내용을 이어서 적습니다. 내용 없이 보내면 설정 화면이 새 창으로 열립니다. ↑/↓로 이동하고 Space와 ←/→로 바꾸며, 바꾸면 바로 저장됩니다. 새 창은 Windows에서만 열리고, macOS와 Linux에서는 터미널에서 실행할 명령을 알려 줍니다.

| 입력 | 동작 |
| --- | --- |
| `$zcar` | 설정 화면을 새 창으로 열기 |
| `$zcar owl`, `$zcar kitt` … | 형상 선택 |
| `$zcar sign 첫 줄 / 둘째 줄` | 전광판에 직접 쓴 문구 표시(한두 줄) |
| `$zcar model effort branch / context 5h week` | 항목 선택 |
| `$zcar color amber blue`, `$zcar color off` | 항목 배경색 두 가지 선택, 끄기 |
| `$zcar off` | 항목 모두 끄기 |
| `$zcar default` | 항목만 추천 구성으로 되돌리기 |

`/`로 줄을 나누며, 바꾼 내용은 1초쯤 뒤에 반영됩니다.

Codex는 플러그인이 `/zcar` 같은 슬래시 명령을 추가할 수 없어 스킬로 제공합니다. 모델이 설정 명령을 대신 실행하므로 사용량이 조금 들고, 작업 폴더 밖의 설정 파일에 쓰기 위해 승인을 물을 수 있습니다.

| 항목 | 표시 내용 |
| --- | --- |
| `model` | 모델 |
| `effort` | 추론 강도 |
| `context` | 컨텍스트 사용량과 비율 |
| `branch` | Git 브랜치 |
| `diff` | 커밋하지 않은 변경의 추가·삭제 줄 수 |
| `5h` | 5시간 한도 사용률 |
| `5h-reset` | 5시간 한도 초기화까지 남은 시간 |
| `5h-pace` | 5시간 사용률의 예측: 초기화 전에 바닥나면 바닥날 때까지 남은 시간, 아니면 초기화 시점의 사용률 |
| `week` | 주간 한도 사용률 |
| `week-reset` | 주간 한도 초기화까지 남은 시간 |
| `week-pace` | 주간 사용률의 예측 (같은 방식) |
| `cwd` | 작업 폴더 |
| `tokens` | 입력·출력·캐시 토큰 |
| `cache-hit` | 캐시 적중률 |
| `duration` | 대화를 만든 뒤 지난 시간 |
| `version` | Codex 버전 |

- 항목: `/`로 줄을 나누며 최대 네 줄입니다. Codex가 상태 줄을 세 줄까지만 보여 주므로, 세 번째와 네 번째 줄의 항목은 비용 뒤에 이어집니다. `off`면 불빛과 토큰, 비용만 표시합니다.
- 색상: 서로 다른 두 색 또는 `off`. `cyan teal amber blue purple pink`
- 불빛: `scanner`(기본값), `fire`(모닥불), `candle`(촛불). 모닥불과 촛불은 왼쪽 세 줄에, 항목은 오른쪽 1~2번째 줄에, 토큰과 비용은 3번째 줄에 나옵니다. `wave`(파도), `rocket`(로켓), `penguin`(펭귄), `cat`(고양이), `puppy`(강아지), `owl`(부엉이), `coffee`(커피잔), `fish`(어항), `train`(기차), `sebae` / `bow`(새해 세배), `hourglass`(모래시계), `volcano`(화산), `ecg`(심전도), `battery`(배터리), `weather`(날씨), `sheep`(붉은 양): 이들도 왼쪽 세 줄에 나옵니다. `kitt` / `car`(스캐너를 단 자동차)도 왼쪽 세 줄에 나옵니다.
- `$zcar sign 첫 줄 / 둘째 줄`: 전광판에 직접 쓴 문구를 한두 줄로 보여 줍니다. 한 줄은 최대 30칸(한글은 15자)입니다.
- Codex가 값을 보내지 않은 항목은 `0`이나 `--`로 표시됩니다.
- Git이 2.26보다 오래되면 `diff`가 표시되지 않습니다. diff를 읽기 전에 Git 설정을 먼저 읽는데, 여기에 Git 2.26 이상이 필요합니다.
- 폴더에 들어 있는 Git 설정의 명령은 실행되지 않습니다. `branch`와 `diff`는 몇 초마다 작업 폴더에서 `git`을 실행합니다. 압축 파일을 푼 폴더처럼 `.git`째로 받은 폴더는 설정에 `git diff`가 실행할 명령(`core.fsmonitor`, 필터의 `clean`·`process`)을 넣어 둘 수 있는데, zcar는 이를 끄고 실행합니다. Git LFS처럼 본인의 Git 설정에 있는 필터는 그대로 동작합니다. 폴더가 지정한 필터가 걸린 파일의 변경은 필터 없이 세고, 서브모듈 안의 변경은 세지 않습니다. 0.2.4에서 고쳐졌습니다. 0.3.1부터는 `git diff`가 폴더에 지정된 원격 저장소에서 빠진 객체를 받아 오지 않으므로 `core.sshCommand`도 실행되지 않고, Windows에서 폴더에 든 `git.exe`가 Git 대신 실행되지도 않습니다. 이전 버전을 쓰고 있다면 위의 방법으로 새 버전을 받으세요.

### 색 없이 쓰기

`NO_COLOR`를 쓰는 터미널에서는 배경색 대신 `|`로 항목을 구분하고, 스캐너의 밝기는 글자 모양(`·░▒▓█`)으로 구분합니다. 나머지 형상은 ASCII 아트로 그리고, 자동차의 불빛은 스캐너처럼 표시합니다.

## Claude Code용과 다른 점

- Codex가 상태 줄을 약 1초마다 갱신하므로, 불빛이 부드럽게 흐르지 않고 1초에 4칸씩 움직입니다. Codex에 고정된 간격이라 더 자주 그릴 수 없습니다. 속도는 일정하며, 토큰을 쓰는 동안에만 움직입니다. 모닥불과 촛불도 1초에 한 번씩 모양이 바뀝니다.
- Codex가 상태 줄을 세 줄까지만 보여 주므로, 네 줄인 모닥불과 촛불이 세 줄 크기로 나옵니다.
- 초당 토큰은 누적 토큰이 최근 5초 동안 늘어난 양으로 계산합니다. 캐시 읽기는 뺍니다.
- `duration`은 스레드를 만든 때부터 잰 시간이라, 이어서 연 스레드는 길게 나옵니다.
- `turns`, `week-opus`, `week-sonnet`, `week-fable`은 없습니다. 설정 화면은 Codex 안이 아니라 별도 창에서 열립니다.
- 비용은 Codex가 값을 줄 때만 표시합니다.
- 컨텍스트가 창의 85%에 도달하면 불빛이 보라색으로 바뀝니다. Codex는 자동 압축 지점을 알려 주지 않기 때문입니다. 응답 대기, 도구 실행, 턴 종료 색은 Claude Code용에만 있습니다. `tok/s` 앞에 항상 나오는 세션 상태도 그래서 `ctx full`, `working`, `idle`만 표시합니다.

## 개발

```
node --test codex/tests/check.mjs          # 검사
npm --prefix codex install                 # 타입 검사 도구 설치(한 번만)
npm --prefix codex run types               # 타입 검사
codex plugin marketplace add ./            # 받아 둔 저장소를 마켓플레이스로 추가
codex plugin add zcar-statusline@zcar-statusline
```

설치하면 파일이 Codex의 캐시로 복사되므로, 고친 뒤에는 `.codex-plugin/plugin.json`의 버전을 올리고 다시 설치합니다.

## 삭제

`/statusline`에서 다른 항목을 고른 뒤 실행합니다.

```
codex plugin remove zcar-statusline@zcar-statusline
codex plugin marketplace remove zcar-statusline
```

`~/.codex/zcar.json`은 남으므로 필요 없으면 지웁니다.
