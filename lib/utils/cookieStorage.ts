import Cookies from "js-cookie";
import type { PersistStorage, StorageValue } from "zustand/middleware";

export const cookieStorage: PersistStorage<unknown> = {
  getItem: (name: string): StorageValue<unknown> | null => {
    const value = Cookies.get(name);
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: StorageValue<unknown>): void => {
    Cookies.set(name, JSON.stringify(value), {
      expires: 1,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
  },
  removeItem: (name: string): void => {
    Cookies.remove(name);
  },
};

export const authCookieStorage: PersistStorage<unknown> = {
  getItem: (name: string): StorageValue<unknown> | null => {
    const value = Cookies.get(name);
    if (!value) return null;
    try {
      return JSON.parse(value);
    } catch {
      return null;
    }
  },
  setItem: (name: string, value: StorageValue<unknown>): void => {
    Cookies.set(name, JSON.stringify(value), {
      expires: 1 / 48,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });
  },
  removeItem: (name: string): void => {
    Cookies.remove(name);
  },
};

export const getCurrentUserIdFromCookie = (): string | null => {
  try {
    const cookieName =
      "CognitoIdentityServiceProvider.18d26gogpndqfuakri36q56d5b.LastAuthUser";
    const currentUser = Cookies.get(cookieName);
    return currentUser || null;
  } catch (error) {
    console.error("Error reading current user from cookie:", error);
    return null;
  }
};
