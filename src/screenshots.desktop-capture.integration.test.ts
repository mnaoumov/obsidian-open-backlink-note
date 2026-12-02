/**
 * @file
 *
 * Produces the desktop frames of the picker and of the file menu, driving a real Obsidian and writing
 * `images/screenshots/screenshot-desktop-N.png`. These frames are the README images and the community
 * directory listing shots.
 *
 * Excluded from `npm run test:integration` by its file name, see the `capture-screenshots:desktop` project in
 * `scripts/vitest-config.ts`. Capturing is an explicit operation (`npm run capture:screenshots`).
 */

import {
  mkdirSync,
  writeFileSync
} from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';
import { setTimeout as sleepInNode } from 'node:timers/promises';
import {
  applyObsidianTheme,
  captureObsidianScreenshot,
  evalInObsidian,
  labelScreenshot,
  readPngDimensions
} from 'obsidian-integration-testing';
import { getTemporaryVault } from 'obsidian-integration-testing/vitest-global-setup-plugin';
import {
  beforeAll,
  describe,
  expect,
  it
} from 'vitest';

const WIDTH_IN_PIXELS = 1200;
const HEIGHT_IN_PIXELS = 800;
const SETTLE_DELAY_IN_MILLISECONDS = 1500;
const IMAGES_DIRECTORY = join(process.cwd(), 'images', 'screenshots');

const NOTES: Record<string, string> = {
  'Projects/Kitchen renovation.md': '# Kitchen renovation\n\n![[Floor plan.png]]\n',
  'Projects/Moving in.md': '# Moving in\n\nCheck the sofa against [[Floor plan.png]].\n',
  'Quotes/Electrician.md': '# Electrician\n\nSockets as marked in [[Floor plan.png]].\n'
};

/**
 * The part of Electron's `BrowserWindow` the capture sizes the window with.
 */
interface ElectronBrowserWindow {
  readonly setContentSize: (width: number, height: number) => void;
}

/**
 * Electron's remote module, which reaches the main-process window from the renderer.
 */
interface ElectronRemote {
  readonly getCurrentWindow: () => ElectronBrowserWindow;
}

/**
 * The desktop renderer's window, which can load Electron's remote module.
 */
interface ElectronWindow extends Window {
  readonly require: (id: '@electron/remote') => ElectronRemote;
}

beforeAll(async () => {
  await applyObsidianTheme({ theme: 'dark', vaultPath: vaultPath() });
  await evalInObsidian({
    callback: async ({ app, heightInPixels, lib: { waitUntil }, notes, widthInPixels }): Promise<void> => {
      const RESIZE_SETTLE_DELAY_IN_MILLISECONDS = 500;
      const browserWindow = (activeWindow as ElectronWindow).require('@electron/remote').getCurrentWindow();
      browserWindow.setContentSize(widthInPixels, heightInPixels);
      await sleep(RESIZE_SETTLE_DELAY_IN_MILLISECONDS);
      // The window's viewport and its content size differ by a border, which the second call takes off.
      browserWindow.setContentSize(2 * widthInPixels - activeWindow.innerWidth, 2 * heightInPixels - activeWindow.innerHeight);

      await app.vault.createBinary('Floor plan.png', drawFloorPlan());
      for (const [path, content] of Object.entries(notes)) {
        const folder = path.slice(0, path.lastIndexOf('/'));
        if (!app.vault.getFolderByPath(folder)) {
          await app.vault.createFolder(folder);
        }
        await app.vault.create(path, content);
      }
      await waitUntil({
        message: 'the links to be resolved',
        predicate: () => Object.keys(notes).every((path) => app.metadataCache.resolvedLinks[path]?.['Floor plan.png'] === 1)
      });
      app.workspace.rightSplit.collapse();
      app.workspace.leftSplit.expand();
      const [explorerLeaf] = app.workspace.getLeavesOfType('file-explorer');
      if (explorerLeaf) {
        await app.workspace.revealLeaf(explorerLeaf);
      }
      await app.workspace.openLinkText('Floor plan.png', '');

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
    input: { heightInPixels: HEIGHT_IN_PIXELS, notes: NOTES, widthInPixels: WIDTH_IN_PIXELS },
    vaultPath: vaultPath()
  });
});

describe('desktop store screenshots', () => {
  it('1 - the picker over an image several notes link to', async () => {
    const count = await evalInObsidian({
      callback: async ({ app, lib: { waitUntil } }) => {
        app.commands.executeCommandById('open-backlink-note:open-backlink-note');
        function countSuggestions(): number {
          return activeDocument.querySelectorAll(':scope .prompt .suggestion-item').length;
        }
        await waitUntil({ message: 'the picker to open', predicate: () => countSuggestions() > 0 });
        return countSuggestions();
      },
      vaultPath: vaultPath()
    });
    expect(count).toBe(Object.keys(NOTES).length);
    await shoot(1, 'Several notes link to the file: pick the one to open');
  });

  it('2 - the file menu entry', async () => {
    const hasEntry = await evalInObsidian({
      callback: async ({ lib: { clickElement, hoverElement, pressKey, waitUntil } }) => {
        await pressKey({ key: 'Escape' });
        await waitUntil({ message: 'the picker to close', predicate: () => activeDocument.querySelector('.prompt') === null });
        const row = activeDocument.querySelector<HTMLElement>(':scope .nav-file-title[data-path="Floor plan.png"]');
        if (!row) {
          throw new Error('No row for the image');
        }
        await clickElement({ button: 'right', element: row });
        await waitUntil({ message: 'the file menu to open', predicate: () => activeDocument.querySelector(':scope .menu .menu-item') !== null });
        const entry = [...activeDocument.querySelectorAll<HTMLElement>(':scope .menu .menu-item')].find((element) => element.textContent.includes('Open backlink note'));
        if (!entry) {
          return false;
        }
        await hoverElement({ element: entry });
        return true;
      },
      vaultPath: vaultPath()
    });
    expect(hasEntry).toBe(true);
    await shoot(2, 'Open the linking note from the file menu');
  });
});

async function shoot(index: number, caption: string): Promise<void> {
  await sleepInNode(SETTLE_DELAY_IN_MILLISECONDS);
  const bytes = await captureObsidianScreenshot({
    heightInPixels: HEIGHT_IN_PIXELS,
    vaultPath: vaultPath(),
    widthInPixels: WIDTH_IN_PIXELS
  });
  const labeled = await labelScreenshot(bytes, { text: caption });

  expect(readPngDimensions(labeled)).toStrictEqual({ heightInPixels: HEIGHT_IN_PIXELS, widthInPixels: WIDTH_IN_PIXELS });

  mkdirSync(IMAGES_DIRECTORY, { recursive: true });
  writeFileSync(join(IMAGES_DIRECTORY, `screenshot-desktop-${String(index)}.png`), labeled);
}

function vaultPath(): string {
  return getTemporaryVault().path;
}
