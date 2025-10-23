import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SignInData, SignInState } from "@/lib/interface/auth";
import { authCookieStorage } from "@/lib/utils/cookieStorage";

const initialSignInData: Partial<SignInData> = {
  email: "",
};

export const useSignInStore = create<SignInState>()(
  persist(
    (set, get) => ({
      signInData: initialSignInData,
      dataTimestamp: undefined,
      showMFAVerification: false,
      showNewPasswordRequired: false,
      showSuccess: false,
      isLoading: false,
      isResending: false,

      setSignInData: (data: Partial<SignInData>) => {
        set((state) => ({
          signInData: { ...state.signInData, ...data },
          dataTimestamp: Date.now(),
        }));
      },

      setShowMFAVerification: (show: boolean) => {
        set({ showMFAVerification: show });
      },

      setShowNewPasswordRequired: (show: boolean) => {
        set({ showNewPasswordRequired: show });
      },

      setShowSuccess: (show: boolean) => {
        set({ showSuccess: show });
      },

      setIsLoading: (loading: boolean) => {
        set({ isLoading: loading });
      },

      setIsResending: (resending: boolean) => {
        set({ isResending: resending });
      },

      resetToSignIn: () => {
        set({
          showMFAVerification: false,
          showNewPasswordRequired: false,
          showSuccess: false,
          isLoading: false,
          isResending: false,
        });
      },

      resetAll: () => {
        set({
          signInData: initialSignInData,
          showMFAVerification: false,
          showNewPasswordRequired: false,
          showSuccess: false,
          isLoading: false,
          isResending: false,
        });
      },

      clearPersistedData: () => {
        set({
          signInData: initialSignInData,
          dataTimestamp: undefined,
        });
      },

      getUserEmail: () => {
        return get().signInData.email || "";
      },
    }),
    {
      name: "signin-storage",
      storage: authCookieStorage,
      partialize: (state) => ({
        signInData: state.signInData,
        dataTimestamp: state.dataTimestamp,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.dataTimestamp) {
          const thirtyMinutes = 30 * 60 * 1000;
          const isExpired = Date.now() - state.dataTimestamp > thirtyMinutes;

          if (isExpired) {
            state.signInData = initialSignInData;
            state.dataTimestamp = undefined;
          }
        }
      },
    },
  ),
);
