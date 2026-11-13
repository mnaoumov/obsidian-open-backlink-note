import type { PluginNoticeComponent } from '@mnaoumov/obsidian-lib/components/plugin-notice-component';
import type {
  App,
  TFile
} from 'obsidian';

import { selectItem } from '@mnaoumov/obsidian-lib/modals/select-item';

import type { PluginSettings } from './plugin-settings.ts';

import { getBacklinkNotes } from './backlink-notes.ts';

interface BacklinkNoteOpenerConstructorParams {
  readonly app: App;
  readonly getSettings: () => PluginSettings;
  readonly pluginNoticeComponent: PluginNoticeComponent;
}

/**
 * Opens the note that links to a file: straight away when there is one, through a picker when there are several.
 */
export class BacklinkNoteOpener {
  private readonly app: App;
  private readonly getSettings: () => PluginSettings;
  private readonly pluginNoticeComponent: PluginNoticeComponent;

  public constructor(params: BacklinkNoteOpenerConstructorParams) {
    this.app = params.app;
    this.getSettings = params.getSettings;
    this.pluginNoticeComponent = params.pluginNoticeComponent;
  }

  /**
   * Opens the note linking to the file, asking which one when several do, or shows a notice when none does.
   *
   * @param file - The file whose backlink note to open.
   */
  public async open(file: TFile): Promise<void> {
    const notes = getBacklinkNotes(this.app, file);
    const [firstNote] = notes;

    if (!firstNote) {
      this.pluginNoticeComponent.showNotice(`No note links to ${file.path}.`);
      return;
    }

    const note = notes.length === 1
      ? firstNote
      : await selectItem({
        app: this.app,
        items: notes,
        itemTextFunction: (item) => item.path,
        placeholder: `Pick one of the ${String(notes.length)} notes linking to ${file.name}`
      });

    if (!note) {
      return;
    }

    await this.app.workspace.getLeaf(this.getSettings().shouldOpenInNewTab ? 'tab' : false).openFile(note);
  }
}
