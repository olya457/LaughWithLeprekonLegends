import AsyncStorage from '@react-native-async-storage/async-storage';

export type WallpaperId = 'chest' | 'laugh' | 'rainbow' | 'hat';

export const WALLS: Record<
  WallpaperId,
  { title: string; image: any }
> = {
  chest:   { title: 'Golden Chest',        image: require('../assets/wp_chest.png') },
  laugh:   { title: 'Leprechaun Laughter', image: require('../assets/wp_laugh.png') },
  rainbow: { title: 'Rainbow Path',        image: require('../assets/wp_rainbow.png') },
  hat:     { title: 'Green Hat Root',      image: require('../assets/wp_hat.png') },
};

const STORAGE_KEY = 'unlockedWallpapers';

export async function getUnlocked(): Promise<WallpaperId[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WallpaperId[]) : [];
  } catch {
    return [];
  }
}

export async function unlockWallpaper(id: WallpaperId): Promise<void> {
  const have = await getUnlocked();
  if (!have.includes(id)) {
    const next = [id, ...have];
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }
}

export function pickNotOwned(have: WallpaperId[]): WallpaperId | null {
  const all: WallpaperId[] = ['chest', 'laugh', 'rainbow', 'hat'];
  const pool = all.filter((x) => !have.includes(x));
  if (pool.length === 0) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}
