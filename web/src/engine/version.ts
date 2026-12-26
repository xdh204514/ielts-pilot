export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '8.0.0';

export const APP_GIT_HASH: string =
  typeof __APP_GIT_HASH__ !== 'undefined' ? __APP_GIT_HASH__ : 'dev';

export const APP_BUILD_TIME: string =
  typeof __APP_BUILD_TIME__ !== 'undefined' ? __APP_BUILD_TIME__ : 'local';

export const APP_VERSION_TAG = `v${APP_VERSION}`;
export const APP_BUILD_SUMMARY = `v${APP_VERSION} · #${APP_GIT_HASH}（构建于 ${APP_BUILD_TIME}）`;

interface SwWindowBridge {
  __IELTS_APPLY_SW_UPDATE__?: () => Promise<void>;
  __IELTS_SW_REGISTRATION__?: ServiceWorkerRegistration;
}

export async function checkAndTriggerAppUpdate(onNotify: (msg: string) => void): Promise<void> {
  if (typeof window === 'undefined') return;
  const win = window as unknown as SwWindowBridge;

  if (typeof win.__IELTS_APPLY_SW_UPDATE__ === 'function') {
    onNotify('正在切换到最新就绪版本...');
    await win.__IELTS_APPLY_SW_UPDATE__();
    return;
  }

  try {
    const reg =
      win.__IELTS_SW_REGISTRATION__ ||
      ('serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined);

    if (reg) {
      await reg.update();
      if (reg.waiting || typeof win.__IELTS_APPLY_SW_UPDATE__ === 'function') {
        window.dispatchEvent(new CustomEvent('ielts-sw-update-ready'));
        onNotify('检测到新版本已下载就绪！请点击页面顶部蓝色「立即更新」切换');
        return;
      }
      if (reg.installing) {
        onNotify('检测到新版本正在后台下载，稍候顶部将弹出更新按钮');
        return;
      }
    }
  } catch {
    // Ignore offline / SW check errors and fall back to displaying current build info
  }

  onNotify(`当前已是运行中版本：${APP_BUILD_SUMMARY}`);
}
