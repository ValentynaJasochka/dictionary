import { act, render, waitFor } from '@testing-library/react';
import { Capacitor, SystemBars } from '@capacitor/core';
import { App } from '@capacitor/app';
import { Keyboard } from '@capacitor/keyboard';
import { SplashScreen } from '@capacitor/splash-screen';
import { AndroidRuntime, revealAndroidApp } from './AndroidRuntime';
import { useAndroidBack } from './backNavigation';

jest.mock('@capacitor/app', () => ({ App: { addListener: jest.fn(), minimizeApp: jest.fn().mockResolvedValue(undefined) } }));
jest.mock('@capacitor/core', () => ({ ...jest.requireActual('@capacitor/core'), SystemBars: { setStyle: jest.fn().mockResolvedValue(undefined) } }));
jest.mock('@capacitor/keyboard', () => ({ Keyboard: { addListener: jest.fn(), hide: jest.fn().mockResolvedValue(undefined) } }));
jest.mock('@capacitor/splash-screen', () => ({ SplashScreen: { hide: jest.fn().mockResolvedValue(undefined) } }));
const events = {};
const remove = jest.fn().mockResolvedValue(undefined);
beforeEach(() => {
  jest.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
  SystemBars.setStyle.mockResolvedValue(undefined);
  SplashScreen.hide.mockResolvedValue(undefined);
  Keyboard.hide.mockResolvedValue(undefined);
  App.minimizeApp.mockResolvedValue(undefined);
  App.addListener.mockImplementation(async (name, callback) => { events[name] = callback; return { remove }; });
  Keyboard.addListener.mockImplementation(async (name, callback) => { events[name] = callback; return { remove }; });
});
afterEach(() => { jest.restoreAllMocks(); jest.clearAllMocks(); Object.keys(events).forEach(key => delete events[key]); });

test('Back dismisses the keyboard first, then a UI layer, then minimizes; listeners are removed', async () => {
  const layer = jest.fn().mockReturnValueOnce(true).mockReturnValue(false);
  function Fixture() { useAndroidBack(layer, true, 1); return <AndroidRuntime />; }
  const view = render(<Fixture />);
  await waitFor(() => expect(events.backButton).toBeDefined());
  await act(async () => { events.keyboardDidShow(); await events.backButton(); });
  expect(Keyboard.hide).toHaveBeenCalledTimes(1);
  expect(layer).not.toHaveBeenCalled();
  await act(async () => { await events.backButton(); });
  expect(layer).toHaveBeenCalledTimes(1);
  expect(App.minimizeApp).not.toHaveBeenCalled();
  await act(async () => { await events.backButton(); });
  expect(App.minimizeApp).toHaveBeenCalledTimes(1);
  view.unmount();
  expect(remove).toHaveBeenCalledTimes(3);
});

test('reveals the prepared Android app by hiding the native splash screen', () => {
  revealAndroidApp();
  expect(SplashScreen.hide).toHaveBeenCalledTimes(1);
});

test('keeps status bar text readable for padded and edge-to-edge WebViews', async () => {
  document.documentElement.style.setProperty('--safe-area-inset-top', '0px');
  const view = render(<AndroidRuntime />);
  await waitFor(() => expect(SystemBars.setStyle).toHaveBeenCalledWith({ style: 'LIGHT', bar: 'StatusBar' }));
  await act(async () => { document.documentElement.style.setProperty('--safe-area-inset-top', '24px'); });
  await waitFor(() => expect(SystemBars.setStyle).toHaveBeenCalledWith({ style: 'DARK', bar: 'StatusBar' }));
  view.unmount();
  document.documentElement.style.removeProperty('--safe-area-inset-top');
});
