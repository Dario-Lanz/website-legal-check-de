#!/usr/bin/env node
// CLI (W-001, question 5b = Y): delete the cached evidence photos of one run, daten/belege/. Run it only after both
// PDFs are built AND checked: afterwards a rebuild of the PDFs is no longer possible without a new scan.
// Usage: node scripts/delete-images.mjs --data <run folder>/daten --pdf <file name> [--pdf <file name>]

import { lstat, open } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { deleteRunImages } from './lib/report/cleanup.mjs';

const USAGE = 'Usage: node scripts/delete-images.mjs --data <run folder>/daten --pdf <PDF file name in the run folder> [--pdf ...]';

/** True when the path is a real, non-empty file (no link, no folder). */
async function nonEmptyFile(file) {
  const info = await lstat(file).catch(() => null);
  return Boolean(info?.isFile() && info.size > 0);
}

/** True when the path is a real file (no link, no folder) named *.pdf that starts with the PDF signature. */
async function isPdfFile(file) {
  const info = await lstat(file).catch(() => null);
  if (!info?.isFile() || !file.toLowerCase().endsWith('.pdf')) return false;
  const handle = await open(file, 'r');
  try {
    const { buffer, bytesRead } = await handle.read(Buffer.alloc(5), 0, 5, 0);
    return bytesRead === 5 && buffer.toString('latin1') === '%PDF-';
  } finally {
    await handle.close();
  }
}

/**
 * Delete the images of a run. Refused, and nothing deleted, when the data folder is a link (also given with a trailing slash), when it is no
 * run folder (no scan.json as a real file), or when one of the named PDFs is no real *.pdf file with the PDF signature in the run folder
 * (a failed build deletes nothing).
 * @param {string} dataDir the run's data folder, named "daten"
 * @param {string[]} pdfs file names of the PDFs this run built, relative to the run folder
 */
export async function deleteImagesOfRun(dataDir, pdfs) {
  const resolved = path.resolve(dataDir);
  const info = await lstat(resolved);
  if (info.isSymbolicLink()) throw new Error('The data folder is a symbolic link; nothing is deleted.');
  if (!info.isDirectory()) throw new Error('The data folder is not a folder.');
  if (!(await nonEmptyFile(path.join(resolved, 'scan.json')))) throw new Error('The data folder holds no scan.json, so it is no run folder; nothing is deleted.');
  if (!pdfs?.length) throw new Error(`No PDF named; nothing is deleted. ${USAGE}`);
  const runDir = path.dirname(resolved);
  for (const name of pdfs) {
    const file = path.resolve(runDir, name);
    if (path.dirname(file) !== runDir || !(await isPdfFile(file))) throw new Error(`"${name}" is no PDF file in the run folder; nothing is deleted.`);
  }
  return deleteRunImages(resolved);
}

async function main() {
  const { values } = parseArgs({ options: { data: { type: 'string' }, pdf: { type: 'string', multiple: true } } });
  if (!values.data) {
    console.log(USAGE);
    process.exit(2);
  }
  console.log(JSON.stringify(await deleteImagesOfRun(values.data, values.pdf ?? [])));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).toString()) {
  main().catch((error) => {
    console.error(`Deleting images failed: ${error.message}`);
    process.exit(1);
  });
}
