/**
 * Entry for the standalone legal pages.
 *
 * Its only job is to pull in the stylesheet so the terms and privacy pages
 * inherit the site's tokens. There is deliberately no React, no GSAP, no
 * Lenis and no WebGL here: a privacy policy has no business downloading the
 * Three.js bundle, and these pages need to load instantly on a phone.
 */
import "../index.css";
