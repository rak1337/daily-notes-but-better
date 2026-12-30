# Changelog

## 1.1.0 (2026-12-30)

- The file name format can hold folders. `YYYY/MM/YYYY-MM-DD` puts a day in `2026/12/`, creates the folders it needs, and shows
  its dot in the calendar.
- The dots update when your notes are at the top of the vault, with no folder set.

## 1.0.2 (2026-12-30)

- Clicking a day that goes at the end of the log puts the cursor on its heading, not on the divider below it.
- The template path works with or without `.md`. If the template isn't there, a notice says so in both modes.
- A blank line stays above the `---` after each new day, so the text before it no longer turns into a heading.
- Days in a log with Windows line endings are found, so clicking one no longer adds it a second time.
- The dots update when a daily note is deleted or renamed.

## 1.0.1 (2026-12-21)

- README rewritten in the standard layout shared by all rakshak.dev projects. It no longer claims a Community Plugins
  listing (the plugin isn't in the directory yet) or points at a clone address under another account.
- The manifest names the author (Rakshak D S, rakshak.dev) and has a plainer description.
- Added `versions.json`, which Obsidian uses to match plugin versions to app versions.

## 1.0.0 (2026-03-04)

- First release: a calendar view in the sidebar that writes daily entries into one master file, with streak dots,
  templates, a custom date format, and an optional one-file-per-day mode.
