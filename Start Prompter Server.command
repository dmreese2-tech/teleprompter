#!/bin/sh
# Double-click on a Mac, or run ./start-prompter.sh on a Raspberry Pi or Linux.
cd "$(dirname "$0")"
if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "Node.js is not installed on this computer."
  echo "Install the LTS version from nodejs.org, then run this again."
  echo ""
  read -r _ 2>/dev/null
  exit 1
fi
exec node server/prompter-server.js "$@"
