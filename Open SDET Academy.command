#!/bin/zsh

cd -- "$(dirname -- "$0")" || exit 1

if [[ ! -x node_modules/.bin/vite ]]; then
  echo "Installing project dependencies..."
  npm ci || exit 1
fi

if curl --silent --fail http://127.0.0.1:4310/api/health >/dev/null 2>&1; then
  if curl --silent --fail http://127.0.0.1:5173/ >/dev/null 2>&1; then
    open http://127.0.0.1:5173
  else
    open http://127.0.0.1:4310
  fi
  exit 0
fi

(
  for _ in {1..60}; do
    if curl --silent --fail http://127.0.0.1:4310/api/health >/dev/null 2>&1 && \
       curl --silent --fail http://127.0.0.1:5173/ >/dev/null 2>&1; then
      open http://127.0.0.1:5173
      exit 0
    fi
    sleep 1
  done
  echo "The app did not become ready within 60 seconds. Check the server messages above."
) &

npm run dev
