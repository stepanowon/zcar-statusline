# Antigravity CLI용 zcar-statusline (실험)

**한국어** | [English](README.en.md) | [日本語](README.ja.md) | [简体中文](README.zh.md) | [Español](README.es.md) | [Português](README.pt.md) | [Français](README.fr.md) | [Deutsch](README.de.md) | [Tiếng Việt](README.vi.md)

토큰을 쓰는 동안 움직이는 형상과 토큰 속도, 세션 정보를 Antigravity CLI(`agy`)의 상태 줄에 네 줄로 보여 줍니다. 아직 실험 단계라 바뀔 수 있습니다.

```
         ZZZ    Gemini Helium (High)  effort high
 ▄     ▄        ctx 0/1.05M 0%  week 13%
 █▂▂█▂▂██▄█▄▄   ~/project  git main
 ▀██▄███▄▄▄▄▄▀  idle           0 tok/s  total 0 tok  v1.6.4
```

## 설치

Antigravity CLI 1.6.2 이상(1.6.4에서 확인), Node.js 22.18 이상, Git이 필요합니다.

셸에서 플러그인을 설치합니다.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

그다음 `agy`를 새로 시작하고 상태 줄을 켭니다. 플러그인은 상태 줄을 스스로 등록할 수 없어 한 번 필요합니다.

```
/zcar-statusline:agy:zcar on
```

**명령을 실행한 뒤에는 `agy`를 종료하고 다시 실행해야** 상태 줄이 나옵니다.

`/zcar-statusline:agy:zcar on`은 `~/.gemini/antigravity-cli/settings.json`에 상태 줄을 등록합니다. 다른 상태 줄을 쓰고 있으면 바꾸지 않고 먼저 알립니다.

### 업데이트

셸에서 실행한 뒤 `agy`를 종료하고 다시 실행합니다. 설정은 그대로 남습니다.

```
agy plugin install https://github.com/stepanowon/zcar-statusline
```

### 플러그인 없이 설치하기

```
git clone https://github.com/stepanowon/zcar-statusline.git
node zcar-statusline/agy/zcar.mjs install
```

내려받은 저장소에서 바로 쓸 수도 있습니다. `/skills reload` 뒤에 `/zcar on`을 실행하세요. 저장소를 옮기면 두 가지를 다시 실행합니다. 플러그인과 함께 설치하지는 마세요.

## 설정

| 입력 | 동작 |
| --- | --- |
| `/zcar-statusline:agy:zcar on` | 상태 줄 켜기 |
| `/zcar` | 설정 화면을 새 창으로 열기 |
| `/zcar cat`, `/zcar kitt` … | 형상 선택 |
| `/zcar sign 첫 줄 / 둘째 줄` | 전광판에 직접 쓴 문구 표시(한두 줄) |
| `/zcar model effort / context week` | 항목 선택. `/`로 줄을 나누며 최대 4줄이고, 4번째 줄은 비용 뒤에 이어짐 |
| `/zcar color amber blue`, `/zcar color off` | 항목 배경색 두 가지 선택, 끄기 |
| `/zcar off` | 항목 모두 끄기 |
| `/zcar default` | 모두 기본값으로 |
| `/zcar remove` | 상태 줄 끄기(등록 해제) |

형상: `scanner` `kitt` (`car`) `fire` `candle` `wave` `rocket` `penguin` `cat` `puppy` `owl` `coffee` `fish` `train` `sebae` (`bow`) `hourglass` `volcano` `ecg` `battery` `weather` `sheep` `sign`. 기본값은 `cat`입니다.

| 항목 | 표시 내용 |
| --- | --- |
| `model` | 모델 |
| `effort` | 추론 강도 |
| `context` | 컨텍스트 사용량과 비율 |
| `branch` | Git 브랜치 |
| `diff` | 커밋하지 않은 변경의 추가·삭제 줄 수 |
| `week` | 주간 한도 사용률 |
| `week-reset` | 주간 한도 초기화까지 남은 시간 |
| `week-pace` | 지금 속도로 쓸 때의 주간 한도 예측. 초기화 전에 다 쓰게 되면 그때까지 남은 시간, 아니면 초기화 시점의 사용률 |
| `cwd` | 작업 폴더 |
| `cache-hit` | 캐시 적중률 |
| `version` | Antigravity CLI 버전 |

`/zcar`는 스킬이라 모델이 설정 명령을 대신 실행합니다. 그래서 사용량이 조금 들고 실행 승인을 물을 수 있습니다. 설정은 `~/.gemini/antigravity-cli/zcar.json`에 저장되고 상태 줄이 다음에 갱신될 때 반영됩니다.

### 설정 화면

터미널에서 직접 열면 모델을 쓰지 않습니다. 새 창은 Windows와 macOS에서 자동으로 열리며, Linux에서는 이 명령을 사용하세요.

```
node "$HOME/.gemini/config/plugins/zcar-statusline/agy/zcar.mjs" ui
```

| 키 | 동작 |
| --- | --- |
| ↑ ↓ | 이동 |
| Space | 항목의 줄 바꾸기(꺼짐 → 1 → 2 → 3 → 4), 버튼 누르기, 문구 입력 |
| ← → | 형상과 색 바꾸기, 항목 순서 바꾸기 |
| Esc | 닫기 |

바꾸면 바로 저장됩니다. 미리보기의 값은 예시입니다.

## Claude Code 버전과 다른 점

- `agy`는 상태가 바뀔 때만 상태 줄을 갱신하며, 주기적으로 갱신하는 설정은 없습니다. 그래서 형상은 갱신될 때마다 다음 자세로 바뀌고 그 사이에는 멈춰 있습니다. 전광판의 문구는 잘린 채 멈추지 않도록 움직이지 않습니다.
- `tok/s`는 최근 5초 동안 늘어난 출력 토큰으로만 계산합니다. `total`은 `agy`가 보내는 입력과 출력의 합계입니다.
- 컨텍스트의 사용량과 비율은 `agy`가 비율을 계산하는 한도(예: `512K`)를 기준으로 합니다. 모델의 최대 크기보다 작습니다.
- 주간 한도는 Gemini 모델을 쓸 때만 나옵니다. 5시간 한도와 `tokens`, `duration`, `turns`는 없습니다.
- 도구 실행 중, 승인 대기, 컨텍스트 가득 참일 때 형상의 색이 바뀝니다(전광판 제외).
- 터미널이 좁으면 들어가지 않는 항목과 형상을 뺍니다. `NO_COLOR`를 쓰면 색 없이 그립니다.

형상의 자세, 출력 토큰 수, Git 정보와 작업 폴더 경로를 `~/.cache/zcar-statusline/agy`에 저장합니다. `agy`가 함께 보내는 이메일 주소는 저장하지 않습니다.

## 개발

```
node --test agy/tests/check.mjs
node --test pane/tests/check.mjs
npm --prefix codex install
codex/node_modules/.bin/tsc -p agy
```

## 삭제

플러그인을 지우기 전에 `agy`에서 `/zcar remove`를 실행해 상태 줄 등록을 해제합니다. 그다음 셸에서 실행합니다.

```
agy plugin uninstall zcar-statusline
```

설정과 기록까지 지우려면 다음을 삭제합니다. 첫 번째는 플러그인 없이 설치했을 때만 있습니다.

- `~/.gemini/config/skills/zcar`
- `~/.gemini/antigravity-cli/zcar.json`
- `~/.cache/zcar-statusline/agy`
