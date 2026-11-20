#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "Opening Desktop Web Portal in your browser..."
xdg-open "http://localhost:8080/desktop.html" 2>/dev/null || xdg-open "desktop.html" 2>/dev/null || sensible-browser "desktop.html" 2>/dev/null || echo "Open http://localhost:8080/desktop.html in your browser"

