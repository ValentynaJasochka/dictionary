import { Capacitor, registerPlugin } from '@capacitor/core';

const OfflineSpeech = registerPlugin('OfflineSpeech');
export const isAndroidSpeech = () => Capacitor.getPlatform() === 'android';
export const speakAndroidWord = text => OfflineSpeech.speak({ text });
export const stopAndroidSpeech = () => OfflineSpeech.stop();
