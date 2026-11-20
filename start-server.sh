#!/usr/bin/env bash
cd "$(dirname "$0")"
echo "==================================================================="
echo "  Kaushal Pro LMS - Starting Local Server on Port 8080"
echo "==================================================================="
echo ""
echo "Server URL:    http://localhost:8080/"
echo "Desktop View:  http://localhost:8080/desktop.html"
echo "Mobile View:   http://localhost:8080/mobile.html"
echo ""
python3 -m http.server 8080

