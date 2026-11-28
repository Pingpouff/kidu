const WALKTHROUGH_KEY = 'kidu.walkthrough';

export function shouldShowWalkthrough(freshInstall: boolean): boolean {
  try {
    const state = localStorage.getItem(WALKTHROUGH_KEY);
    if (state === 'done') return false;
    if (state === 'pending') return true;
    if (freshInstall) localStorage.setItem(WALKTHROUGH_KEY, 'pending');
  } catch {
    // The first launch can still show the tour when browser storage is blocked.
  }
  return freshInstall;
}

export function dismissWalkthrough(): void {
  try {
    localStorage.setItem(WALKTHROUGH_KEY, 'done');
  } catch {
    // The current tour still closes when browser storage is blocked.
  }
}
