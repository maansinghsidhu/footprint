# Footprint

> **Languages:** English | [Español](docs/i18n/README.es.md) | [Português (Brasil)](docs/i18n/README.pt-BR.md) | [Français](docs/i18n/README.fr.md) | [Deutsch](docs/i18n/README.de.md) | [Italiano](docs/i18n/README.it.md) | [日本語](docs/i18n/README.ja.md) | [한국어](docs/i18n/README.ko.md) | [简体中文](docs/i18n/README.zh-CN.md) | [हिन्दी](docs/i18n/README.hi.md) | [Bahasa Indonesia](docs/i18n/README.id.md) | [Türkçe](docs/i18n/README.tr.md) | [العربية](docs/i18n/README.ar.md)

A shoe size converter that works in millimetres of foot, and knows that a
size is not one thing.

Most converters take a US 9 and give you a European 42. That is not a
conversion. It is a guess about what a US 9 means, and the guess is
different in every brand and in every country, because the scales are not
the same size: the European scale moves in halves, the American and British
ones in thirds of an inch, and they do not line up with each other.

So this one converts a size into the length of foot it fits, and reads that
length in every other scale. When one size covers more than one size in
another scale, it says so instead of picking one.

## What it does so far

The converter, the standards behind it, the camera and the brands' own charts
are done and tested.

- **Every person.** Men, women, children and unisex, each on the scales
  that are used for them. The children's scale is the one a Brannock device
  measures, and the one the shops write, which are not the same numbering.
- **Every system.** United States, United Kingdom, European, centimetres,
  inches, Brazil and Japan.
- **The length of foot as well as the size.** Type a size, or type the
  length of the foot, and get the same answer either way.
- **The camera measures a foot.** A picture of a foot on paper, with a bank
  card beside it for the scale, measured on the phone to about a
  millimetre. The heel and the toe are marks on the picture that can be
  moved by hand, because a finger is surer than any algorithm.
- **The brands' own charts.** 126 brands are known, and 38 of them have the
  chart the brand itself publishes, read from the brand's own size page, with
  the address it came from and the day it was read. The rest use the market
  table, and the app says which one it is using, every time.
- **The same size in every brand.** One foot, every brand's answer, and the
  disagreements called out. That is the whole point of the app.
- **The range, not just the number.** A size fits a stretch of foot, and the
  app shows the stretch, in centimetres and in inches.
- **Nothing leaves the phone.** The charts are in the app and the
  calculation runs on the device, so it works with no account and no signal.
  The picture is never sent anywhere either.

## The difference this makes

A foot of 27.0 cm, on the standard scales:

| | |
|---|---|
| United States | 9.5 |
| United Kingdom | 8.5 |
| European | 42.5 |
| Brazil | 40.5 |
| Japan | 27.0 |

Now the same size, asked the other way round. A European 42 fits a foot from
26.0 cm to 26.3 cm, and over that stretch the American size goes from 8.5
to 9. The app says that rather than picking one of them, because a
converter that quietly picks one is a converter that is wrong half the time.

## The scales

Every number in the app comes from a rule, and the tables are worked out
from the rules, so a table and the rule it came from cannot disagree.

| Scale | The rule | Check |
|---|---|---|
| European (ISO 9235) | one and a half times the centimetres, plus two | 270 mm is 42.5 |
| British and American (Brannock) | a third of an inch of foot, from an offset | 270.93 mm is UK 9 |
| Japanese (Mondopoint, ISO 2816) | the length of the foot in centimetres | 27.0 cm is 27.0 |
| Brazilian | the European scale less two | 27.0 cm is 40.5 |

The American and British scales differ only by where they start, which is
why a United States 9 and a United Kingdom 8 are the same foot.

The rules are checked against the tables in the "Shoe size" article of
Wikipedia, which follow the same standards, and the check is a test.

## The camera

A photograph of a foot is three problems wearing one coat, and each is
dealt with on its own.

**The scale.** A card is 85.60 by 53.98 millimetres, in every country,
because the banks agreed on it. Put it on the paper next to the foot and
the picture has a ruler in it.

**The angle.** The camera was not straight down, so the card is a
quadrilateral in the picture and a rectangle in the world. Four corners and
a homography put the picture flat, and from that point on everything is in
millimetres. The card's edges are found to a fraction of a pixel, because
an edge that is a pixel out is a scale that is a per cent out, which is
two and a half millimetres on a foot.

**The foot.** The paper is whatever colour it is in the picture, so the app
learns the paper's colour from the band around the card and then looks for
what is a different colour from it. The comparison is on colour and not on
brightness, because the shadow a foot casts is the same colour as the foot
and only darker, and a shadow that counted as a foot would make every
measurement too long.

Then the marks. The app puts the heel and the toe on the picture and the
user can move them, because a finger on a picture is surer than any
algorithm, and the length is worked out again with every move.

| | |
|---|---|
| The card found, the marks left alone | within about 3 millimetres |
| The card found, the marks checked | within about 1 to 2 millimetres |
| The printed sheet | within about 1 millimetre |
| A tape measure | within about 1 millimetre, and simpler |

The app says how sure it is and why, and it says a tape measure is still
the most accurate way there is.

All of it runs on the phone. There is no model to download, no picture
uploaded, and nothing to pay for.

## The printed sheet

The precise route is a sheet of paper the app makes: a grid every ten
millimetres, a line to put the heel against, and four black marks in the
corners. The marks are what the camera measures against, because a black
square on white paper is easy to find, and their positions are known to
the millimetre. The grid is for measuring by hand: stand on the sheet, mark
where the longest toe ends, and read the number.

## The brands

A US 9 is not one size. Nike, adidas and New Balance cut their lasts
differently, and the same number on two brands can be a centimetre of foot
apart.

So the app holds the charts the brands publish. There is no browser in the
app and there is not going to be one, so the charts come from two places
that can be read with a plain request:

- **The brands' own charts**, transcribed from the brands' own size pages
  by the [Stride project](https://github.com/274335390/stride-metric),
  which is MIT licensed. Every chart carries the brand's own address, the
  day it was read, and what every one of its columns means. Thirty charts
  for nine brands, covering the men, the women and the children.
- **The market table**, from Zappos's published size charts: the conversion
  table the shops use, and the base every brand's chart is close to.

The brands that have a chart of their own are the ones where the answer can
differ. The rest use the market table, and the app says so on the answer
rather than passing it off as the brand's own.

**The comparison** is the point of all of it: one foot, every brand's
answer, and the disagreements named.

**Adding a chart.** A brand publishes its chart on its own website, so the
person who knows it can put it in: the sizes, the address it came from,
and a photograph of the label if they have one. The chart is kept on the
phone and used for that brand from then on.

```
tools/
  fetch-brand-charts.mjs   fetches the brand charts and the market table
```

The files are checked in. The app never fetches a chart at run time, so it
works with no signal and a chart cannot change under the user's feet.

## The tests

The claim this app rests on is that it is right, so that claim is a test
rather than a promise.

```bash
npm install
npm run typecheck      # tsc, app and node projects
npm run lint           # ESLint
npm test               # 77 unit tests (vitest)
npm run e2e            # the built app, in a browser (Playwright)
```

The known answers are the ones worked out by hand:

| A foot of | is |
|---|---|
| 8 1/3 inches | UK 2, US 3, US women's 4 |
| 10 1/3 inches | UK 8, US 9, US women's 10 |
| 10 2/3 inches | UK 9, US 10, EU 42.5 |
| 12 inches | UK 13, US 14, EU 47.5 |

And then the property sweep: a thousand random feet on every chart, with
the seed fixed so a failure can be reproduced. Two rules have to hold every
time. A bigger foot never gets a smaller size, and a size never covers a
length of foot that is far from its own.

The measuring has its own proofs. The pictures the tests measure are drawn
rather than taken, so the answer is known to the millimetre: a foot of
270 millimetres comes back as 270, and the card is found to within a
pixel. The worn-out cases are tested too: a picture with no card in it, a
card turned well over, a foot that runs off the edge of the picture, and a
noisy picture. Each of them has to make the app less sure, not more.

The end-to-end suite runs against the built app and the deployed one, on a
desktop and on a phone, and takes the pictures that are in `e2e/screenshots`.

## Where the code is

```
src/
  engine/        the calculation. No React, no Firebase.
    units.ts     millimetres, and nothing else
    standards.ts the rules of every scale
    charts.ts    the tables, worked out from the rules
    convert.ts   size to foot length to size
    market.ts    the market table, the one the shops use
    profiles.ts  the people, their feet and the sizes they wear
    brands/      the brands' own charts, and the list of brands
  vision/        the measuring. No React, no Firebase, no canvas.
    pixels.ts    brightness, edges, colour
    regions.ts   the parts of a picture, and moving their edges
    contour.ts   the outline of a shape, and the shape it fills
    geometry.ts  the smallest rectangle, the long axis, the lines
    homography.ts putting a photograph flat, in millimetres
    detect.ts    finding the bank card, and the marks on the sheet
    segment.ts   telling a foot from a sheet of paper
    measure.ts   the whole of it, photograph to length of foot
    synthetic.ts pictures for the tests, drawn rather than taken
  lib/           the photo reader, the printed sheet, the history, the people
  pages/         the screens
  components/    the pieces the screens are made of
  state/         what the converter is showing
  auth/          who is signed in
tools/           the scripts that set the project up and read the standards
```

The engine and the vision know nothing about React or Firebase, which is
why they are the parts with the most tests. The vision works on a plain
buffer of pixels, so the tests can draw a picture and measure it without a
browser at all.

## Firebase

Project `maani-apps` (number `873321321204`). It is shared with Fence Planner
Pro and Tile Planner Pro, and this app has its own resources inside it.

| | |
|---|---|
| Hosting site | `footprint-size` — https://footprint-size.web.app |
| Firestore database | `footprint` |
| Auth tenant | `footprint-size-bfe7d` |
| Web app | `1:873321321204:web:0901e4e7275522d321c4a1` |
| Browser key | limited to the Firebase APIs this app calls, and to the origins it is served from |

There are no Cloud Functions and no bill for this app. Everything it does
runs on the device, and the only thing that costs anything is a login.

The tenant is what gives this app its own accounts. A user made in Fence
Planner Pro is not a user here, and the rules refuse a token from another
tenant even if it somehow reached this database.

The service account key in `Downloads` is what the command line
authenticates with, so there is no browser sign-in to do:

```bash
$env:GOOGLE_APPLICATION_CREDENTIALS = "path\to\maani-apps-firebase-adminsdk-fbsvc.json"
npm run deploy:hosting
node tools/deploy-rules.mjs
```

The browser key is made by `node tools/setup-browser-keys.mjs`, and the
tenant by `node tools/setup-tenants.mjs`. Signing in with an email address
and a password is switched on for the tenant, so the account page works.

## The emulators

The local suite runs the whole thing without touching the project:

```bash
npm run emulators
```

| | |
|---|---|
| Authentication | 127.0.0.1:9099 |
| Firestore | 127.0.0.1:8080 |
| Hosting | 127.0.0.1:5000 |
| The UI | 127.0.0.1:4000 |

The emulators need Java 21 or newer, and this machine has a Java 17 first
on the path, so `tools/emulators.cmd` puts the right one in front before it
starts anything. Point the app at the emulators with `VITE_USE_EMULATORS=1`
in `.env`, which is wired up in `src/play/firebase.ts` and `src/foss/`.

## The people

A profile for everyone in the household: their two feet, and the sizes they
wear.

- **The feet.** The camera measures them, and the measuring screen asks
  whose foot it just measured. The size is worked out from the longer foot,
  because a shoe is fitted to that one.
- **The sizes they wear.** The size is read off the label in the shoe, with
  a photograph of the label kept beside it, so the app can say what that
  size is in every other brand. That is the question a person actually has
  when the 9 in one shop does not fit the 9 in another.
- **On the phone first.** The list is kept on the device and, for a signed-in
  account, in the cloud. The two are merged and the copy saved most recently
  wins, so switching phones never throws work away.
- **The photographs are made small.** A label photograph is shrunk to six
  hundred and forty pixels before it is stored, and six of them are kept per
  person, so a document stays well inside Firestore's megabyte.

There are no Cloud Functions: the client writes straight to Firestore, which
the rules allow, so there is still no bill.

The profiles are written as a **Pro** feature in `src/lib/entitlements.ts`,
and everything is still free in that file today.

## The Android app

The same code, in an app on a phone. The camera is the point of it: a
photograph of a foot, measured on the phone, with the picture never leaving
it.

| | |
|---|---|
| Package | `app.footprint.size` |
| Name on the phone | Footprint |
| Versions | Android 6 and later (minSdk 23), target 35 |
| Permissions | the internet, and nothing else |

The camera needs **no permission**, because the file input hands off to the
system camera app and the picture comes back. The back button walks back
through the screens before it leaves the app.

```bash
npm run android:sync       # the web build, copied into the Android project
npm run android:build      # the signed release APK
npm run android:bundle     # the release bundle for the Play Console
npm run android:distribute # the APK to App Distribution
npm run android:icons      # the launcher icons and the splash
```

The build needs Java 21 and the Android SDK, and this machine has a Java
17 first on the path, so `tools/build-android.cmd` puts the right one in
front before it starts.

The launcher icon is the foot, drawn by `tools/make_android_icons.py` in
the same colours as the web icon.

**A bundle for the Play Console is not the same as an APK for a phone.**
The bundle needs the project linked to a Play developer account, and the
project is not, so what goes to App Distribution is the signed APK. It is
the same code and the same key.

## Tiers, Settings, and Flavors

- **Free vs Pro Tiers:** Managed via `src/lib/entitlements.ts`, supporting Free offline usage and Pro cloud sync/profiles.
- **Settings Hub & Account Sync:** Found under **Settings -> Account & Cloud Sync**, featuring account creation, cloud sync, offline-first local JSON backup/restore, and **Delete Account** with re-authentication.
- **Dual Flavors (`foss` and `play`):** Complete separation of FOSS (tracker-free) and Play builds, complete with Fastlane metadata and store assets.
