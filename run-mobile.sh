#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "Opening Mobile View in your browser..."
xdg-open "http://localhost:8080/mobile.html" 2>/dev/null || xdg-open "mobile.html" 2>/dev/null || sensible-browser "mobile.html" 2>/dev/null || echo "Open http://localhost:8080/mobile.html in your browser"

