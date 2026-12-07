import Storage from "expo-sqlite/kv-store";

const PROFILE_NAME_KEY = "profileName";

export async function getProfileName() {
  return await Storage.getItem(PROFILE_NAME_KEY);
}

export async function saveProfileName(name) {
  await Storage.setItem(PROFILE_NAME_KEY, name);
}

export async function clearProfileName() {
  await Storage.removeItem(PROFILE_NAME_KEY);
}
