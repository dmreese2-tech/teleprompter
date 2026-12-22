# Upstage Prompter

A teleprompter for an old iPad, run from a phone, Bitfocus Companion or a Stream Deck. Part of the Upstage Systems apps.

- `prompter.html`: the iPad screen. Full screen, reading line, mirror and upside-down modes for beam-splitter glass. Add it to the Home Screen for a chrome-free view.
- `remote.html`: the phone remote. Send the script, play and pause, speed, jump to sections, text size and layout.
- `index.html`: landing page.

## Running with no internet (Prompter server)

Run the small Prompter server on one computer at the booth: a Windows PC, a Mac or a Raspberry Pi. The iPad and phone load the pages from it and send everything through it, so nothing leaves the room.

What you need:

- [Node.js](https://nodejs.org) 16 or newer (the LTS download) on that computer. Nothing else installs; the server is one file, `server/prompter-server.js`.
- A Wi-Fi router or access point that the computer, the iPad and the phone all join. It doesn't need an internet connection. Guest networks that keep devices apart ("client isolation") won't work.
- This folder on that computer (download the repo as a ZIP and unzip it).

Start it:

- **Windows:** double-click `Start Prompter Server.bat`. The first time, Windows Firewall asks about Node.js: allow it on **private** networks.
- **Mac:** double-click `Start Prompter Server.command` (the first time, right-click it and choose Open). Allow incoming connections if asked.
- **Raspberry Pi or Linux:** `./start-prompter.sh`

The window prints the addresses to use, for example:

```
iPad prompter:   http://192.168.1.20:8080/prompter.html
Phone remote:    http://192.168.1.20:8080/remote.html
Companion HTTP:  http://192.168.1.20:8080/api/<ROOM CODE>/play
Companion MQTT:  192.168.1.20 port 1883
```

On the iPad, open the prompter address in Safari, then scan its QR code with the phone. Keep the window open while you prompt. Give the computer a fixed IP address (a DHCP reservation on the router) so the iPad's Home Screen icon and Companion keep working from show to show.

Options: `--port 8090` and `--mqtt-port 1884` if those ports are taken. If 1883 is already used by another MQTT broker, the server says so and the HTTP commands still work.

The last script sent to each room is kept (still encrypted) in `server/prompter-data.json`, so a restart doesn't lose it.

### Companion with the server

- **Generic HTTP:** a GET request to `http://<server>:8080/api/<ROOM CODE>/<command>`, such as `/play`, `/toggle`, `/speed/4` or `/section/2`. `GET /api/<ROOM CODE>/status` returns the prompter's status as JSON. `POST /api/<ROOM CODE>/script` with plain text, or JSON `{"title","text"}`, sends a script.
- **Generic MQTT:** host is the server's address, port `1883`, and the command and status topics shown on the remote's Setup tab.

### Building the server file

`server/src/server.js` is the source. `cd server && npm install && npm run build` rebuilds `prompter-server.js` with esbuild (it bundles aedes and ws). `npm start` runs the source directly.

## Running online (public relay)

Opened from GitHub Pages, the iPad and the phone meet on an MQTT relay over a secure WebSocket (`wss://`). The default is the free public EMQX relay (`broker.emqx.io`); HiveMQ and Mosquitto public relays, or your own relay address, can be picked on the remote's Setup tab. For Companion, add a **Generic MQTT** connection to `broker.emqx.io` port `1883`.

## How the messages work

Both sides join a room named by an 8-character code. The code is stretched with PBKDF2 into an AES-GCM key and a topic name, so the relay sees an unreadable topic and encrypted script text. On a plain `http://` address (the local server) browsers don't offer WebCrypto, so the pages load the bundled node-forge library for the same PBKDF2 and AES-GCM.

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

Make buttons with a **Publish** action to the command topic, payload such as `toggle`, or with the server's HTTP commands. Subscribe to the status topic for feedback (`playing`, `speed`, `pos`).

## Keyboard and pedals on the iPad

Space or Enter play/pause, Up/Down slower/faster, Left/Right back/forward, Page Up/Down previous/next section, Home/End, `+`/`-` text size, `M` mirror, `P` pairing screen. Bluetooth page-turner pedals that send arrow or page keys work.

## Script format

- A line starting with `#` is a section heading you can jump to.
- A line that is only `[in brackets]` shows as a small cue note.
- Blank lines split paragraphs.

## Compatibility

Plain ES2017 JavaScript and CSS without flex `gap`, so it runs on iOS 11 Safari and later. The pages need no build step.

## Licenses

`vendor/qrcode.js` is qrcode-generator (MIT). `vendor/forge.min.js` is node-forge (BSD-3-Clause, see `vendor/forge-LICENSE.txt`). The server bundles aedes and ws (MIT).
