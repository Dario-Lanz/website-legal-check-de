// W-001 (decision 87a): after the PDFs are built, the cached images of this run are deleted on request.
// Only daten/belege/ (the evidence photos this run made) goes; scan.json and report.json always stay,
// so a reuse of the run keeps working (the pages are photographed again).

import { lstat, rm } from 'node:fs/promises';
import path from 'node:path';

/** Folders of the run's data folder that hold only files this run created and that may be deleted. */
export const DELETABLE_DIRS = ['belege'];

/**
 * Delete the cached images of a run. A folder that is a symbolic link or not a folder is left alone (the run did not create what it points to).
 * @param {string} dataDir the run's data folder, named "daten"
 * @returns {Promise<{deleted: string[], skipped: string[]}>} folder names relative to dataDir
 */
export async function deleteRunImages(dataDir) {
  if (path.basename(path.resolve(dataDir)) !== 'daten') throw new Error('Cached images are only deleted from a data folder named "daten".');
  const deleted = [];
  const skipped = [];
  for (const name of DELETABLE_DIRS) {
    const folder = path.join(dataDir, name);
    const info = await lstat(folder).catch((error) => (error.code === 'ENOENT' ? null : Promise.reject(error)));
    if (!info) continue;
    if (!info.isDirectory()) {
      skipped.push(name);
      continue;
    }
    await rm(folder, { recursive: true, force: true });
    deleted.push(name);
  }
  return { deleted, skipped };
}
