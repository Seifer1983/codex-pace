# Codex Pace

[Русский](README.md) · **English**

**[Download Codex-Pace.zip](https://github.com/Seifer1983/codex-pace/releases/latest/download/Codex-Pace.zip)** · [Install without Git](#install-from-a-zip) · [All releases](https://github.com/Seifer1983/codex-pace/releases) · [MIT license](LICENSE)

Codex Pace is a Hermes Desktop plugin that shows **usage / target** in the status bar. For example, `7д 40 / 59%` means you’ve used 40% of your weekly quota, while your target at this point is 59%. Click the indicator to see whether your quota is likely to last until the next reset.

The plugin interface is in Russian. `5ч` means five hours and `7д` means seven days.

**Status bar indicator**

![Codex in the status bar: 40% used, 59% target](docs/screenshots/windows-status.png)

When space is tight, the indicator drops the `Codex` label and tightens the spacing. The two limits can stack vertically. If the numbers still don’t fit, you’ll see a colored `C`. Hover for usage and targets or click for the full breakdown.

**Click for details**

![Weekly quota: 42% used against a 59% target, with 17 percentage points to spare, reset time and forecast](docs/screenshots/macos-limits.png)

The colored bar shows usage. The vertical line marks the current target. Green means you’re on or below target. Yellow means you’re over by up to 5 percentage points. Red means you’re over by more than 5 points or have reached the limit.

## How the target works

The **target** is the percentage of the quota window that has elapsed. For the weekly target, you can count weekdays only, using your local time zone. This setting is saved on your device.

The **forecast** uses your average usage since the start of the window, including weekends. It changes as your usage changes.

## Where the numbers come from

Connect Codex in Hermes Desktop. The plugin reads quota windows from the active Hermes profile through `model.options`. You don’t need to sign in to OpenAI again. If Codex reports only a weekly limit, the plugin won’t show a five-hour limit. It does not combine quotas across accounts.

While the window is active, the plugin normally checks Hermes once a minute. Hermes caches responses, so recent usage may take a little longer to appear.

## Install from a ZIP

1. [Download Codex-Pace.zip](https://github.com/Seifer1983/codex-pace/releases/latest/download/Codex-Pace.zip). No GitHub account is required. On the release page, choose `Codex-Pace.zip`, not `Source code (zip)`.
2. Extract the archive. If Safari already extracted it in Downloads, skip this step.
3. Move the entire `codex-pace` folder into the plugins directory **on the computer running Hermes Desktop**. Create `desktop-plugins` if needed. If `codex-pace` is already there, see [Updating](#updating).

| System | How to open the plugins directory |
| --- | --- |
| macOS | In Finder press **⌘⇧G** and enter `~/.hermes/desktop-plugins/` |
| Windows | Paste `%LOCALAPPDATA%\hermes\desktop-plugins\` into the File Explorer address bar |

If you use a custom `HERMES_HOME`, use its `desktop-plugins` directory. The final path should be `desktop-plugins/codex-pace/plugin.js`, with no extra folder in between.

**On a Mac**, if the ZIP is still in Downloads and you haven’t installed the plugin yet, you can extract it directly from Terminal:

```sh
d="${HERMES_HOME:-$HOME/.hermes}/desktop-plugins"
mkdir -p "$d" && unzip -n "$HOME/Downloads/Codex-Pace.zip" -d "$d"
```

Look for the indicator at the bottom right. If it doesn’t appear, open the Hermes command palette, run **Reload desktop plugins** and check that the plugin is enabled.

## Install with Git

Run the commands below on the computer running Hermes Desktop, even if your Hermes server is remote. If you previously installed the ZIP, first move the existing `codex-pace` folder outside `desktop-plugins` as a backup.

**macOS** (Terminal):

```sh
d="${HERMES_HOME:-$HOME/.hermes}/desktop-plugins/codex-pace"
git clone https://github.com/Seifer1983/codex-pace.git "$d"
```

**Windows** (PowerShell):

```powershell
$base = if ($env:HERMES_HOME) { $env:HERMES_HOME } else { Join-Path $env:LOCALAPPDATA 'hermes' }
$d = Join-Path $base 'desktop-plugins\codex-pace'
git clone https://github.com/Seifer1983/codex-pace.git $d
```

Keep the folder name `codex-pace`. If necessary, run **Reload desktop plugins** and make sure the plugin is enabled.

## Updating

**ZIP installation:** Extract the latest ZIP in Downloads. Back up your old `plugin.js` outside `desktop-plugins`, then replace it with the new file from the archive. The `unzip -n` command above does not overwrite existing files.

**Git installation:** Don’t extract a ZIP over a Git checkout. Run `git pull --ff-only` inside the plugin folder. To review changes first, run `git fetch origin` followed by `git diff HEAD..origin/main -- plugin.js`. To return to the first release with a clean working tree, run `git switch --detach v1.0.0`. Run `git switch main` to return to the main branch.

Update each device separately. The plugin does not update itself.

## Checks

Run `node --check plugin.js` and `node --test test.mjs` with Node.js 22 or later. You don’t need Node.js to use the plugin. After changing the UI, check the indicator and the popover in Hermes Desktop.

## License

[MIT](LICENSE) © 2026 Seifer1983. You may use, modify and distribute the plugin, including in commercial projects. Include the copyright and permission notices when distributing copies or substantial portions of the software.
