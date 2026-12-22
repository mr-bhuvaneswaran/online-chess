import { firebaseConfig } from './firebase.config';

export const environment = {
  production: false,
  // The boards are iframes of this same site, so its own address is the right one.
  originUrl: window.location.origin,
  firebaseConfig
};
