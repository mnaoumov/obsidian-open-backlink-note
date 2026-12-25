# Open Backlink Note

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-open-backlink-note)](https://github.com/mnaoumov/obsidian-open-backlink-note/releases) [![Obsidian downloads](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json&query=%24%5B%27open-backlink-note%27%5D.downloads&label=Obsidian%20downloads)](https://community.obsidian.md/plugins/open-backlink-note) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-open-backlink-note?label=Obsidian)](https://github.com/mnaoumov/obsidian-open-backlink-note/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-open-backlink-note/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-open-backlink-note/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-open-backlink-note)

Opens the note that links to the current file, or lets you pick one when several do.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-open-backlink-note/blob/HEAD/images/films/open-backlink-note.mp4"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/mnaoumov/obsidian-open-backlink-note/HEAD/images/films/open-backlink-note.png"><img src="images/films/open-backlink-note.gif" alt="With an image open, Open backlink note lists the three notes that link to it, and the one picked opens" width="600"></picture></a>

<!-- markdownlint-enable MD033 -->

- From an image, a PDF or any other file, one command opens the note that links to it.
- Several linking notes: a picker lists them by path, and the one you choose opens.
- Counts a link wherever Obsidian resolves it: in the body, in an embed or in a property.
- In the file menu and the editor menu too, shown only for a file that some note links to.

## Quick start

1. Install the plugin from [the official Community Plugins repository](https://community.obsidian.md/plugins/open-backlink-note) and enable it.
2. Open an attachment that a note embeds, and run `Open Backlink Note: Open backlink note` from the Command Palette: that note opens.

The documentation is an interactive demo vault, with buttons that show each case for real. You can open it by:

1. [Browsing it online](https://mnaoumov.dev/obsidian-open-backlink-note/), with nothing installed.
2. Running the `Open Backlink Note: Open demo vault` command, on desktop.
3. Downloading `open-backlink-note-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-open-backlink-note/releases).

## Feature tour

### Open backlink note

An attachment usually belongs to one note, and from the attachment you want to get back to it. When one note links to the file it opens straight away, when several do a picker lists them, and when none does a notice says so.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-open-backlink-note/blob/HEAD/images/screenshots/screenshot-desktop-1.png"><img src="images/screenshots/screenshot-desktop-1.png" alt="Several notes link to the file: pick the one to open" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Open backlink note](https://mnaoumov.dev/obsidian-open-backlink-note/guides/open-backlink-note/)

### Menus

The same entry is in the file menu (the file explorer and a tab's `...` menu) and in the editor menu. A menu shows it only for a file that some note links to, and the settings can take it out of the menus or move it into a submenu.

<!-- markdownlint-disable MD033 -->

<a href="https://github.com/mnaoumov/obsidian-open-backlink-note/blob/HEAD/images/screenshots/screenshot-desktop-2.png"><img src="images/screenshots/screenshot-desktop-2.png" alt="Open the linking note from the file menu" width="600"></a>

<!-- markdownlint-enable MD033 -->

More: [Open backlink note](https://mnaoumov.dev/obsidian-open-backlink-note/guides/open-backlink-note/)

### Settings

The backlink note replaces the file in the current tab by default. Switch on **Open in a new tab** to keep the file open where it was.

More: [Settings](https://mnaoumov.dev/obsidian-open-backlink-note/guides/settings/)

## Documentation

- [Documentation](https://mnaoumov.dev/obsidian-open-backlink-note/): the demo vault as a website.
- [Settings](https://mnaoumov.dev/obsidian-open-backlink-note/guides/settings/): every setting, by the key it is stored under.
- [Debugging](https://mnaoumov.dev/obsidian-lib/guides/debugging/): debug messages for this plugin (id: `open-backlink-note`) are hidden by default.
- [Changelog](https://github.com/mnaoumov/obsidian-open-backlink-note/blob/HEAD/CHANGELOG.md)
- [Contributing](https://github.com/mnaoumov/obsidian-open-backlink-note/blob/HEAD/CONTRIBUTING.md)
- [Beta versions](https://github.com/mnaoumov/obsidian-open-backlink-note/releases): install the latest beta with [BRAT](https://community.obsidian.md/plugins/obsidian42-brat), by clicking [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-open-backlink-note).

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

| Plugin | Features | How `Open Backlink Note` differs |
| --- | --- | --- |
| [`Base Backlinks Viewer`](https://community.obsidian.md/plugins/base-backlinks-viewer) | Right-click a link to open a temporary base of every file that links to it | Narrower than it; opens the linking note itself from the file, the command palette or the editor, with no base in between |
| [`Move to Linking File`](https://community.obsidian.md/plugins/move-to-linking-file) | Moves the active or selected files to the folder of their backlinking file, when exactly one exists | Same starting point; navigates to the linking note instead of moving the file, and handles several backlinks with a picker |
| [`Previous River`](https://community.obsidian.md/plugins/previous-river) | Moves between notes along a `previous` property and backlinks | Narrower than it; needs no property, and works for attachments as well as notes |

Last searched for similar plugins on 2026-11-13.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-open-backlink-note/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Open Backlink Note: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in. `Open Backlink Note: Request a feature` opens the feature request form with the plugin version filled in, and `Open Backlink Note: Start a discussion` opens a new question in the repository's Discussions.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-open-backlink-note/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
