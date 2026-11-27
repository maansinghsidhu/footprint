# Footprint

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

The converter, the standards behind it and the camera are done and tested.
The brands' own charts are not built yet.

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

## The tests

The claim this app rests on is that it is right, so that claim is a test
rather than a promise.

```bash
npm install
npm run typecheck      # tsc, app and node projects
npm run lint           # ESLint
npm test               # 56 unit tests (vitest)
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
  lib/           the photo reader, the printed sheet, the history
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

Project `app3-57cc0` (number `766263655663`).

| | |
|---|---|
| Web app | `1:766263655663:web:05841dd135bec527196f1a` |
| Browser key | limited to the Firebase APIs this app calls, and to the origins it is served from |
| Hosting | `https://app3-57cc0.web.app` |
| Firestore | `nam5` |

There are no Cloud Functions and no bill. Everything the app does runs on
the device, and the only thing in the project that costs anything is a
login.

The service account key in `Downloads` is what the command line
authenticates with, so there is no browser sign-in to do:

```bash
$env:GOOGLE_APPLICATION_CREDENTIALS = "path\to\app3-57cc0-firebase-adminsdk-fbsvc-1627444441.json"
npm run deploy:hosting
node tools/deploy-rules.mjs
```

The project is set up by `node tools/setup-project.mjs`, which turns the
services on, registers the web app and makes the browser key.

Signing in with an email address is off in the project at the moment, which
is one click in the Firebase console under Authentication. The app works
without an account either way.

## What is not built yet

The brand charts, the saved profiles and the Android app.

The brand charts are what turn a size into something that can be ordered:
a US 9 is not one size, and the brands cut their lasts differently. Each
chart carries the source and the day it was read, and where a brand's table
cannot be read the chart is made from the standard and says so.

The saved profiles are for the feet of a whole household, each with its own
left and right, kept on the device and in the cloud when there is an
account to keep them in. The measurements taken with the camera are kept on
the device already.

The Android app is the same code in a webview, with the camera permission
and the rest.
