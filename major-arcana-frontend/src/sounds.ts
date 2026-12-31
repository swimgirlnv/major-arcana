import { useSyncExternalStore } from 'react';

// Card sounds and background music. Both are off until the person turns them on.
// Call playSound('flip') anywhere: it does nothing while card sounds are off.

export type SoundName = 'shuffle' | 'slide' | 'place' | 'flip';
type Setting = 'cards' | 'music';

// Named <sound>-<number>.mp3. When a sound has several recordings, one is picked at random.
const FILES = import.meta.glob<string>('./assets/sounds/*.mp3', { eager: true, query: '?url', import: 'default' });
const MUSIC = './assets/sounds/music.mp3';

const storageKey = (setting: Setting) => `sounds-${setting}`;

const readSetting = (setting: Setting) => {
  try {
    return localStorage.getItem(storageKey(setting)) === 'on';
  } catch {
    return false;
  }
};

let settings = { cards: readSetting('cards'), music: readSetting('music') };
const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useSoundSettings = () => useSyncExternalStore(subscribe, () => settings);

export function setSound(setting: Setting, on: boolean) {
  settings = { ...settings, [setting]: on };
  try {
    localStorage.setItem(storageKey(setting), on ? 'on' : 'off');
  } catch {
    // Storage is blocked, so the choice lasts until the page closes.
  }
  listeners.forEach((listener) => listener());
  if (setting === 'music') updateMusic();
  else if (on) playSound('flip');
}

let context: AudioContext | undefined;
const recordings = new Map<string, Promise<AudioBuffer>>();

function load(audio: AudioContext, url: string) {
  let recording = recordings.get(url);
  if (!recording) {
    recording = fetch(url).then((response) => response.arrayBuffer()).then((data) => audio.decodeAudioData(data));
    // Forget a failed download, so that the next play tries again.
    recording.catch(() => recordings.delete(url));
    recordings.set(url, recording);
  }
  return recording;
}

const filesFor = (name: SoundName) =>
  Object.keys(FILES).filter((path) => path.startsWith(`./assets/sounds/${name}-`)).map((path) => FILES[path]);

export async function playSound(name: SoundName, volume = 1) {
  if (!settings.cards) return;
  const asked = performance.now();
  try {
    if (!context) {
      context = new AudioContext();
      const audio = context;
      (['shuffle', 'slide', 'place', 'flip'] as const).flatMap(filesFor).forEach((url) => load(audio, url).catch(() => {}));
    }
    const audio = context;
    // Safari also uses "interrupted", after a phone call for example.
    if (audio.state !== 'running') await audio.resume();
    const urls = filesFor(name);
    const buffer = await load(audio, urls[Math.floor(Math.random() * urls.length)]);
    // Too late to match what is on the screen.
    if (!settings.cards || performance.now() - asked > 1000) return;

    const source = new AudioBufferSourceNode(audio, { buffer, playbackRate: 0.95 + Math.random() * 0.1 });
    const gain = new GainNode(audio, { gain: volume });
    source.connect(gain).connect(audio.destination);
    source.start();
  } catch (error) {
    console.error(error);
  }
}

let music: HTMLAudioElement | undefined;
// Whether the sound switch is on the page. Without it nobody could stop the music.
let hasSwitch = false;

export function showSwitch(shown: boolean) {
  hasSwitch = shown;
  updateMusic();
}

function updateMusic() {
  if (!settings.music || !hasSwitch || document.hidden) {
    music?.pause();
    return;
  }
  if (!music) {
    // iPhones ignore the volume of an audio element, so the file itself is quiet.
    music = new Audio(FILES[MUSIC]);
    music.loop = true;
  }
  // Refused until the first tap on a freshly loaded page; the listeners below try again.
  music.play().catch(() => {});
}

document.addEventListener('visibilitychange', updateMusic);
for (const event of ['pointerup', 'keydown']) {
  document.addEventListener(event, () => {
    if (settings.music && (!music || music.paused)) updateMusic();
  });
}
