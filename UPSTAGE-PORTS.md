# Upstage Systems port plan

Upstage apps that listen on the network share one registry file, so two
apps never fight over a port, even when one of them isn't running.

| Computer | Registry file |
| --- | --- |
| Windows | `%ProgramData%\Upstage Systems\ports.json` |
| macOS | `~/Library/Application Support/Upstage Systems/ports.json` |
| Raspberry Pi, Linux | `~/.config/upstage-systems/ports.json` |

```json
{
  "version": 1,
  "apps": {
    "prompter": {
      "name": "Upstage Prompter",
      "ports": { "http": 8420, "mqtt": 1883 },
      "path": "C:\\Users\\...\\prompter-server.js",
      "version": "1.1.0",
      "updated": "2026-12-22T22:00:00.000Z"
    }
  }
}
```

## Rules for every Upstage app

1. Read the file. Treat every port another app lists as taken, plus the
   well-known ports below.
2. Start with the port you used last time, then your preferred port, then
   count up from it. Skip a port that is taken or that another program is
   listening on right now (try to open it).
3. Write your own entry with the ports you chose. Write to a temporary
   file and rename it over `ports.json`, so two apps starting together
   don't break the file.
4. Keep your entry when you stop, so your ports stay yours. Remove it only
   when the app is uninstalled.
5. Show the ports you ended up with, and why, if they aren't your
   preferred ones.

`server/src/ports.js` in this repo does all of this and can be copied into
the next Node app.

## Preferred ports

| App | Web | Other |
| --- | --- | --- |
| Upstage Prompter | 8420 | MQTT 1883 (Companion Generic MQTT) |
| Next Upstage apps | 8430, 8440, 8450 ... (8400 to 8499, steps of 10) | |
| CueControl (Cue Flash) | 3000 | |

## Well-known ports Upstage apps stay off

| Port | Used by |
| --- | --- |
| 3000 | CueControl (Cue Flash) |
| 8000 | Bitfocus Companion web interface |
| 16622, 16623 | Bitfocus Companion Satellite |
| 8088 | vMix web controller |
| 53000, 53001 | QLab OSC |
