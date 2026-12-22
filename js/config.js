/* Settings for where the pages are served from.
   On GitHub Pages this file is used as is: the pages use a public relay,
   every visit to the prompter starts a new session with a new code, and
   every message is sealed with the room key.
   The Prompter server (server/) serves its own version instead, with
   broker "local", plain commands for Companion, and a code that stays the
   same between visits. */
window.PROMPTER_CONFIG = { broker: 'emqx', server: false, plain: false, session: true };
