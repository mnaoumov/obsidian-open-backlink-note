import type {
  App,
  TFile
} from 'obsidian';

/**
 * Lists the notes that link to a file, sorted by path.
 *
 * It reads Obsidian's resolved link index, so it sees every link Obsidian resolved — in the body, in properties and
 * in embeds — and counts a note once however many times it links. A note that links only to itself is not a backlink.
 *
 * @param app - The Obsidian app.
 * @param file - The file whose backlinks to list.
 * @returns The notes that link to the file.
 */
export function getBacklinkNotes(app: App, file: TFile): TFile[] {
  const notes: TFile[] = [];

  for (const [sourcePath, links] of Object.entries(app.metadataCache.resolvedLinks)) {
    if (sourcePath === file.path || (links[file.path] ?? 0) === 0) {
      continue;
    }

    const note = app.vault.getFileByPath(sourcePath);
    if (note) {
      notes.push(note);
    }
  }

  return notes.sort((a, b) => a.path.localeCompare(b.path));
}
