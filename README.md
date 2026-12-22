# Upstage Prompter

A teleprompter for an old iPad, run from a phone, Bitfocus Companion or a Stream Deck. Part of the Upstage Systems apps.

- `prompter.html`: the iPad screen. Full screen, reading line, mirror and upside-down modes for beam-splitter glass. Add it to the Home Screen for a chrome-free view.
- `remote.html`: the phone remote. Send the script, play and pause, speed, jump to sections, text size and layout.
- `index.html`: landing page.

## How the devices connect

GitHub Pages only serves static files, so the iPad and the phone meet on an MQTT relay over a secure WebSocket (`wss://`). The default is the free public EMQX relay (`broker.emqx.io`); HiveMQ and Mosquitto public relays, or your own relay address, can be picked on the remote's Setup tab.

Both sides join a room named by an 8-character code. The code is stretched with PBKDF2 into an AES-GCM key and a topic name, so the relay sees an unreadable topic and encrypted script text.

Topics under `upstage/prompter/v1/<room id>/`:

| Topic | Who sends | What |
| --- | --- | --- |
| `script` | remote | encrypted `{title, text, rev}`, retained |
| `cmd` | remote, Companion | plain text commands, such as `play` or `speed 4` |
| `status` | prompter | plain JSON `{online, playing, speed, pos, section, ...}`, retained, with a last-will `{online:false}` |

The remote's Setup tab shows the room's exact topics.

## Commands

`play` `pause` `toggle` `stop` `top` `end` `faster [n]` `slower [n]` `speed <n>` `forward [lines]` `back [lines]` `next` `prev` `section <n>` `jump <percent>` `font <px>` `bigger` `smaller` `spacing <n>` `margin <percent>` `line <percent>` `mirror [on|off]` `flip [on|off]` `color white|yellow` `align left|center` `band [on|off]` `countdown <seconds>` `reset` `pair` `unpair` `status`

JSON also works: `{"cmd":"speed","value":4}`.

## Companion

Add a **Generic MQTT** connection: host `broker.emqx.io`, port `1883`. Make buttons with a **Publish** action to the command topic, payload such as `toggle`. Subscribe to the status topic for feedback (`playing`, `speed`, `pos`).

## Keyboard and pedals on the iPad

Space or Enter play/pause, Up/Down slower/faster, Left/Right back/forward, Page Up/Down previous/next section, Home/End, `+`/`-` text size, `M` mirror, `P` pairing screen. Bluetooth page-turner pedals that send arrow or page keys work.

## Script format

- A line starting with `#` is a section heading you can jump to.
- A line that is only `[in brackets]` shows as a small cue note.
- Blank lines split paragraphs.

## Compatibility

Plain ES2017 JavaScript and CSS without flex `gap`, so it runs on iOS 12 Safari and later. No build step.
