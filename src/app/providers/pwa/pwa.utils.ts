export function getInstallInstructions(platform: string, userAgent: string, maxTouchPoints: number) {
  if (/iPad|iPhone|iPod/i.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)) {
    return 'ios' as const;
  }

  if (
    /Mac/i.test(platform) &&
    /Safari/i.test(userAgent) &&
    !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Firefox/i.test(userAgent)
  ) {
    return 'safari-macos' as const;
  }

  return undefined;
}
