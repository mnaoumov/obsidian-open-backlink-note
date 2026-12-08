/**
 * @file
 *
 * Records the README's hero film: an image open in its own tab, `Open Backlink Note: Open backlink note`
 * run from the command palette, the picker listing the three notes that link to the image, and the chosen
 * note opening.
 *
 * It writes PNG frames and a manifest into `demo-films/open-backlink-note/` through `startFilm()`, and
 * `npm run capture:films` then encodes them into `images/films/` with `encode-demo-films`. The frames are
 * ignored by git; the GIF, the MP4 and the poster are committed.
 *
 * **The film ends on the frame it began with**, so the GIF does not jump when it repeats: the last step
 * opens the image again in a fresh tab and closes every other one, because a reused tab would keep a lit
 * back arrow. `encode-demo-films --loop=fail` refuses the film otherwise.
 *
 * Excluded from `npm run test:integration` by its file name, and routed by file to the
 * `capture-films:desktop` project in `scripts/vitest-config.ts`.
 */

import type { WorkspaceLeaf } from 'obsidian';

import { startFilm } from '@mnaoumov/obsidian-dev-toolkit/demo-films/film-recorder';
import { join } from 'node:path';
import process from 'node:process';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  pollInObsidian,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

/**
 * The README film shape: 1200x720 CSS pixels, shown at width 600.
 */
const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 720;

const FILMS_DIRECTORY = join(process.cwd(), 'demo-films');
const FILM_NAME = 'open-backlink-note';

const COMMAND_ID = 'open-backlink-note:open-backlink-note';
const IMAGE_PATH = 'Floor plan.png';
const CHOSEN_NOTE_PATH = 'Projects/Moving in.md';

/**
 * The notes that link to the image. None opens with a `# Title` heading: the inline title already shows the
 * note's name, and the film would show it twice.
 */
const NOTES: Record<string, string> = {
  [CHOSEN_NOTE_PATH]: '- Book the van for Saturday\n- Check the sofa against [[Floor plan.png]]\n- Label the boxes by room\n',
  'Projects/Kitchen renovation.md': 'The new layout:\n\n![[Floor plan.png]]\n',
  'Quotes/Electrician.md': 'Sockets as marked in [[Floor plan.png]].\n'
};

const PROMPT_SELECTOR = '.prompt';
const SUGGESTION_SELECTOR = '.prompt .suggestion-item';

/**
 * A render settle: a poll can say the state behind a frame has arrived, never that its pixels have.
 */
const SETTLE_DELAY_IN_MILLISECONDS = 900;

const WAIT_TIMEOUT_IN_MILLISECONDS = 60_000;

beforeAll(async () => {
  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });

  await evalInObsidian({
    async callback({ app, imagePath, lib: { waitUntil }, notes }): Promise<void> {
      await app.vault.createBinary(imagePath, drawFloorPlan());
      for (const [path, content] of Object.entries(notes)) {
        const folder = path.slice(0, path.lastIndexOf('/'));
        if (!app.vault.getFolderByPath(folder)) {
          await app.vault.createFolder(folder);
        }
        await app.vault.create(path, content);
      }
      await waitUntil({
        message: 'the links to be resolved',
        predicate: () => Object.keys(notes).every((path) => app.metadataCache.resolvedLinks[path]?.[imagePath] === 1)
      });

      // The Files pane shows where the linking notes live; the right sidebar gives its room to the tab.
      app.workspace.rightSplit.collapse();
      app.workspace.leftSplit.expand();
      const fileExplorerLeaf = app.workspace.getLeavesOfType('file-explorer')[0];
      if (fileExplorerLeaf) {
        await app.workspace.revealLeaf(fileExplorerLeaf);
      }

      function drawFloorPlan(): ArrayBuffer {
        const canvas = createEl('canvas');
        canvas.width = 720;
        canvas.height = 480;
        const context = canvas.getContext('2d');
        if (!context) {
          throw new Error('No 2D context');
        }
        context.fillStyle = '#f4f1e8';
        context.fillRect(0, 0, 720, 480);
        context.strokeStyle = '#2f4858';
        context.lineWidth = 8;
        context.strokeRect(40, 40, 640, 400);
        context.strokeRect(40, 40, 380, 230);
        context.strokeRect(420, 40, 260, 230);
        context.strokeRect(40, 270, 240, 170);
        context.fillStyle = '#2f4858';
        context.font = '28px sans-serif';
        context.textAlign = 'center';
        context.fillText('Living room', 230, 165);
        context.fillText('Kitchen', 550, 165);
        context.fillText('Bathroom', 160, 365);
        context.fillText('Bedroom', 480, 365);
        const base64 = canvas.toDataURL('image/png').split(',', 2)[1] ?? '';
        return Uint8Array.from(activeWindow.atob(base64), (character) => character.codePointAt(0) ?? 0).buffer;
      }
    },
    input: { imagePath: IMAGE_PATH, notes: NOTES },
    vaultPath: vaultPath()
  });
});

describe('desktop demo film', () => {
  it('open-backlink-note - open the note that links to an image', async () => {
    await openImageInFreshTab();

    const film = await startFilm({ filmsFolder: FILMS_DIRECTORY, name: FILM_NAME, theme: 'dark' });

    await film.shot(await shoot(), { caption: 'An image is open: which notes use it?', hold: 1.5 });

    await openPicker();
    await film.shot(await shoot(), { caption: 'Run Open backlink note: every note that links to it', hold: 2 });

    await selectChosenNote();
    await film.shot(await shoot(), { caption: 'Pick one', hold: 1 });

    await confirmChoice();
    await film.shot(await shoot(), { caption: 'The note that uses the image opens', hold: 2 });

    await openImageInFreshTab();
    await film.shot(await shoot(), { caption: 'An image is open: which notes use it?', hold: 0.5 });

    const manifest = await film.finish();
    expect(manifest.frames).toHaveLength(5);
  });
});

/**
 * Presses Enter in the picker and waits until the chosen note is the active file.
 */
async function confirmChoice(): Promise<void> {
  await pollInObsidian({
    input: { notePath: CHOSEN_NOTE_PATH, promptSelector: PROMPT_SELECTOR },
    poll({ app, notePath, promptSelector }): boolean {
      return document.querySelector(promptSelector) === null && app.workspace.getActiveFile()?.path === notePath;
    },
    async start({ lib: { pressKey } }): Promise<void> {
      await pressKey({ key: 'Enter' });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the chosen note never opened',
    until: (isOpen: boolean): boolean => isOpen,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Opens the image in a new tab and closes every other root tab, so the frame shows one tab with no
 * navigation history.
 */
async function openImageInFreshTab(): Promise<void> {
  await pollInObsidian({
    input: { imagePath: IMAGE_PATH, promptSelector: PROMPT_SELECTOR },
    poll({ app, imagePath, promptSelector }): boolean {
      let rootLeafCount = 0;
      app.workspace.iterateRootLeaves(() => {
        rootLeafCount++;
      });
      return document.querySelector(promptSelector) === null
        && rootLeafCount === 1
        && app.workspace.getActiveFile()?.path === imagePath;
    },
    async start({ app, imagePath, lib: { pressKey }, promptSelector }): Promise<void> {
      if (document.querySelector(promptSelector)) {
        await pressKey({ key: 'Escape' });
      }
      const image = app.vault.getFileByPath(imagePath);
      if (!image) {
        throw new Error(`${imagePath} is not in the vault.`);
      }
      const oldLeaves: WorkspaceLeaf[] = [];
      app.workspace.iterateRootLeaves((leaf) => {
        oldLeaves.push(leaf);
      });
      let leaf = app.workspace.getLeaf('tab');
      // From an empty tab, `getLeaf('tab')` hands that same tab back instead of a new one. Fill it first, so
      // the second call makes a tab with no history, and the old tab is closed like the others.
      if (oldLeaves.includes(leaf)) {
        await leaf.openFile(image, { active: true });
        leaf = app.workspace.getLeaf('tab');
      }
      await leaf.openFile(image, { active: true });
      for (const oldLeaf of oldLeaves) {
        if (oldLeaf !== leaf) {
          oldLeaf.detach();
        }
      }
      app.workspace.setActiveLeaf(leaf, { focus: true });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the image never opened alone in a fresh tab',
    until: (isReady: boolean): boolean => isReady,
    vaultPath: vaultPath()
  });
  await settle();
}

/**
 * Runs the command the way the palette does, and waits for the picker to list every linking note.
 */
async function openPicker(): Promise<void> {
  const rows = await pollInObsidian({
    input: { commandId: COMMAND_ID, suggestionSelector: SUGGESTION_SELECTOR },
    poll({ suggestionSelector }): string[] {
      return [...document.querySelectorAll(suggestionSelector)].map((element) => element.textContent);
    },
    start({ app, commandId }): void {
      app.commands.executeCommandById(commandId);
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the picker never listed the linking notes',
    until: (texts: string[]): boolean => texts.length === Object.keys(NOTES).length,
    vaultPath: vaultPath()
  });
  await settle();
  expect(rows).toHaveLength(Object.keys(NOTES).length);
}

/**
 * Moves the picker's selection down to the chosen note, one trusted key at a time.
 */
async function selectChosenNote(): Promise<void> {
  await pollInObsidian({
    input: { suggestionSelector: SUGGESTION_SELECTOR },
    poll({ suggestionSelector }): string {
      return document.querySelector(`${suggestionSelector}.is-selected`)?.textContent ?? '';
    },
    async start({ lib: { pressKey } }): Promise<void> {
      await pressKey({ key: 'Down' });
    },
    timeoutInMilliseconds: WAIT_TIMEOUT_IN_MILLISECONDS,
    timeoutMessage: 'the picker never selected the chosen note',
    until: (text: string): boolean => text.includes('Moving in'),
    vaultPath: vaultPath()
  });
  await settle();
}

async function settle(): Promise<void> {
  await evalInObsidian({
    async callback({ settleDelayInMilliseconds }): Promise<void> {
      await sleep(settleDelayInMilliseconds);
    },
    input: { settleDelayInMilliseconds: SETTLE_DELAY_IN_MILLISECONDS },
    vaultPath: vaultPath()
  });
}

async function shoot(): Promise<Uint8Array> {
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });

  expect(readPngDimensions(bytes)).toStrictEqual({
    heightInPixels: HEIGHT_IN_PIXELS,
    widthInPixels: WIDTH_IN_PIXELS
  });

  return bytes;
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
