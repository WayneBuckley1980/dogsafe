/** Loads app.json (no external API keys required). */
const app = require('./app.json');

/** @type {import('expo/config').ExpoConfig} */
module.exports = {
  expo: {
    ...app.expo,
  },
};
