# Open Backlink Note

[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-ffdd00?logo=buy-me-a-coffee&logoColor=black)](https://www.buymeacoffee.com/mnaoumov) [![GitHub release](https://img.shields.io/github/v/release/mnaoumov/obsidian-open-backlink-note)](https://github.com/mnaoumov/obsidian-open-backlink-note/releases) [![GitHub downloads](https://img.shields.io/github/downloads/mnaoumov/obsidian-open-backlink-note/total)](https://github.com/mnaoumov/obsidian-open-backlink-note/releases) [![Minimum Obsidian version](https://img.shields.io/github/manifest-json/minAppVersion/mnaoumov/obsidian-open-backlink-note?label=Obsidian)](https://github.com/mnaoumov/obsidian-open-backlink-note/blob/main/manifest.json) [![CI](https://img.shields.io/github/actions/workflow/status/mnaoumov/obsidian-open-backlink-note/ci.yml?branch=main&label=CI)](https://github.com/mnaoumov/obsidian-open-backlink-note/actions/workflows/ci.yml) [![Coverage: 100%](https://img.shields.io/badge/coverage-100%25-brightgreen)](https://github.com/mnaoumov/obsidian-open-backlink-note)

Opens the note that links to the current file, or lets you pick one when several do.

An attachment usually belongs to one note: the note that embeds the image, the PDF or the recording. When you have the attachment open, run `Open Backlink Note: Open backlink note` and that note opens. When several notes link to the file, a picker lists them by path and the one you choose opens; when none does, a notice says so. The same entry is in the file menu (the file explorer and a tab's `...` menu) and in the editor menu, shown only for a file that some note links to. It works for any file, a note included, and counts a link wherever Obsidian resolves it: in the body, in an embed or in a property.

## Demo vault

**The documentation is a demo vault.** Every feature has a note that explains what it does and why you would want it, with a button you can press to watch it happen.

**[Start reading here](<./demo-vault/00 Start.md>)** — it is plain markdown, so it works on `GitHub` with nothing installed.

A copy of the vault ships with every release. You can access it via any of the following:

1. Running the `Open Backlink Note: Open demo vault` command, on desktop. The command is not available on mobile, so use the next option there.
2. Downloading `open-backlink-note-demo-vault.zip` from the [Releases](https://github.com/mnaoumov/obsidian-open-backlink-note/releases). It unzips into a single `open-backlink-note-demo-vault-<version>` folder.
3. Browsing its source in [`demo-vault/`](./demo-vault/README.md) in this repository.

## See also

[My other Obsidian resources](https://mnaoumov.dev/obsidian/)

<!-- Before publishing, search the community plugin directory (https://community.obsidian.md/plugins) and GitHub for similar plugins. Replace the null form below with a table when candidates exist. Sort rows alphabetically by plugin display name; link listed plugins to the store and unlisted ones to their repository. Add (my plugin) or (maintained by me) after the link where applicable. -->
<!-- Use these columns: Plugin | Features | How `Open Backlink Note` differs. Keep cells short, with semicolon-separated fragments. Start each difference with the relationship to the other plugin, then what this one adds or omits. Use Supersedes for a retired or fully covered plugin, Extends for an active plugin it builds on, or a concrete relation such as Same goal as or Narrower than. -->
<!-- Close a populated table with "Last searched for similar plugins on YYYY-MM-DD." When the search finds nothing, keep the sentence below and replace its date. The resources link stays first in either case. -->

| Plugin | Features | How `Open Backlink Note` differs |
| --- | --- | --- |
| [Base Backlinks Viewer](https://community.obsidian.md/plugins/base-backlinks-viewer) | Right-click a link to open a temporary base of every file that links to it | Narrower than it; opens the linking note itself from the file, the command palette or the editor, with no base in between |
| [Move to Linking File](https://community.obsidian.md/plugins/move-to-linking-file) | Moves the active or selected files to the folder of their backlinking file, when exactly one exists | Same starting point; navigates to the linking note instead of moving the file, and handles several backlinks with a picker |
| [Previous River](https://community.obsidian.md/plugins/previous-river) | Moves between notes along a `previous` property and backlinks | Narrower than it; needs no property, and works for attachments as well as notes |

Last searched for similar plugins on 2026-11-13.

## Installation

The plugin is not available in [the official Community Plugins repository](https://community.obsidian.md) yet.

### Beta versions

To install the latest beta release of this plugin (regardless if it is available in [the official Community Plugins repository](https://community.obsidian.md) or not), follow these steps:

1. Ensure you have the [BRAT plugin](https://community.obsidian.md/plugins/obsidian42-brat) installed and enabled.
2. Click [Install via BRAT](https://intradeus.github.io/http-protocol-redirector?r=obsidian://brat?plugin=https://github.com/mnaoumov/obsidian-open-backlink-note).
3. An Obsidian pop-up window should appear. In the window, click the `Add plugin` button once and wait a few seconds for the plugin to install.

## Debugging

By default, debug messages for this plugin (id: `open-backlink-note`) are hidden.

If you need to enable them, refer to the [documentation](https://mnaoumov.dev/obsidian-lib/guides/debugging/).

## Contributing

Contributions are welcome — see [CONTRIBUTING](./CONTRIBUTING.md) to get set up.

## Support

<!-- markdownlint-disable MD033 -->

<a href="https://www.buymeacoffee.com/mnaoumov" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" height="60" width="217"></a>

<!-- markdownlint-enable MD033 -->

### Filing an issue (for AI agents and humans)

Open issues through the [issue forms](https://github.com/mnaoumov/obsidian-open-backlink-note/issues/new/choose), not as blank issues.

To report a bug from inside Obsidian, run the `Open Backlink Note: Report a bug` command. It opens the bug form with the plugin version, the Obsidian version and your operating system already filled in.

Filing from the CLI or the API (`gh issue create --body`, or an AI agent filing for you) skips the form, and `gh issue create --template` cannot load an issue form. In that case, open the matching form in [`.github/ISSUE_TEMPLATE/`](https://github.com/mnaoumov/obsidian-open-backlink-note/tree/HEAD/.github/ISSUE_TEMPLATE), copy every field as a `### <label>` heading in the form's order, and fill in each one. Always state the plugin version, the Obsidian version and your operating system.

## License

© [Michael Naumov](https://github.com/mnaoumov/)
