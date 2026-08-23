const hapticReady = import('@apps-in-toss/web-framework').catch(() => null);

export function triggerHaptic(): void {
  void hapticReady.then((mod) => {
    if (mod == null) return;
    return mod.Device.triggerHaptic({ type: 'softMedium' }).catch(() => {
      /* browser / unsupported toss version */
    });
  });
}
