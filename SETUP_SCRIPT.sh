#!/bin/bash
# Paste this into the cloud environment's "Setup script" field (claude.ai/code → environment → Edit).
# Runs as root on Ubuntu 24.04 before each session. Node 22 and Chrome are already there.
set -e
apt-get update -qq
apt-get install -y -qq ffmpeg cmake build-essential python3-pip >/dev/null
pip install -q --break-system-packages gdown yt-dlp
