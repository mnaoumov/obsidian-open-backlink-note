import { evalInObsidian } from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it
} from 'vitest';

const COMMAND_ID = 'open-backlink-note:open-backlink-note';

const NOTES: Record<string, string> = {
  'Linker A.md': 'See [[Shared target]].\n',
  'Linker B.md': '---\nrelated: "[[Shared target]]"\n---\n',
  'Only linker.md': 'See ![[Single target]].\n',
  'Shared target.md': 'Two notes link here.\n',
  'Single target.md': 'One note links here.\n',
  'Unlinked target.md': 'No note links here.\n'
};

beforeEach(async () => {
  await evalInObsidian({
    callback: async ({ app, lib: { waitUntil }, notes }) => {
      for (const [path, content] of Object.entries(notes)) {
        await app.vault.create(path, content);
      }
      await waitUntil({
        message: 'the links to be resolved',
        predicate: () =>
          app.metadataCache.resolvedLinks['Linker A.md']?.['Shared target.md'] === 1
          && app.metadataCache.resolvedLinks['Linker B.md']?.['Shared target.md'] === 1
          && app.metadataCache.resolvedLinks['Only linker.md']?.['Single target.md'] === 1
      });
    },
    input: { notes: NOTES },
    vaultPath: vaultPath()
  });
});

afterEach(async () => {
  await evalInObsidian({
    callback: async ({ app, paths }) => {
      for (const path of paths) {
        const file = app.vault.getFileByPath(path);
        if (file) {
          await app.vault.delete(file);
        }
      }
    },
    input: { paths: Object.keys(NOTES) },
    vaultPath: vaultPath()
  });
});

describe('Open backlink note', () => {
  it('opens the only linking note straight away', async () => {
    const activePath = await evalInObsidian({
      callback: async ({ app, commandId, lib: { waitUntil } }) => {
        await app.workspace.openLinkText('Single target.md', '');
        app.commands.executeCommandById(commandId);
        await waitUntil({ message: 'the linking note to open', predicate: () => app.workspace.getActiveFile()?.path === 'Only linker.md' });
        return app.workspace.getActiveFile()?.path ?? null;
      },
      input: { commandId: COMMAND_ID },
      vaultPath: vaultPath()
    });

    expect(activePath).toBe('Only linker.md');
  });

  it('lists several linking notes, and opens the chosen one', async () => {
    const result = await evalInObsidian({
      callback: async ({ app, commandId, lib: { clickElement, waitUntil } }) => {
        await app.workspace.openLinkText('Shared target.md', '');
        app.commands.executeCommandById(commandId);
        function getSuggestions(): HTMLElement[] {
          return [...activeDocument.querySelectorAll<HTMLElement>(':scope .prompt .suggestion-item')];
        }
        await waitUntil({ message: 'the picker to open', predicate: () => getSuggestions().length > 0 });
        const suggestions = getSuggestions().map((element) => element.textContent);
        const linkerB = getSuggestions().find((element) => element.textContent === 'Linker B.md');
        if (!linkerB) {
          throw new Error(`No Linker B.md in ${suggestions.join(', ')}`);
        }
        await clickElement({ element: linkerB });
        await waitUntil({ message: 'the chosen note to open', predicate: () => app.workspace.getActiveFile()?.path === 'Linker B.md' });
        return { isPickerOpen: getSuggestions().length > 0, suggestions };
      },
      input: { commandId: COMMAND_ID },
      vaultPath: vaultPath()
    });

    expect(result).toStrictEqual({ isPickerOpen: false, suggestions: ['Linker A.md', 'Linker B.md'] });
  });

  it('says so and opens nothing when no note links to the file', async () => {
    const result = await evalInObsidian({
      callback: async ({ app, commandId, lib: { waitUntil } }) => {
        await app.workspace.openLinkText('Unlinked target.md', '');
        app.commands.executeCommandById(commandId);
        function hasNotice(): boolean {
          return [...activeDocument.querySelectorAll(':scope .notice')].some((element) => element.textContent.includes('No note links to Unlinked target.md.'));
        }
        await waitUntil({ message: 'the notice', predicate: hasNotice });
        return { activePath: app.workspace.getActiveFile()?.path ?? null, isPickerOpen: activeDocument.querySelector('.prompt') !== null };
      },
      input: { commandId: COMMAND_ID },
      vaultPath: vaultPath()
    });

    expect(result).toStrictEqual({ activePath: 'Unlinked target.md', isPickerOpen: false });
  });

  it('is in the file menu of a file that some note links to', async () => {
    await openFileMenu('Single target.md');

    const activePath = await evalInObsidian({
      callback: async ({ app, lib: { clickElement, waitUntil } }) => {
        const menuItem = [...activeDocument.querySelectorAll<HTMLElement>(':scope .menu .menu-item')].find((element) => element.textContent.includes('Open backlink note'));
        if (!menuItem) {
          throw new Error('The file menu has no Open backlink note entry');
        }
        await clickElement({ element: menuItem });
        await waitUntil({ message: 'the linking note to open', predicate: () => app.workspace.getActiveFile()?.path === 'Only linker.md' });
        return app.workspace.getActiveFile()?.path ?? null;
      },
      vaultPath: vaultPath()
    });

    expect(activePath).toBe('Only linker.md');
  });

  it('is not in the file menu of a file that no note links to', async () => {
    await openFileMenu('Unlinked target.md');

    const titles = await getMenuTitlesAndClose();

    expect(titles.length).toBeGreaterThan(0);
    expect(titles).not.toContain('Open backlink note');
  });

  it('leaves the file menu when its switch in the settings tab is turned off', async () => {
    const section = await evalInObsidian({
      callback: async ({ app, lib: { clickElement, waitUntil } }) => {
        function getSwitch(): HTMLElement | null {
          const row = [...activeDocument.querySelectorAll<HTMLElement>(':scope .modal .setting-item')]
            .find((element) => element.querySelector('.setting-item-name')?.textContent.endsWith('Open backlink note'));
          return row?.querySelector<HTMLElement>('.checkbox-container') ?? null;
        }
        app.setting.open();
        app.setting.openTabById('open-backlink-note');
        await waitUntil({ message: 'the switch of the command', predicate: () => getSwitch() !== null });
        const hasHeading = [...activeDocument.querySelectorAll(':scope .modal .setting-item-name')].some((element) => element.textContent === 'Commands and menus');
        const toggle = getSwitch();
        if (!toggle) {
          throw new Error('No switch');
        }
        const wasOn = toggle.hasClass('is-enabled');
        toggle.scrollIntoView({ block: 'center' });
        await clickElement({ element: toggle });
        await waitUntil({ message: 'the switch to turn off', predicate: () => getSwitch()?.hasClass('is-enabled') === false });
        app.setting.close();
        await waitUntil({ message: 'the settings to close', predicate: () => activeDocument.querySelector('.modal') === null });
        return { hasHeading, wasOn };
      },
      vaultPath: vaultPath()
    });
    expect(section).toStrictEqual({ hasHeading: true, wasOn: true });

    await openFileMenu('Single target.md');
    expect(await getMenuTitlesAndClose()).not.toContain('Open backlink note');
  });
});

async function getMenuTitlesAndClose(): Promise<string[]> {
  return await evalInObsidian({
    callback: async ({ lib: { pressKey, waitUntil } }) => {
      const menuTitles = [...activeDocument.querySelectorAll(':scope .menu .menu-item')].map((element) => element.textContent);
      await pressKey({ key: 'Escape' });
      await waitUntil({ message: 'the file menu to close', predicate: () => activeDocument.querySelector('.menu') === null });
      return menuTitles;
    },
    vaultPath: vaultPath()
  });
}

async function openFileMenu(path: string): Promise<void> {
  await evalInObsidian({
    callback: async ({ app, lib: { clickElement, waitUntil }, rowPath }) => {
      app.workspace.leftSplit.expand();
      const [explorerLeaf] = app.workspace.getLeavesOfType('file-explorer');
      if (!explorerLeaf) {
        throw new Error('No file explorer');
      }
      await app.workspace.revealLeaf(explorerLeaf);

      function getRow(): HTMLElement | null {
        return activeDocument.querySelector<HTMLElement>(`:scope .nav-file-title[data-path="${CSS.escape(rowPath)}"]`);
      }
      // The explorer can render its rows again between the lookup and the click, so a row that left the document is looked up again.
      async function rightClickRow(attemptsLeft: number): Promise<void> {
        await waitUntil({ message: `the row of ${rowPath}`, predicate: () => getRow() !== null });
        const row = getRow();
        if (!row) {
          throw new Error(`No row for ${rowPath}`);
        }
        try {
          await clickElement({ button: 'right', element: row });
        } catch (error) {
          if (row.isConnected || attemptsLeft <= 1) {
            throw error;
          }
          await rightClickRow(attemptsLeft - 1);
        }
      }
      const MAX_ATTEMPTS = 3;
      await rightClickRow(MAX_ATTEMPTS);
      await waitUntil({ message: 'the file menu to open', predicate: () => activeDocument.querySelector(':scope .menu .menu-item') !== null });
    },
    input: { rowPath: path },
    vaultPath: vaultPath()
  });
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
