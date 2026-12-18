export const ADMOB_APP_ID = 'ca-app-pub-2332538779918147~6307404260';
export const ADMOB_APP_OPEN_UNIT = 'ca-app-pub-2332538779918147/5007744974';
export const ADMOB_BANNER_UNIT = 'ca-app-pub-2332538779918147/3694663305';
export const ADMOB_REWARDED_UNIT = 'ca-app-pub-2332538779918147/3781634079'; export const ADMOB_INTERSTITIAL_UNIT = ''; // TODO: add the real AdMob interstitial unit ID here when created in AdMob.

export type AdLoadResult = 'filled' | 'unfilled';

interface NativeAdMobBridge {
  showAppOpen?: (options: { adId: string }) => Promise<boolean>;
  showBanner?: (options: { adId: string; position?: string }) => Promise<boolean>;
  hideBanner?: () => Promise<void>;
  prepareRewardVideoAd?: (options: { adId: string }) => Promise<void>;
  showRewardVideoAd?: () => Promise<{ rewarded?: boolean } | boolean>;
  showRewarded?: (adId: string) => Promise<boolean>; prepareInterstitial?: (options: { adId: string }) => Promise<void>; showInterstitial?: (options?: { adId: string }) => Promise<boolean>;
}

declare global {
  interface Window {
    admob?: NativeAdMobBridge;
    AndroidAdMob?: NativeAdMobBridge;
    Capacitor?: {
      Plugins?: {
        AdMob?: NativeAdMobBridge;
      };
    };
    __EURORESUME_ADMOB_UNFILLED__?: boolean;
  }
}

export function getNativeAdMobBridge(): NativeAdMobBridge | null {
  if (typeof window === 'undefined') return null;
  return window.Capacitor?.Plugins?.AdMob || window.admob || window.AndroidAdMob || null;
}

let lastInterstitialAt = 0; export async function showInterstitialAd(_placement: string): Promise<boolean> { if (!ADMOB_INTERSTITIAL_UNIT) return false; const bridge = getNativeAdMobBridge(); if (!bridge?.showInterstitial) return false; const now = Date.now(); if (now - lastInterstitialAt < 180000) return false; lastInterstitialAt = now; try { await bridge.prepareInterstitial?.({ adId: ADMOB_INTERSTITIAL_UNIT }); return await bridge.showInterstitial({ adId: ADMOB_INTERSTITIAL_UNIT }); } catch { return false; } } export async function requestBannerStatus(unitId: string): Promise<AdLoadResult> {
  if (typeof window === 'undefined') return 'unfilled';
  if (window.__EURORESUME_ADMOB_UNFILLED__ === true) {
    return 'unfilled';
  }

  const bridge = getNativeAdMobBridge();
  if (bridge?.showBanner) {
    try {
      const ok = await Promise.race<boolean>([
        bridge.showBanner({ adId: unitId, position: 'BOTTOM_CENTER' }),
        new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 3000)),
      ]);
      return ok ? 'filled' : 'unfilled';
    } catch {
      return 'unfilled';
    }
  }

  // On web environments without an active native AdMob SDK, check if external
  // ad slot signals unfilled; otherwise allow the web footer ad unit container.
  return 'filled';
}

export async function triggerRewardedAd(unitId: string): Promise<'rewarded' | 'unavailable'> {
  if (typeof window === 'undefined') return 'unavailable';
  const bridge = getNativeAdMobBridge();

  if (bridge) {
    try {
      if (bridge.showRewarded) {
        const result = await Promise.race<boolean>([
          bridge.showRewarded(unitId),
          new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 4500)),
        ]);
        return result ? 'rewarded' : 'unavailable';
      }
      if (bridge.prepareRewardVideoAd && bridge.showRewardVideoAd) {
        await bridge.prepareRewardVideoAd({ adId: unitId });
        const result = await bridge.showRewardVideoAd();
        if (typeof result === 'boolean') return result ? 'rewarded' : 'unavailable';
        return result?.rewarded ? 'rewarded' : 'unavailable';
      }
    } catch {
      return 'unavailable';
    }
  }

  return 'unavailable';
}
