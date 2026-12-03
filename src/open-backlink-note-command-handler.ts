import type { CommandHandlerRegistrationContext } from '@mnaoumov/obsidian-lib/command-handlers/command-handler';
import type { FileCommandHandlerShouldAddToFileMenuParams } from '@mnaoumov/obsidian-lib/command-handlers/file-command-handler';
import type {
  App,
  Menu,
  TFile
} from 'obsidian';

import { FileCommandHandler } from '@mnaoumov/obsidian-lib/command-handlers/file-command-handler';
import { convertAsyncToSync } from '@mnaoumov/typescript-lib/async';

import type { BacklinkNoteOpener } from './backlink-note-opener.ts';

import { getBacklinkNotes } from './backlink-notes.ts';

interface OpenBacklinkNoteCommandHandlerConstructorParams {
  readonly app: App;
  readonly opener: BacklinkNoteOpener;
}

/**
 * The Open backlink note command, in the command palette for the active file, and in the file and editor menus of a
 * file that some note links to.
 */
export class OpenBacklinkNoteCommandHandler extends FileCommandHandler {
  private readonly app: App;
  private readonly opener: BacklinkNoteOpener;

  public constructor(params: OpenBacklinkNoteCommandHandlerConstructorParams) {
    super({
      icon: 'links-coming-in',
      id: 'open-backlink-note',
      name: 'Open backlink note'
    });
    this.app = params.app;
    this.opener = params.opener;
  }

  /**
   * Adds the editor-menu entry beside the file-menu one the base class registers. The base class applies the user's
   * command switches to the file menu only, so the editor-menu entry applies them itself.
   *
   * @param context - The registration context.
   */
  public override async onRegistered(context: CommandHandlerRegistrationContext): Promise<void> {
    await super.onRegistered(context);
    context.menuEventRegistrar.registerEditorMenuEventHandler((menu, _editor, info) => {
      if (info.file) {
        this.addEditorMenuItem(menu, info.file);
      }
    });
  }

  protected override executeFile(file: TFile): Promise<void> {
    return this.opener.open(file);
  }

  // A menu entry that could only say "nothing links here" is clutter, so the menus offer it only when something does.
  // eslint-disable-next-line typescript-dev-toolkit/params-options-name-match -- Override keeps the base class param type.
  protected override shouldAddToFileMenu(params: FileCommandHandlerShouldAddToFileMenuParams): boolean {
    return this.hasBacklinks(params.file);
  }

  private addEditorMenuItem(menu: Menu, file: TFile): void {
    if (!this.isShownInMenus() || !this.hasBacklinks(file)) {
      return;
    }

    if (this.shouldAddCommandToSubmenu()) {
      menu.setSectionSubmenu(this.pluginName, {
        icon: '',
        title: this.pluginName
      });
    }

    menu.addItem((item) => {
      item
        .setTitle(this.name)
        .setIcon(this.icon)
        .setSection(this.pluginName)
        .onClick(convertAsyncToSync(async () => this.executeFile(file)));
    });
  }

  private hasBacklinks(file: TFile): boolean {
    return getBacklinkNotes(this.app, file).length > 0;
  }
}
