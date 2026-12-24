# Codex Pace

**[Скачать Codex-Pace.zip](https://github.com/Seifer1983/codex-pace/releases/latest/download/Codex-Pace.zip)** · [Установка без Git](#установка-из-архива) · [Все версии](https://github.com/Seifer1983/codex-pace/releases)

Codex Pace показывает **расход / план** в нижней строке Hermes Desktop. Например, `7д 40 / 59%` означает, что потрачено 40% недельного лимита, а по плану к этому моменту можно было потратить 59%.

**Индикатор в строке состояния**

![Индикатор Codex внизу окна Hermes Desktop: расход 40%, план 59%](docs/screenshots/windows-status.png)

**Карточка по клику**

![Карточка лимитов Codex: расход 42%, план 59%, запас 17 п.п., время сброса и прогноз](docs/screenshots/macos-limits.png)

Цветная полоса показывает фактический расход, вертикальная черта — план на текущий момент. Зелёный означает, что расход в пределах плана, жёлтый — превышение до 5 п.п., красный — превышение больше 5 п.п. или исчерпанный лимит.

## Как рассчитывается план

Используется `model.options` профиля Hermes. Вход в OpenAI внутри плагина не нужен. Если аккаунт возвращает только неделю, второй лимит не рисуется. Плагин не складывает разные аккаунты. План — доля прошедшего времени периода; по желанию можно учитывать только будни в местном часовом поясе. Переключатель хранится на этом компьютере. Прогноз всегда использует средний расход за календарное время с начала периода. Это оценка, а не гарантия. Обычно запрос к Hermes идёт раз в минуту при активном окне, сервис кэширует данные.

## Установка из архива

1. [Скачайте Codex-Pace.zip](https://github.com/Seifer1983/codex-pace/releases/latest/download/Codex-Pace.zip). Для приватного репозитория войдите в GitHub под аккаунтом с доступом. Выбирайте именно `Codex-Pace.zip`, а не `Source code (zip)`.
2. Распакуйте архив. Если Safari уже распаковал его в «Загрузках», этот шаг можно пропустить.
3. Перенесите папку `codex-pace` целиком в папку плагинов **на компьютере с Hermes Desktop**. Если `desktop-plugins` ещё нет, создайте её. Если `codex-pace` уже есть, перейдите к [обновлению](#обновление).

| Система | Как открыть папку плагинов |
| --- | --- |
| macOS | В Finder нажмите **⌘⇧G** и введите `~/.hermes/desktop-plugins/` |
| Windows | Вставьте в адресную строку Проводника `%LOCALAPPDATA%\hermes\desktop-plugins\` |

При нестандартном `HERMES_HOME` используйте папку `desktop-plugins` внутри него. Итоговый путь — `desktop-plugins/codex-pace/plugin.js`, без лишней вложенной папки.

**На Mac можно сразу распаковать ZIP через Терминал**, если файл лежит в «Загрузках» и плагин ещё не установлен:

```sh
d="${HERMES_HOME:-$HOME/.hermes}/desktop-plugins"
mkdir -p "$d" && unzip -n "$HOME/Downloads/Codex-Pace.zip" -d "$d"
```

Индикатор появится справа внизу. Если его нет, откройте палитру команд Hermes → **Reload desktop plugins** и проверьте, что плагин включён.

## Установка через Git

Нужны Git и доступ к приватному репозиторию. В примерах используется GitHub CLI (`gh auth login` при необходимости). Команды используют помощник GitHub CLI только для этого репозитория. Desktop загружает код из локальной папки, не с удалённого сервера. Если папка уже существует, не клонируйте поверх неё. Для старой копии без Git сначала переместите её целиком за пределы `desktop-plugins` как резервную копию.

**macOS** (Terminal):

```sh
d="${HERMES_HOME:-$HOME/.hermes}/desktop-plugins/codex-pace"
git clone -c 'credential.https://github.com.helper=!gh auth git-credential' https://github.com/Seifer1983/codex-pace.git "$d"
```

**Windows** (PowerShell):

```powershell
$base = if ($env:HERMES_HOME) { $env:HERMES_HOME } else { Join-Path $env:LOCALAPPDATA 'hermes' }
$d = Join-Path $base 'desktop-plugins\codex-pace'
git clone -c 'credential.https://github.com.helper=!gh auth git-credential' https://github.com/Seifer1983/codex-pace.git $d
```

Папка должна называться `codex-pace`. Если индикатор не появился, откройте палитру команд Hermes → **Reload desktop plugins** и проверьте, что плагин включён.

## Обновление

**Из архива.** Скачайте новый ZIP и распакуйте его в «Загрузках». Сохраните старый `plugin.js` вне `desktop-plugins`, затем замените его новым файлом из архива. Команда с `unzip -n` выше не перезаписывает существующие файлы.

**Через Git.** Не распаковывайте ZIP поверх Git-копии. В папке плагина выполните `git pull --ff-only`. Для просмотра изменений до установки: `git fetch origin` и `git diff HEAD..origin/main -- plugin.js`. Для возврата к первой версии при чистой рабочей копии: `git switch --detach v1.0.0`, для возврата на основную ветку — `git switch main`.

Обновляйте каждое устройство отдельно. Автоматического обновления нет.

## Проверки

`node --check plugin.js` и `node --test test.mjs` (Node.js 22+). Для самого плагина установка Node.js не требуется. После изменения интерфейса проверьте индикатор и всплывающую карточку в Hermes Desktop.
