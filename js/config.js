/* Default settings for where the pages are served from. The Prompter server
   (server/) replaces this file with one that sets broker to "local", so the
   pages use its built-in relay and need no internet. On GitHub Pages this
   file is used as is, and the pages use the public relay. */
window.PROMPTER_CONFIG = { broker: 'emqx', server: false };
