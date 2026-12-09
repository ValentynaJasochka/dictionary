import { useEffect } from 'react';
import { Capacitor, SystemBars, SystemBarType, SystemBarsStyle } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { dispatchAndroidBack } from './backNavigation';

export function AndroidRuntime() {
  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return;
    const handles = [];
    let disposed = false;
    let keyboardVisible = false;
    let statusStyle;
    const updateStatusStyle = () => {
      const topInset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--safe-area-inset-top')) || 0;
      const next = topInset > 0 ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
      if (next === statusStyle) return;
      statusStyle = next;
      SystemBars.setStyle({ style: next, bar: SystemBarType.StatusBar })
        .catch(error => console.error('Could not update Android status bar.', error));
    };
    const insetsObserver = new MutationObserver(updateStatusStyle);
    insetsObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
    updateStatusStyle();
    const listen = async (plugin, event, callback) => {
      const handle = await plugin.addListener(event, callback);
      if (disposed) await handle.remove(); else handles.push(handle);
    };
    Promise.all([
      SystemBars.setStyle({ style: SystemBarsStyle.Light, bar: SystemBarType.NavigationBar }),
      listen(Keyboard, 'keyboardDidShow', () => { keyboardVisible = true; }),
      listen(Keyboard, 'keyboardDidHide', () => { keyboardVisible = false; }),
      listen(App, 'backButton', async () => {
        if (keyboardVisible) {
          keyboardVisible = false;
          await Keyboard.hide();
          return;
        }
        if (!dispatchAndroidBack()) await App.minimizeApp();
      }),
    ]).catch(error => console.error('Could not initialize Android navigation.', error));
    const revealFocusedInput = () => {
      const element = document.activeElement;
      if (element?.matches('input:not([type="file"]), textarea')) {
        element.scrollIntoView({ block: 'nearest', behavior: 'auto' });
      }
    };
    window.visualViewport?.addEventListener('resize', revealFocusedInput);
    return () => {
      disposed = true;
      insetsObserver.disconnect();
      handles.forEach(handle => { handle.remove(); });
      window.visualViewport?.removeEventListener('resize', revealFocusedInput);
    };
  }, []);
  return null;
}

export function revealAndroidApp() {
  if (Capacitor.getPlatform() === 'android') SplashScreen.hide().catch(error => console.error('Could not hide splash screen.', error));
}

