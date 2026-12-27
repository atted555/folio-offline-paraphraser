'use strict';

// Source-only experiment. The released editor never imports this directory.
// Enabling this requires deliberately editing a separate development copy.
const ENABLED = false;
module.exports = ENABLED
  ? Object.freeze({ enabled: true, fit: require('./classifier.js').fit })
  : Object.freeze({ enabled: false });
