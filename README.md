# Daily Notes But Better

An Obsidian plugin with a calendar view that keeps all your daily entries in one master file instead of one file per day.

## Quick start

1. Download `main.js`, `manifest.json` and `styles.css` from the
   [latest release](https://github.com/rak1337/daily-notes-but-better/releases/latest).
2. Put them in a folder named `daily-notes-but-better` inside your vault's `.obsidian/plugins/` folder (`.obsidian` is
   hidden).
3. In Obsidian, open **Settings → Community plugins**, refresh the list and turn on **Daily Notes But Better**.
4. Click the calendar icon in the left ribbon, or run **Open calendar view** from the command palette.

The plugin is not in Obsidian's Community Plugins directory yet, so it has to be installed this way (or with BRAT,
using this repository's address).

## Features

- **One file, no clutter:** daily entries live in a single Markdown file (for example `Log/Daily Log.md`), in
  reverse-chronological order, instead of hundreds of tiny files.
- **Calendar in the sidebar:** click a day to jump to its entry. If there is none, the plugin works out where that date
  belongs and inserts a heading for it.
- **Streak dots:** days that have entries are marked on the calendar.
- **Templates:** a template of your choice is inserted for each new day.
- **One file per day, if you want it:** a setting switches to the traditional behaviour for a vault that needs it.

## Usage

- **Click a day** to go straight to its line in the log and start typing.
- Use `<` and `>` to move between months.
- New days get a heading in the date format you set, and your template underneath.

### Settings

**Log Mode** chooses between the two modes.

- **Single master file** (default):
  - **Target Master File Path:** the file that holds every entry, for example `Log/Daily Log.md`.
  - **Date Format:** the heading format for each day. The calendar recognises existing headings in the same format,
    so formats such as `dddd, MMMM D, YYYY` work as well as the default ISO-style one.
  - **Template:** a note inserted under each new day.
- **One file per day** (`multi`):
  - **Daily Logs Folder:** where the daily notes go.
  - **Multi-mode Date Format:** the file name format, for example `YYYY-MM-DD`. A slash makes
    folders: `YYYY/MM/YYYY-MM-DD` puts a day in `2026/12/`.

## How it works

When you pick a day, the plugin reads the master file, finds the heading for that date in your date format, and moves
the cursor there. If the heading is missing, it inserts one in date order. The streak dots come from the same scan of
the file's headings.

## Development

The generated `main.js` is committed so the plugin can be installed straight from a clone or a release. CI checks that
it matches a fresh build.

```bash
npm ci
npm run lint
npm run build      # npm run dev rebuilds on every change
```

## Releases and deployment

- The version is in `manifest.json` and `package.json`, with the minimum Obsidian version for each release in
  `versions.json`. Each release is described in [CHANGELOG.md](CHANGELOG.md).
- A release is a GitHub release tagged with the bare version number (for example `1.0.1`) carrying `main.js`,
  `manifest.json` and `styles.css`, as Obsidian expects.

## Contributing

Issues and pull requests are welcome. Run `npm run lint` and `npm run build`, and commit the rebuilt `main.js`.

## License

MIT, see [LICENSE](LICENSE). Built by [Rakshak D S](https://rakshak.dev).
