#!/bin/sh
# Makes the website's small fonts (assets/fonts/web) from the full fonts.
# Needs fonttools: `python3 -m pip install fonttools brotli`.
#
# - MarginIcons: only the Material symbols Margin uses (keep the list in
#   step with src/components/ui/system-symbol.web.tsx).
# - The text fonts: only English, accented letters and common marks.
set -e
cd "$(dirname "$0")/.."
OUT=assets/fonts/web
FONTS=node_modules/@expo-google-fonts
mkdir -p "$OUT"

# photo_camera settings notifications ios_share chevron_right grid_view
# crop_portrait more_horiz draw menu_book
ICONS="U+e412,U+e8b8,U+e7f4,U+e6b8,U+e5cc,U+e9b0,U+e3c5,U+e5d3,U+e746,U+ea19"
pyftsubset "$FONTS/material-symbols/400Regular/MaterialSymbols_400Regular.ttf" \
  --unicodes="$ICONS" --layout-features='' --flavor=woff2 \
  --output-file="$OUT/MarginIcons.woff2"

TEXT="U+0020-007E,U+00A0-017F,U+2013-2014,U+2018-201E,U+2022,U+2026,U+2032-2033,U+20AC,U+2122,U+2190-2193,U+22EE"
for f in \
  nunito/400Regular/Nunito_400Regular \
  nunito/500Medium/Nunito_500Medium \
  nunito/600SemiBold/Nunito_600SemiBold \
  nunito/700Bold/Nunito_700Bold \
  cormorant-upright/600SemiBold/CormorantUpright_600SemiBold \
  cormorant-upright/700Bold/CormorantUpright_700Bold \
  caveat/700Bold/Caveat_700Bold; do
  pyftsubset "$FONTS/$f.ttf" --unicodes="$TEXT" --layout-features='*' --flavor=woff2 \
    --output-file="$OUT/$(basename "$f").woff2"
done
ls -l "$OUT"
