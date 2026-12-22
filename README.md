# Upstage Prompter

A teleprompter for an old iPad, run from a phone, Bitfocus Companion or a Stream Deck. Part of the Upstage Systems apps.

- `prompter.html`: the iPad screen. Full screen, reading line, mirror and upside-down modes for beam-splitter glass. Add it to the Home Screen for a chrome-free view.
- `remote.html`: the phone remote. Send the script, play and pause, speed, jump to sections, text size and layout.
- `index.html`: landing page.

## Two ways to run it

- **Online:** open the GitHub Pages site. Each visit to the prompter starts a new session with a new room code, and only the first phone that joins can drive it. Needs internet on the iPad and the phone.
- **No internet:** install the Prompter server on a booth computer. The iPad and phone load the pages from it over the room's Wi-Fi, nothing leaves the room, and Companion or a Stream Deck can send commands.

## Sessions and control

- The room code is stretched with PBKDF2 into an AES-GCM key and a topic name, so a relay sees an unreadable topic and encrypted messages.
- Online, every message is encrypted: the script, every command and the status. A message that isn't sealed with the room's key is ignored, so someone who only watches the relay can't start, stop or read the prompter.
- The first phone that sends a valid message takes control. Any other phone with the same code is shown "Another phone has control" and its buttons do nothing.
- Each command carries the phone's id and a counter, and the prompter ignores any counter it has already seen, so a copied message can't be replayed.
- To hand control to another phone, tap **Pair** on the iPad, then **Let another phone take over**. The other phone then shows **Take control**.
- Online, reloading the prompter or tapping **New session** makes a new code and drops every phone. With the local server, the code and the phone in control are kept across reloads so the iPad's Home Screen icon and Companion keep working; tap **New code** to change it.

## Prompter server (no internet)

### Windows

Download `downloads/Upstage-Prompter-Setup-1.1.0.exe` and run it. It installs for your Windows account only, with no admin password, and includes its own copy of Node.js.

- The installer isn't signed yet, so Windows SmartScreen may say it "protected your PC". Choose **More info**, then **Run anyway**.
- The installer offers desktop **Start** and **Stop Upstage Prompter** shortcuts, starting the server when you sign in to Windows, and a firewall rule so the iPad and phone can reach it on private networks (Windows asks for approval for that one step).
- The server runs in the background with a Prompter icon in the taskbar tray, and no command window. Right-click the icon to open the status page, copy the iPad address, restart, stop, or turn **Start when I sign in** on or off.
- The status page (`http://<computer>:8420/server`) shows a QR code for the iPad, the Companion settings and the ports in use.
- Data (the last encrypted script of each room) is kept in `%LOCALAPPDATA%\Upstage Systems\Prompter`. Uninstalling keeps it.
- "Start when I sign in" starts it when someone signs in to Windows, not before. A booth PC that should come up on its own needs automatic sign-in.

### Mac, Raspberry Pi or Linux

Download `downloads/Upstage-Prompter-Server-1.1.0.zip`, unzip it, and install [Node.js](https://nodejs.org) 16 or newer.

- **Mac:** double-click `Start Prompter Server.command` (the first time, right-click it and choose Open).
- **Raspberry Pi or Linux:** `./start-prompter.sh`
- **Windows without the installer:** `Start Prompter Server.bat`

### Using it

The tray menu, the status page and the server window show the addresses, for example:

```
iPad prompter:   http://192.168.1.20:8420/prompter.html
Phone remote:    http://192.168.1.20:8420/remote.html
Companion HTTP:  http://192.168.1.20:8420/api/<ROOM CODE>/play
Companion MQTT:  192.168.1.20 port 1883
```

Open the prompter address in Safari on the iPad, then scan its QR code with the phone. The computer, iPad and phone must be on the same Wi-Fi; it doesn't need internet, but guest networks that keep devices apart ("client isolation") won't work. Give the computer a fixed IP address (a DHCP reservation on the router) so addresses don't change between shows.

### Ports and other Upstage apps

The server prefers HTTP port 8420 and MQTT port 1883. Before it starts, it reads the shared Upstage port list and checks what's free, so it doesn't collide with other Upstage Systems apps or with Companion, vMix, QLab or CueControl. If a port is taken it uses the next free one and says so. See [UPSTAGE-PORTS.md](UPSTAGE-PORTS.md) for the plan every Upstage app follows.

- `--port 8430` and `--mqtt-port 1884` fix the ports.
- `--check-ports` prints the plan without starting.

### Companion with the server

- **Generic HTTP:** a GET request to `http://<server>:8420/api/<ROOM CODE>/<command>`, such as `/play`, `/toggle`, `/speed/4` or `/section/2`. `GET /api/<ROOM CODE>/status` returns the prompter's status as JSON. `POST /api/<ROOM CODE>/script` with plain text, or JSON `{"title","text"}`, sends a script.
- **Generic MQTT:** host is the server's address, port `1883`, and the command and status topics shown on the remote's Setup tab. Plain word commands are accepted here because only devices on the booth network can reach the server.

Companion can't drive an online session, because online sessions take commands only from the phone that joined. Use the Prompter server for Companion and Stream Deck.

### Building

- `server/src/server.js` is the source. `cd server && npm install && npm run build` rebuilds `prompter-server.js` with esbuild (it bundles aedes and ws).
- `installer/build.sh` builds the Windows installer (NSIS and Go), the ZIP and `SHA256SUMS.txt` into `downloads/`. The tray app source is in `installer/windows/tray`.

## How the messages work

On a plain `http://` address (the local server) browsers don't offer WebCrypto, so the pages load the bundled node-forge library for the same PBKDF2 and AES-GCM.

Topics under `upstage/prompter/v1/<room id>/`:

| Topic | Who sends | What |
| --- | --- | --- |
| `script` | remote | encrypted `{title, text, rev}`, retained |
| `cmd` | remote, server | encrypted `{c, v, f, n}`; with the local server, plain words such as `play` or `speed 4` too |
| `status` | prompter | encrypted JSON `{online, playing, speed, pos, section, owner, ...}`, retained, with a last-will `{online:false}`; plain JSON with the local server |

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
