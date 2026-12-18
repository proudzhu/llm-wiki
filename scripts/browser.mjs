import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

export function browserCandidates() {
  if (process.env.DECK_BROWSER) return [process.env.DECK_BROWSER];
  if (process.platform === 'win32') {
    const programFiles = [process.env['PROGRAMFILES(X86)'], process.env.PROGRAMFILES, process.env.LOCALAPPDATA].filter(Boolean);
    return programFiles.flatMap(base => [
      join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'),
      join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'),
    ]);
  }
  if (process.platform === 'darwin') {
    return [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
      '/Applications/Chromium.app/Contents/MacOS/Chromium',
    ];
  }
  return [];
}

export async function launchBrowser() {
  const candidates = browserCandidates();
  const executablePath = candidates.find(path => existsSync(path));
  try {
    return await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
  } catch (error) {
    const hint = process.platform === 'linux'
      ? 'Install Chromium with `bun x playwright install chromium` or set DECK_BROWSER.'
      : 'Install Chrome/Edge, set DECK_BROWSER, or install Chromium with `bun x playwright install chromium`.';
    throw new Error(`${hint}\n${error.message}`, { cause: error });
  }
}
