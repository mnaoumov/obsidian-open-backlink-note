import type { App } from 'obsidian';

import { configureCommunityPlugin } from '@mnaoumov/obsidian-lib/community-plugins';
import { Notice } from 'obsidian';

// Shared code for every `codescript-toolkit-button` in this vault, so each note's button stays a one-liner instead of a
// Block copy-pasted across notes.
//
// The plugin id has to match `manifest.json` exactly: commands are keyed by it, and so is `data.json`.
const PLUGIN_ID = 'open-backlink-note';

const MATERIALS_FOLDER = 'Materials/01 Open backlink note';

/**
 * Opens one of the walkthrough's target notes, then runs `Open backlink note` on it.
 *
 * Manual equivalent: open the note, then run `Open Backlink Note: Open backlink note` in the Command Palette.
 */
export async function openBacklinkNoteOf(app: App, noteName: string): Promise<void> {
  const target = app.vault.getFileByPath(`${MATERIALS_FOLDER}/${noteName}.md`);
  if (!target) {
    new Notice(`The demo note ${noteName} is missing.`);
    return;
  }

  await app.workspace.getLeaf(false).openFile(target);
  app.commands.executeCommandById(`${PLUGIN_ID}:open-backlink-note`);
}

/**
 * Sets the plugin's `shouldOpenInNewTab` setting.
 *
 * `configureCommunityPlugin` routes through the plugin's own settings component while it is loaded, so the
 * change applies live -- no window reload, and no writing `data.json` behind a running plugin's back, which
 * it would overwrite from memory as it unloads.
 *
 * Manual equivalent: flip **Open in a new tab** in **Settings -> Community plugins** -> `Open Backlink Note`.
 */
export async function setShouldOpenInNewTab(app: App, shouldOpenInNewTab: boolean): Promise<void> {
  await configureCommunityPlugin({ app, pluginId: PLUGIN_ID, settings: { shouldOpenInNewTab } });
  new Notice(`shouldOpenInNewTab is now ${String(shouldOpenInNewTab)}. It is live -- no reload needed.`);
}
