/**
 * Whether to suggest adding Margin to the Home Screen first: website only
 * (see install-hint.web.ts). The phone apps are already installed.
 */
export type InstallHint =
  | { kind: 'addToHomeScreen' }
  | { kind: 'openInBrowser'; app: string | null; browser: 'Safari' | 'your browser' };

export function installHint(): InstallHint | null {
  return null;
}

export function skipInstallHint(): void {}
