import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

const isNative = Capacitor.isNativePlatform();

const effects = {
  good: () => Haptics.impact({ style: ImpactStyle.Light }),
  wrong: () => Haptics.impact({ style: ImpactStyle.Heavy }),
  won: () => Haptics.notification({ type: NotificationType.Success }),
  lost: () => Haptics.notification({ type: NotificationType.Error }),
};

export function vibrate(effect) {
  if (isNative) effects[effect]().catch(() => {});
}

// handler returns true when it used the press; otherwise the app closes.
export function onBackButton(handler) {
  if (!isNative) return () => {};
  const listener = App.addListener('backButton', () => {
    if (!handler()) App.exitApp();
  });
  return () => listener.then((handle) => handle.remove());
}
