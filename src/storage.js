import AsyncStorage from '@react-native-async-storage/async-storage';

const SK = 'genshin_v5_rn';

export async function loadState() {
  try {
    const v = await AsyncStorage.getItem(SK);
    return v ? JSON.parse(v) : {};
  } catch {
    return {};
  }
}

export async function saveState(s) {
  try {
    await AsyncStorage.setItem(SK, JSON.stringify(s));
  } catch {}
}
