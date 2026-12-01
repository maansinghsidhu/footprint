# Google Play listing

Everything the Play Console needs, ready to paste in. The screenshots in this
folder are 1080x1920, which is the 9:16 phone format Play asks for.

## App details

| Field | Value |
| --- | --- |
| App name | Footprint: Shoe Size & Measure |
| Package name | `app.footprint.size` |
| Default language | English (United Kingdom) |
| Category | Tools or Shopping (Tools suits it best) |
| Content rating | Everyone |
| Ads | None |
| In-app purchases | None |
| Target audience | 13+ |
| Contact email | `support@maani-apps.firebaseapp.com` |
| Privacy policy URL | `https://footprint-size.web.app/privacy.html` |

## Short description

80 characters is the limit.

```
Convert US/UK/EU/BR/JP shoe sizes, compare 126 brands & measure feet by camera.
```

## Full description

```
Most size converters take a US 9 and give you a European 42. That is not a
conversion. It is a guess about what a US 9 means, and the guess is different
in every brand and in every country, because the scales are not the same size:
the European scale moves in halves, the American and British ones in thirds of
an inch, and they do not line up with each other.

Footprint converts a size into the length of foot it fits, and reads that
length in every other scale. When one size covers more than one size in
another scale, it says so instead of picking one.

What it does
• Every system: United States, United Kingdom, European, centimetres,
  inches, Brazil and Japan.
• Every person: men, women, children and unisex, each on the scales that are
  used for them. The children's scale is the one a Brannock device measures,
  and the one the shops write, which are not the same numbering.
• The length of foot as well as the size. Type a size, or type the length of
  the foot, and get the same answer either way.
• The range, not just the number. A size fits a stretch of foot, and the app
  shows the stretch, in centimetres and in inches.
• The brands' own charts. 126 brands are known, and 38 of them have the
  chart the brand itself publishes, read from the brand's own size page, with
  the address it came from and the day it was read. The rest use the market
  table, and the app says which one it is using, every time.
• The same size in every brand. One foot, every brand's answer, and the
  disagreements called out. That is the whole point of the app.
• Measure a foot from a photograph. Put a bank card beside it on a piece of
  paper, take the picture, and the app measures the foot to about a
  millimetre. The heel and the toe are marks on the picture that can be
  moved by hand, because a finger is surer than any algorithm.
• The people in your household. Their two feet, and the sizes they wear, with
  a photograph of the label kept beside it. That is the question a person
  actually has when the 9 in one shop does not fit the 9 in another.

Everything runs on the phone. The charts are in the app and the calculation
runs on the device, so it works with no account and no signal. The picture
is never sent anywhere, and no photograph of your feet ever leaves the phone.

Every number the app gives comes from a rule, and the tables are worked out
from the rules, so a table and the rule it came from cannot disagree. The
European scale is one and a half times the centimetres plus two. The British
and American scales are a third of an inch of foot from an offset. The
Japanese scale is the length of the foot in centimetres.

No account is needed. An account only syncs the people and the charts you
have added between devices.

Free to use.
```

## Release notes

```
First release.
• Convert a size to the United States, United Kingdom, European, Brazilian
  and Japanese scales, and to centimetres and inches.
• Men, women, children and unisex, each on the scales that are used for them.
• Convert from a size or from the length of the foot, and get the same answer
  either way.
• The brands' own charts, with the address they were read from and the date.
• One foot in every brand, with the disagreements called out.
• Measure a foot from a photograph, with a bank card for the scale.
• The people in your household, with their sizes and a photo of the label.
• Works with no signal, and no photograph ever leaves the phone.
```

## Before you can publish

1. **Privacy policy.** Play wants a URL that anyone can read. The policy is in
   `store/play/privacy.html` and mirrored at `public/privacy.html`, so deploying
   Firebase Hosting serves it at `https://footprint-size.web.app/privacy.html`.
2. **Data safety form.** Play asks what the app collects and what it shares.
   For this app: the account email address and the name you type are stored in
   Firebase, and the people and custom charts you add (including optional
   shrunk shoe-label photos attached to them) are stored in your private
   Firebase user subcollections if you are signed in. **Foot measurement
   photographs on the Measure screen are never collected**: they are measured
   on the phone and never uploaded. Nothing is shared with anybody else and
   nothing is sold. Mark data as encrypted in transit (it is) and as deletable
   (the user can delete a person or a chart in the app, and can delete their
   account and all synced Firebase data directly from **Settings** -> **Account & Cloud Sync**
   via **Delete Account**).
3. **Content rating questionnaire.** Nobody under 13 is targeted, there is no
   user interaction that needs a rating, and there are no ads.
4. **App access.** All of it works without a sign in, so the credentials
   screen can be skipped. If you would rather provide a reviewer account,
   provision one with `tools/e2e-account.mjs` and paste its credentials only
   in Play Console App Access (never commit passwords to git).

## The reviewer account

Create or rotate the Play Console reviewer / E2E test account using the Admin SDK helper (do not commit the password to the repository):

```
node tools/e2e-account.mjs ensure reviewer@example.com <password>
node tools/e2e-account.mjs delete reviewer@example.com
```

## Uploading

The release bundle is built by `tools\build-android.cmd bundleRelease` and lands at
`android/app/build/outputs/bundle/release/app-release.aab`.

1. Play Console, your app, **Release**, **Testing**, **Create new release**.
2. Upload the `.aab`.
3. Play checks the certificate against the upload key you used. The upload
   certificate is the one in `android/keystore/footprint-release.keystore`.
   Its SHA-1 is `AA:4D:51:5F:7A:5D:BB:93:C6:9C:66:98:F9:94:71:5C:5A:13:F1:AB`
   and is already on the Android app in Firebase.
4. Fill in the release notes above.
5. Save, then send the release to testing.
