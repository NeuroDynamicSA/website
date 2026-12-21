#!/bin/sh
# Rebuild the site pages from design-source/ into Hugo layouts and content.
# Run from the repository root:  sh design-source/rebuild.sh   then check with:  hugo server
set -e
TMP=$(mktemp -d)
cp -r static/css static/js static/fonts static/img "$TMP"/
python3 -I design-source/build.py "$TMP" > /dev/null
python3 -I design-source/port_hugo.py "$TMP" .
rm -rf "$TMP"
