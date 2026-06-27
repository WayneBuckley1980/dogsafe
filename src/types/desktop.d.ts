export {};

declare global {
  interface Window {
    dogsafeDesktop?: {
      platform: string;
      isElectron: boolean;
    };
  }
}
