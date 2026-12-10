import { OpenBugReportCommandHandler } from '@mnaoumov/obsidian-lib/command-handlers/open-bug-report-command-handler';
import { OpenDemoVaultCommandHandler } from '@mnaoumov/obsidian-lib/command-handlers/open-demo-vault-command-handler';
import { PluginSettingsTabComponent } from '@mnaoumov/obsidian-lib/components/plugin-settings-tab-component';
import { PluginDataHandler } from '@mnaoumov/obsidian-lib/data-handler';
import { PluginBase } from '@mnaoumov/obsidian-lib/plugin/plugin';
import { PluginEventSourceImpl } from '@mnaoumov/obsidian-lib/plugin/plugin-event-source';

import type { PluginSettings } from './plugin-settings.ts';

import { BacklinkNoteOpener } from './backlink-note-opener.ts';
import { OpenBacklinkNoteCommandHandler } from './open-backlink-note-command-handler.ts';
import { PluginSettingsComponent } from './plugin-settings-component.ts';
import { PluginSettingsTab } from './plugin-settings-tab.ts';

export class Plugin extends PluginBase {
  protected override async onloadImpl(): Promise<void> {
    const pluginSettingsComponent = this.addChild(
      new PluginSettingsComponent({
        dataHandler: new PluginDataHandler(this),
        pluginEventSource: new PluginEventSourceImpl(this)
      })
    );
    this.pluginSettingsComponent = pluginSettingsComponent;

    const opener = new BacklinkNoteOpener({
      app: this.app,
      getSettings: (): PluginSettings => pluginSettingsComponent.settings,
      pluginNoticeComponent: this.pluginNoticeComponent
    });

    await this.commandHandlerComponent.registerCommandHandlers(() => [
      new OpenBacklinkNoteCommandHandler({
        app: this.app,
        opener
      }),
      // `OpenBugReportCommandHandler` opens the bug form in `.github/ISSUE_TEMPLATE/` with the plugin version, the
      // Obsidian version and the operating system already filled in, which is why it is registered only with the forms.
      new OpenBugReportCommandHandler({
        app: this.app,
        gitHubRepo: 'mnaoumov/obsidian-open-backlink-note',
        pluginId: this.manifest.id
      }),
      new OpenDemoVaultCommandHandler({
        app: this.app,
        pluginId: this.manifest.id,
        pluginNoticeComponent: this.pluginNoticeComponent,
        pluginVersion: this.manifest.version
      })
    ]);

    // Added after the commands are registered: Obsidian builds the rows as the tab is added, so a command registered
    // later would get no row among the command switches.
    this.addChild(
      new PluginSettingsTabComponent({
        commandHandlerComponent: this.commandHandlerComponent,
        // The plugin adds one menu entry, so grouping it would only put it a level deeper.
        defaultShouldAddCommandsToSubmenu: false,
        gitHubRepo: 'mnaoumov/obsidian-open-backlink-note',
        plugin: this,
        pluginSettingsTab: new PluginSettingsTab({
          plugin: this,
          pluginSettingsComponent
        })
      })
    );
  }
}
