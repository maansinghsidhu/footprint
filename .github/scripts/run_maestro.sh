#!/usr/bin/env bash
set -euo pipefail

APP_ID="app.footprint.size"
LOCALES=(en es pt-BR fr de it ja ko zh-CN hi id tr ar)

mkdir -p maestro-artifacts/buttons maestro-artifacts/i18n
export PATH="$HOME/.maestro/bin:$PATH"
maestro --version

APK=$(find android/app/build/outputs/apk/foss/debug -name "*.apk" | head -n 1)
if [ -z "$APK" ]; then
  echo "::error::No FOSS debug APK found!"
  exit 1
fi
echo "Installing $APK..."
adb install -r "$APK"

adb shell settings put secure anr_show_background 0 || true

dismiss_anr() {
  local xml coords
  for _ in 1 2; do
    xml=$(adb shell "uiautomator dump /sdcard/uidump.xml >/dev/null 2>&1 && cat /sdcard/uidump.xml" 2>/dev/null | tr -d '\r' || true)
    [ -z "$xml" ] && break
    if ! echo "$xml" | grep -qE "isn't responding|Application Not Responding|aerr_"; then
      break
    fi
    echo "Dismissing system ANR dialog..."
    coords=$(python3 -c '
import re, sys, xml.etree.ElementTree as ET
raw = sys.stdin.read()
start = raw.find("<hierarchy")
if start < 0: sys.exit(0)
try:
    root = ET.fromstring(raw[start:])
except Exception:
    sys.exit(0)
for target in ("android:id/aerr_close", "android:id/aerr_wait", "android:id/button1"):
    for node in root.iter("node"):
        if node.attrib.get("resource-id") == target:
            m = re.findall(r"\d+", node.attrib.get("bounds", ""))
            if len(m) == 4:
                x1, y1, x2, y2 = map(int, m)
                print(f"{(x1+x2)//2} {(y1+y2)//2}")
                sys.exit(0)
' <<< "$xml" || true)
    if [ -n "$coords" ]; then
      adb shell input tap $coords || true
    else
      adb shell am force-stop com.google.android.apps.nexuslauncher || true
    fi
    sleep 2
  done
}

dismiss_anr
adb logcat -c || true
adb shell screenrecord --time-limit 180 /sdcard/maestro-run.mp4 &
REC_PID=$!

MAESTRO_EXIT=0
mapfile -t FLOWS < <(find .maestro -maxdepth 1 \( -name '*.yaml' -o -name '*.yml' \) | sort)
if [ "${#FLOWS[@]}" -eq 0 ]; then
  echo "No .maestro/*.yaml flows found!"
  MAESTRO_EXIT=1
else
  for flow in "${FLOWS[@]}"; do
    [ -f "$flow" ] || continue
    name=$(basename "$flow" .yaml)
    dismiss_anr
    echo "=== Running Maestro flow: $name ==="
    maestro test "$flow" \
      --format junit \
      --output "maestro-artifacts/maestro-report-${name}.xml" \
      --test-output-dir "maestro-artifacts/maestro-out/${name}" \
      --debug-output "maestro-artifacts/debug/${name}" < /dev/null || MAESTRO_EXIT=1
  done
fi

adb exec-out screencap -p > maestro-artifacts/final-screen.png || true
adb shell pkill -2 screenrecord || true
wait "$REC_PID" || true
sleep 2
adb pull /sdcard/maestro-run.mp4 maestro-artifacts/maestro-run.mp4 || true

# Collect button screenshots from Maestro output directories (avoid overlapping find roots)
while IFS= read -r -d '' png; do
  [ -f "$png" ] || continue
  base=$(basename "$png")
  clean="${base#buttons_}"
  cp -f "$png" "maestro-artifacts/buttons/${clean}"
done < <(find maestro-artifacts/maestro-out maestro-artifacts/debug "$HOME/.maestro" -type f -name 'buttons_*.png' -print0 2>/dev/null || true)
echo "Collected $(find maestro-artifacts/buttons -type f -name '*.png' | wc -l) button screenshots."
rm -rf maestro-artifacts/maestro-out maestro-artifacts/debug

echo "=== Starting 13-Language Emulator Screenshot Sweep ==="
dismiss_anr
for LOCALE in "${LOCALES[@]}"; do
  echo "--- Capturing locale: $LOCALE ---"
  adb shell am force-stop "$APP_ID" || true
  adb logcat -c || true
  adb shell cmd locale set-app-locales "$APP_ID" --locales "$LOCALE"
  echo "Applied per-app locale: $(adb shell cmd locale get-app-locales "$APP_ID" | tr -d '\r')"

  adb shell am start -W -n "${APP_ID}/.MainActivity"
  sleep 5
  adb exec-out screencap -p > "maestro-artifacts/i18n/${LOCALE}_01_home.png"

  adb shell am force-stop "$APP_ID" || true
  adb shell am start -W -a android.intent.action.VIEW -d "${APP_ID}://charts" "${APP_ID}/.MainActivity"
  sleep 5
  adb exec-out screencap -p > "maestro-artifacts/i18n/${LOCALE}_02_charts.png"

  adb logcat -d > "maestro-artifacts/i18n/${LOCALE}_logcat.txt" || true
  if grep -E "FATAL EXCEPTION|AndroidRuntime.*${APP_ID}" "maestro-artifacts/i18n/${LOCALE}_logcat.txt" >/dev/null 2>&1; then
    echo "::error::Fatal runtime exception detected in logcat for locale $LOCALE!"
    grep -A 15 -E "FATAL EXCEPTION|AndroidRuntime.*${APP_ID}" "maestro-artifacts/i18n/${LOCALE}_logcat.txt" | head -n 40
    exit 1
  fi
  rm -f "maestro-artifacts/i18n/${LOCALE}_logcat.txt"
done

# Reset app locale to system default
adb shell cmd locale set-app-locales "$APP_ID" --locales "" || true

adb logcat -d > maestro-artifacts/logcat.txt || true
if grep -E "FATAL EXCEPTION|AndroidRuntime.*${APP_ID}" maestro-artifacts/logcat.txt >/dev/null 2>&1; then
  echo "::error::Fatal runtime exception detected in logcat for ${APP_ID}!"
  grep -A 15 -E "FATAL EXCEPTION|AndroidRuntime.*${APP_ID}" maestro-artifacts/logcat.txt | head -n 40
  exit 1
fi

echo "=== Generating Contact Sheets ==="
if ! python3 -c "import PIL" 2>/dev/null; then
  sudo apt-get update -qq && sudo apt-get install -y -qq python3-pil
fi
python3 - <<'PY'
import glob, math, os
from PIL import Image, ImageDraw

def make_sheet(pattern, out_path, cols=5, thumb_w=320):
    files = sorted(glob.glob(pattern))
    if not files:
        print(f"No screenshots found for {pattern}")
        return
    sample = Image.open(files[0])
    thumb_h = int(thumb_w * (sample.height / sample.width))
    label_h = 28
    cell_h = thumb_h + label_h
    rows = math.ceil(len(files) / cols)
    sheet = Image.new("RGB", (cols * thumb_w, rows * cell_h), (24, 24, 28))
    draw = ImageDraw.Draw(sheet)
    for idx, f in enumerate(files):
        img = Image.open(f).convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        r, c = divmod(idx, cols)
        x, y = c * thumb_w, r * cell_h
        sheet.paste(img, (x, y + label_h))
        name = os.path.basename(f)
        draw.text((x + 8, y + 6), name[:38], fill=(240, 240, 240))
    sheet.save(out_path)
    print(f"Saved {out_path} ({len(files)} images)")

make_sheet("maestro-artifacts/buttons/*.png", "maestro-artifacts/buttons_contact_sheet.png", cols=5)
make_sheet("maestro-artifacts/i18n/*.png", "maestro-artifacts/i18n_contact_sheet.png", cols=4)
PY

exit $MAESTRO_EXIT
