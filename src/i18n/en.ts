export const en = {
  // App shell & navigation
  appName: 'Footprint',
  appTagline: 'Brannock Ledger',
  appSrHeading: 'Footprint, a shoe size converter',
  mainNavigation: 'Main navigation',
  mobileNavigation: 'Mobile navigation',
  navConvert: 'Convert',
  navMeasure: 'Measure',
  navCharts: 'Charts',
  navCompare: 'Compare',
  navPeople: 'People',
  navHelp: 'Help',
  navSettings: 'Settings',
  pageTitleConvert: 'Convert a size',
  pageTitleMeasure: 'Measure a foot',
  pageTitleCharts: 'Size charts',
  pageTitleMatrix: 'Compare the brands',
  pageTitlePeople: 'The people',
  pageTitleAccount: 'Settings',
  pageTitleAuth: 'Account sign in',
  pageTitleSubscription: 'Subscription & plan',
  pageTitleHelp: 'Help',
  freePlanBadge: 'Free Plan',
  manageSubscriptionTitle: 'Manage subscription',

  // Categories & size systems
  categoryMen: 'Men',
  categoryWomen: 'Women',
  categoryKids: 'Children',
  categoryUnisex: 'Unisex',
  systemUs: 'United States',
  systemUk: 'United Kingdom',
  systemEu: 'European',
  systemBr: 'Brazil',
  systemJp: 'Japan',
  systemCmName: 'Centimetres of foot length',
  systemInName: 'Inches of foot length',
  systemJpName: 'Japanese (Mondopoint)',
  unitCmShort: 'cm',
  unitInShort: 'in',
  lengthRangePattern: '{min} to {max} {unit}',

  // Convert page
  convertWhoTitle: 'Who is it for',
  convertSizesFor: 'Sizes for',
  convertTheChart: 'The chart',
  convertWhatKnowTitle: 'What do you know',
  convertIKnow: 'I know',
  convertModeSize: 'My size',
  convertModeFoot: 'My foot length',
  convertSizeIsIn: 'The size is in',
  convertTheSize: 'The size',
  convertSizePlaceholder: '9, 9.5, 42 2/3, 12Y',
  convertFootLengthIn: 'The length of the foot, in inches',
  convertFootLengthCm: 'The length of the foot, in centimetres',
  convertSockHintIn:
    'Measure the foot from the heel to the longest toe, with weight on the foot, and add 0.2 in for the sock.',
  convertSockHintCm:
    'Measure the foot from the heel to the longest toe, with weight on the foot, and add half a centimetre for the sock.',
  convertYourSizeTitle: 'Your size',
  convertNearestBadge: 'nearest on this chart',
  convertLengthOfFoot: 'Length of foot',
  convertWorthKnowingTitle: 'Worth knowing',
  convertWhereFromTitle: 'Where this comes from',
  convertSourceStandard:
    'The standard scales: ISO 9235 for Europe, ISO 2816 for Japan, and the Brannock scales for the United States and the United Kingdom.',
  convertSourceMarket:
    'The market table: the conversion table the shops use, published by Zappos. Most brands follow it closely, and the ones with a chart of their own are the ones that differ.',
  convertSourceBrand: "{brand}'s own size chart, read from the brand's own size page.",
  convertCheckedOn: 'Checked on {date}.',
  convertEmptyPrompt: 'Give a size or a length of foot and the answer appears here.',

  // Measure page
  measureStep1Title: '1. Set the foot up',
  measureTipPaper: 'Put a sheet of paper on a flat floor and stand on it.',
  measureTipCard: 'Put a bank card on the paper next to the foot, flat, not touching it.',
  measureTipSocks:
    'Wear the socks you would wear with the shoes, and stand with your weight on the foot. A foot is longer when you stand on it.',
  measureTipAngle:
    'Take the picture straight down, with the whole foot and the whole card in it.',
  measureWhichFoot: 'Which foot',
  measureFootLeft: 'Left',
  measureFootRight: 'Right',
  measurePrintSheet: 'Print the calibration sheet',
  measurePrintSheetHint:
    'The sheet has a grid and four black marks. The marks are what the camera measures against, and the grid is for measuring by hand.',
  measurePrintSheetDone: 'Calibration sheet PDF generated.',
  measureStep2Title: '2. Take the picture',
  measureReadingPicture: 'Reading the picture...',
  measureTakeAnother: 'Take another picture',
  measureTakeOrChoose: 'Take or choose a picture',
  measurePrivacyNote: 'The picture is measured on the phone and is never sent anywhere.',
  measureByHandTitle: 'By hand instead',
  measureStep3Title: '3. Check the marks',
  measureConfidenceBadge: '{level} confidence',
  confidenceHigh: 'high',
  confidenceMedium: 'medium',
  confidenceLow: 'low',
  measureMarksHelp:
    'The red mark is the heel and the green one is the longest toe. Drag them if they are in the wrong place. The blue corners are the card, and they can be moved too.',
  measureLengthLabel: 'Length of the foot',
  measureWidthLabel: 'Width at the ball',
  measureUseBtn: 'Use this measurement',
  measureSaveToLabel: 'Or keep it for somebody',
  measureSelectPersonPlaceholder: 'Somebody in the household',
  measureKeepItBtn: 'Keep it',
  measureNoticedTitle: 'What the app noticed',
  measureEmptyHelp:
    'Take a picture and the foot is measured on it. The picture stays on the phone.',
  measureHistoryTitle: 'Measured before',
  measureForgetAll: 'Forget them',
  measureFootUnknown: 'A foot',
  measureFootSpecific: 'The {foot} foot',
  measureAccuracyTitle: 'How accurate is this',
  measureAccuracyP1:
    'With the card found and the marks checked, the measurement is within about a millimetre or two. With the marks left alone it can be three millimetres out, and the app says how sure it is.',
  measureAccuracyP2:
    'The chart it will use: {chart}. A tape measure is still the most accurate way there is, and the app says so too.',
  measureBothFeetSummary: 'The left foot is {left} and the right is {right}.',
  measureBothFeetLonger:
    'A shoe is fitted to the longer foot, so the sizes are worked out from the {longer} one.',
  measureBothFeetDiff:
    'The two feet are more than two millimetres apart, which is worth mentioning to whoever fits the shoes.',
  measureErrFootNotFound:
    'The foot could not be found in that picture. Check the marks below, or take the picture again with more light.',
  measureErrFallbackRef:
    'The reference could not be found automatically. Drag the four blue corners onto the card, then check the foot marks.',
  measureErrReadFailed: 'That photograph could not be read.',
  measureDiagramAria: 'A sheet of paper with a foot on it and a bank card beside it',
  measureDiagramFoot: 'the foot, with the heel at the edge',
  measureDiagramCard: 'a bank card',
  photoOverlayAlt: 'The photograph of the foot',
  photoOverlayCornerAria: 'Move this corner of the reference',
  photoOverlayHeelAria: 'Move the heel',
  photoOverlayToeAria: 'Move the longest toe',

  // Charts page
  chartsTitle: 'The charts',
  chartsSummaryBadge: '{total} brands, {own} with their own chart',
  chartsIntro1:
    'A size is not one size. The brands cut their lasts differently, and the same number on two brands can be a centimetre of foot apart.',
  chartsIntro2:
    "{own} of the {total} brands have their own chart in the app, read from the brand's own size page, with the address it came from and the day it was read. The rest use the market table, which is the conversion table the shops use and which most brands follow closely. The app says which one it is using, every time.",
  chartsCompareBtn: 'Compare all brands side by side',
  chartsBrandsTitle: 'The brands',
  chartsSearchPlaceholder: 'Find a brand',
  chartsBrandOwn: "The brand's own chart",
  chartsMarketTable: 'The market table',
  chartsUseBtn: 'Use',
  chartsProBtn: 'Pro',
  chartsNoBrandMatch: 'No brand in this pack by that name.',
  chartsFreeGateText:
    'On the Free plan, standard scales and the Everyday pack stay unlocked; specialty brand packs are included in Footprint Pro.',
  chartsViewProPlans: 'View Pro Plans',
  chartsSourcesTitle: 'Where the numbers come from',
  chartsReadOn: 'Read on {date}',
  chartsSourcesAttribution:
    "The brand charts were transcribed from the brands' own size pages by the Stride project, which is MIT licensed. The market table is published by Zappos.",
  userChartsTitle: 'Add a chart of your own',
  userChartsProGate: 'Adding custom brand charts requires Footprint Pro.',
  userChartsErrBrand: 'The chart needs a name for the brand.',
  userChartsErrRows: 'None of those rows could be read. Try "US 9 / EU 42.5 / UK 8".',
  userChartsAddedPartial: 'Added, with {count} {rowWord} that could not be read.',
  userChartsRowSingular: 'row',
  userChartsRowPlural: 'rows',
  userChartsAdded: 'Added.',
  userChartsIntro:
    "Every brand publishes its size chart on its own website. If you know a brand's chart, you can put it in here, and it will be used for that brand from then on.",
  userChartsBrandLabel: 'The brand',
  userChartsBrandPlaceholder: 'Timberland',
  userChartsWhoFor: 'Who it is for',
  userChartsSizesLabel: 'The sizes, one per line',
  userChartsSizesHint:
    'Write the systems the way the brand writes them. A length of foot can be added as "27 cm".',
  userChartsSourceLabel: 'Where it came from',
  userChartsPhotoLabel: 'A photograph of the label, if you have one',
  userChartsPhotoChange: 'Change the photograph',
  userChartsPhotoAdd: 'Add a photograph',
  userChartsPhotoAdded: 'Photograph added.',
  userChartsAddBtn: 'Add the chart',
  userChartsNoSource: 'No address given',
  userChartsForgetBtn: 'Forget',

  // Matrix page
  matrixTitle: 'Your size in every brand',
  matrixProGate:
    'Comparing your foot length across all 38 brand-specific size charts is included in Footprint Pro.',
  matrixSizesBadge: '{count} sizes',
  matrixDisagreeWarning:
    'The brands do not agree on this size. {count} different sizes come out of one foot, and the brands below say which.',
  matrixAllAgree: 'Every brand with a chart in the app says the same size for this foot.',
  matrixWhatBrandsSay: 'What each brand says',
  matrixColBrand: 'Brand',
  matrixColUs: 'US',
  matrixColUk: 'UK',
  matrixColEu: 'EU',
  matrixColFoot: 'Foot',
  matrixAndUp: '{length} and up',
  matrixFooter:
    "The brands' own charts, each read from the brand's own size page. The chart being used right now is {chart}.",

  // People page
  peopleTitle: 'The people',
  peopleSyncError: 'Not syncing',
  peopleSyncing: 'Syncing',
  peopleSynced: 'Synced',
  peopleOnPhone: 'On this phone',
  peopleIntro:
    'Keep a profile for everyone whose feet you measure. Their sizes are kept with the photograph of the label they came from, so the app can tell you what that size is in every other brand.',
  peopleProGate:
    'Saved people profiles and household label photos are included in Footprint Pro. Everything else stays unlocked.',
  peopleNamePlaceholder: 'A name',
  peopleAddBtn: 'Add',
  peopleEmpty: 'Nobody yet. Add a name above, and measure a foot into it.',
  peopleCloseBtn: 'Close',
  peopleOpenBtn: 'Open',
  peopleLeftFoot: 'The left foot',
  peopleRightFoot: 'The right foot',
  peopleDecidingFoot: 'The size is worked out from the longer foot, which is {length}.',
  peopleLabelAlt: 'The label for {brand}',
  peopleSizeInBrand: '{system} in {brand}',
  peopleForgetPerson: 'Forget this person',
  peopleWidthWide: '{width} wide',
  peopleWidthNotMeasured: 'width not measured',
  peopleMeasuredDate: ', measured {date}',
  peopleNotMeasuredYet: 'Not measured yet.',
  peopleSizeTheyWear: 'A size they wear',
  peopleBrandPlaceholder: 'The brand',
  peopleSizePlaceholder: 'The size',
  peoplePhotoChange: 'Change the photograph',
  peoplePhotoTake: 'Photograph the label',
  peoplePhotoAlt: 'The label',
  peoplePhotoShrinking: 'Making the photograph smaller...',
  peopleAddSizeBtn: 'Add the size',
  peopleBrandChartHint:
    "{brand}'s chart is in the app, so this size can be compared with the others.",

  // Help page
  helpMeaningTitle: 'What the sizes mean',
  helpMeaningP1:
    'A shoe size is a length of foot written in a scale, and the scales are not the same size. That is the whole difficulty. The European scale moves in halves, the American and British ones in thirds of an inch, and they do not line up.',
  helpMeaningP2:
    'So the app does not convert a US size into a European one. It converts a size into the length of foot it fits, and then reads that length in every other scale. When one size covers more than one size in another scale, the app says so instead of picking one.',
  helpMeaningP3:
    'Brazil uses the European scale less two. Japan uses the Mondopoint standard, which is the length of the foot in millimetres, written in centimetres.',
  helpNumbersTitle: 'Where the numbers come from',
  helpNumbersP2:
    'The rules are in the code and the tables are worked out from them, so a table and the rule it came from cannot disagree. The known answers are in the tests: a foot of 270.93 mm is UK 9, US 10 and EU 42.5, and a foot of 262.47 mm is UK 8 and US 9.',
  helpNumbersP3:
    "The 38 brand-specific charts carry the brand's own address and the day they were read; the remaining brands use the published market table.",
  helpMeasureTitle: 'How to measure a foot',
  helpMeasureP1:
    'Stand on paper with the heel against the edge, mark the longest toe, and measure the gap. Wear the socks you would wear with the shoes, stand with your weight on the foot, and measure both feet and use the longer one.',
  helpMeasureP2:
    'A foot is longer when you stand on it than when you sit down, which is why the number on a shoe is measured that way.',
  helpNotDoTitle: 'What this app does not do',
  helpNotDoP1:
    'It does not tell you whether a shoe fits. Width matters as much as length, and only the shoe itself can say. It does not read the size out of a shoe. And the charts are a guide: brands change their lasts, and a size in a chart is a range rather than a promise.',
  helpNotDoP2:
    'Nothing about a foot leaves the phone. There is no account needed, and the app works with no signal.',

  // Account & Settings page
  settingsAccountStorageTitle: 'Account & Storage',
  settingsFossBadge: '100% Offline',
  settingsFossDesc:
    'This FOSS edition runs completely offline with zero cloud accounts, zero Firebase, and zero telemetry. Use Export / Import Backup below to move saved people and custom charts between devices.',
  settingsAccountSyncTitle: 'Account & Cloud Sync',
  settingsCheckingAccount: 'Checking account status...',
  settingsSyncBadgeSyncing: 'Syncing',
  settingsSyncBadgeOffline: 'Offline',
  settingsSyncBadgeSynced: 'Synced',
  settingsDefaultMember: 'Footprint Member',
  settingsSyncPausedMsg:
    'Cloud sync is paused offline. All changes are safely saved on this device.',
  settingsLastSyncedAt: 'Last synced at {time}.',
  settingsSyncActiveMsg:
    'Saved on this device and synced to your private Footprint cloud store.',
  settingsSyncNowBtn: 'Sync Now',
  settingsSyncingBtn: 'Syncing...',
  settingsLogOutBtn: 'Log Out',
  settingsLogoutConfirmText:
    'Log out of this account? Your local measurements, household people, and custom charts stay safe on this device. Cloud sync will pause until you sign back in.',
  settingsLogoutConfirmYes: 'Yes, log out',
  settingsCancelBtn: 'Cancel',
  settingsDeleteAccountBtn: 'Delete Account',
  settingsDeleteStep1Title: 'Step 1 of 2: Permanent cloud deletion',
  settingsDeleteStep1Body:
    'Deleting your account permanently removes your cloud login, synced people profiles, and synced custom charts. On-device local data stays intact.',
  settingsContinueBtn: 'Continue',
  settingsDeleteStep2Title: 'Step 2 of 2: Final confirmation',
  settingsDeleteStep2Body:
    'This cannot be undone. Permanently delete your Footprint cloud account now?',
  settingsDeletePermanentlyBtn: 'Delete permanently',
  settingsDeletingBtn: 'Deleting...',
  settingsKeepAccountBtn: 'Keep account',
  settingsReauthTitle: 'Verify your sign-in before deleting',
  settingsReauthBody:
    'No cloud data has been deleted yet. Confirm your identity to finish deleting your account:',
  settingsReauthPasswordPlaceholder: 'Enter your password',
  settingsReauthPasswordBtn: 'Verify password & delete',
  settingsVerifyingBtn: 'Verifying...',
  settingsReauthGoogleBtn: 'Verify with Google & delete',
  settingsOfflineGuestBadge: 'Offline Guest',
  settingsGuestDesc:
    'Everything works without an account. Sign in optionally to back up household foot profiles, label photos, and custom brand charts across devices.',
  settingsSignInOpenBtn: 'Sign In / Create Account',
  settingsSavedPeopleBtn: 'Saved People',
  settingsSubscriptionTitle: 'Subscription & Plan',
  settingsPlanProName: 'Footprint Pro',
  settingsPlanFreeName: 'Footprint Free',
  settingsPlanProDesc:
    'You have access to all 6 brand packs (126 brands), the cross-brand comparison matrix, custom brand charts, and household people profiles.',
  settingsPlanFreeDesc:
    'Standard conversions, the Everyday brand pack, and camera foot measuring are unlocked. Upgrade to Pro for all 126 brands and household profiles.',
  settingsManagePlanBtn: 'Manage Plan & Compare',
  settingsPreferencesTitle: 'App Preferences',
  settingsThemeLabel: 'Theme',
  settingsThemeSystem: 'System',
  settingsThemeLight: 'Light',
  settingsThemeDark: 'Dark',
  settingsLanguageLabel: 'Language',
  settingsLanguageSystemDefault: 'System Default',
  settingsLanguageAutoTag: 'Auto',
  settingsLanguageHint: 'Applies to app menus, units, and Android app language.',
  settingsLengthUnitLabel: 'Foot length unit',
  settingsUnitCmOption: 'Centimetres (cm)',
  settingsUnitInOption: 'Inches (in)',
  settingsDefaultCategoryLabel: 'Default fit category',
  settingsHapticsLabel: 'Haptic feedback',
  settingsHapticsOn: 'On',
  settingsHapticsOff: 'Off',
  settingsDataPrivacyTitle: 'Data & Privacy',
  settingsDataPrivacyDesc:
    'Export an offline JSON backup of your saved people, custom brand charts, and measurement history, or restore from a previous backup.',
  settingsExportBackupBtn: 'Export Backup',
  settingsImportBackupBtn: 'Import Backup',
  settingsClearHistoryBtn: 'Clear Measurement History',
  settingsConfirmClearBtn: 'Confirm clear',
  settingsPrivacyPolicyLink: 'Privacy Policy',
  settingsTermsLink: 'Terms of Service',
  settingsAboutTitle: 'About & Growth',
  settingsAboutDesc:
    'Footprint converts sizes by true millimetre foot length across published ISO & Brannock standards and 126 brand charts.',
  settingsRatePlay: 'Rate on Google Play',
  settingsViewGithub: 'View on GitHub',
  settingsShareBtn: 'Share Footprint',
  settingsSendFeedbackBtn: 'Send Feedback',
  settingsLicensesBtn: 'Open-Source Licenses',
  settingsDevPreviewTitle: 'Developer & Plan Preview',
  settingsDevPreviewDesc:
    'Test Free and Pro feature gates directly on this device before Play Billing is enabled.',
  settingsActiveTierLabel: 'Active preview tier',
  settingsTierPro: 'Pro',
  settingsTierFree: 'Free',
  noticeCloudSyncFree:
    'Cloud sync is paused on the Free plan. Upgrade to Footprint Pro to sync across devices.',
  noticeSyncCompleted: 'Cloud sync completed.',
  noticeSyncFailed:
    'Unable to reach cloud sync right now. Local data stays safe on this device.',
  noticeSignedOut:
    'Signed out. Your local measurements, people, and charts remain on this device.',
  noticeAccountDeleted: 'Your account and all synced cloud data have been deleted.',
  noticeBackupExported: 'Local backup exported.',
  noticeBackupRestored:
    'Restored {profiles} profile(s) and {charts} custom chart(s).',
  noticeBackupFailed: 'Unable to import backup.',
  noticeShareText:
    'Footprint converts shoe sizes across US, UK, EU, BR & JP using true foot length and compares 126 brands offline.',
  noticeShareTitle: 'Footprint — Shoe Size Converter',
  noticeLinkCopied: 'App link copied to clipboard.',
  noticeShareFallback: 'Share Footprint: https://footprint-size.web.app',
  noticeHistoryCleared: 'Local measurement history cleared.',

  // Auth page
  authFossTitle: '100% Offline Edition',
  authFossBadge: 'FOSS Pure',
  authFossBody:
    'This FOSS build of Footprint has zero accounts, zero cloud services, zero analytics, and zero Google Play dependencies. All measurements, household people, and custom charts stay strictly on this device.',
  authManageLocalBackups: 'Manage Local Backups',
  authContinueConverter: 'Continue to Converter',
  authSignedInTitle: 'You are signed in',
  authCloudSyncReadyBadge: 'Cloud Sync Ready',
  authSignedInAs: 'Signed in as',
  authOpenSettingsSync: 'Open Settings & Sync',
  authBackToApp: 'Back to App',
  authErrInvalidEmail: 'Please enter a valid email address.',
  authResetSent: 'Password reset instructions have been sent to {email}.',
  authErrShortPassword: 'Password must be at least 6 characters.',
  authTitleSignup: 'Create your account',
  authTitleReset: 'Reset your password',
  authTitleSignin: 'Sign in to sync',
  authPreviewModeBadge: 'Preview Mode',
  authPreviewModeNotice:
    'Cloud sign-in is currently running in Local Preview mode. You can continue using all measurement and conversion features offline.',
  authContinueGoogle: 'Continue with Google',
  authOrWithEmail: 'or with email',
  authAccountMode: 'Account mode',
  authTabSignin: 'Sign in',
  authTabSignup: 'Create account',
  authDisplayNameLabel: 'Display name (optional)',
  authEmailLabel: 'Email address',
  authPasswordLabel: 'Password',
  authForgotPassword: 'Forgot password?',
  authPasswordPlaceholder: 'At least 6 characters',
  authHidePasswordAria: 'Hide password',
  authShowPasswordAria: 'Show password',
  authHideBtn: 'Hide',
  authShowBtn: 'Show',
  authWorkingBtn: 'Working...',
  authSendResetBtn: 'Send reset email',
  authBackToSigninBtn: 'Back to sign in',
  authContinueOfflineBtn: 'Continue offline (no account needed)',
  authOptionalBackupTitle: 'Optional cloud backup',
  authBackupBullet1:
    'Keep household people profiles, shoe-label photos, and custom brand charts synced across phones.',
  authBackupBullet2:
    'Foot measurement photographs never leave your phone — camera math runs 100% on device.',
  authBackupBullet3: 'Works offline anytime. Delete your account and cloud data in two taps.',

  // Subscription page
  subBackToSettings: '← Back to Settings',
  subYourPlanTitle: 'Your plan',
  subBadgeProActive: 'Pro Active',
  subPlanProSummary:
    'All 6 brand packs, the cross-brand comparison matrix, custom brand charts, and household people profiles are unlocked.',
  subPlanFreeSummary:
    'Core conversions, the Everyday brand pack, and on-device camera foot measurement are always free. Upgrade to unlock all 126 brands, cross-brand compare, custom charts, and household profiles.',
  subChoosePlanTitle: 'Choose a plan',
  subPlanMonthlyName: 'Monthly',
  subPlanMonthlyPeriod: 'per month',
  subPlanMonthlyNote: 'Cancel anytime in Google Play.',
  subPlanYearlyName: 'Annual',
  subPlanYearlyPeriod: 'per year',
  subPlanYearlyBadge: 'Save 44%',
  subPlanYearlyNote: 'Best value for year-round shoe shopping.',
  subPlanLifetimeName: 'Lifetime',
  subPlanLifetimePeriod: 'one-time',
  subPlanLifetimeBadge: 'No renewal',
  subPlanLifetimeNote: 'Unlock every brand pack and tool permanently.',
  subProUnlockedBtn: 'Pro Unlocked',
  subUnlockProBtn: 'Unlock Footprint Pro',
  subRestorePurchasesBtn: 'Restore Purchases',
  subManageSubscriptionBtn: 'Manage Subscription',
  subStatusFossUnlocked: 'Footprint Pro tools are unlocked on this device.',
  subStatusPlanActive: '{plan} features are active on this device.',
  subStatusRestored: 'Entitlements refreshed. Pro features are active on this device.',
  subComparisonTitle: 'Free vs Pro comparison',
  subColFeature: 'Feature',
  subColFree: 'Free',
  subColPro: 'Pro',
  subValIncluded: 'Included',
  subValEverydayOnly: 'Everyday only',
  subValAll6Packs: 'All 6 packs',
  subValLocked: 'Locked',
  subValUnlimited: 'Unlimited',
  subRow7Systems: '7 Size Systems (US, UK, EU, BR, JP, cm, in)',
  subRowCamera: 'Camera Foot Measurement & Calibration PDF',
  subRowEverydayPack: 'Everyday Brand Pack',
  subRowAllBrands: 'All 6 Brand Packs (126 brands, 38 verified)',
  subRowMatrix: 'Cross-Brand Side-by-Side Matrix',
  subRowCustomCharts: 'Custom Brand Charts & Label Photos',
  subRowHouseholdSync: 'Household People Profiles & Cloud Sync',

  // Legal modal & BrandMark
  legalCloseBtn: 'Close',
  legalLicensesTitle: 'Open-Source Licenses',
  legalPrivacyP1:
    'Footprint ({packageId}) is built offline-first. All size conversions, brand chart lookups, and camera foot measurements run directly on your device.',
  legalPrivacyP2: 'Foot photographs never leave your phone.',
  legalPrivacyP3:
    'Images captured on the Measure tab are processed locally in memory and are never uploaded or stored on any server.',
  legalPrivacyFoss:
    'This FOSS edition contains zero Firebase, zero Google Play Services, zero ads, and zero analytics. All saved people, custom charts, and preferences remain strictly on this device.',
  legalPrivacyPlay:
    "If you optionally sign in, only your email address, display name, saved household profiles (with any optional shoe-label photos you attach), and custom charts are synced to your private user record in Footprint's isolated database. You can delete your account and all cloud data anytime from Settings.",
  legalPrivacySupport: 'Support & privacy inquiries: {email}',
  legalTermsP1:
    'Footprint provides shoe size conversions based on published standards (ISO 9235, ISO 2816, and Brannock scales) and transcribed brand size charts as a sizing guide.',
  legalTermsP2:
    "Shoe fit also depends on width, volume, arch shape, and manufacturer last updates. Always verify final fit against the retailer's current guide when purchasing footwear.",
  legalTermsP3:
    'Pro subscriptions and lifetime unlocks are managed through Google Play and can be cancelled or restored via Google Play Subscriptions.',
  legalTermsContact: 'Contact: {email}',
  legalLicensesIntro: 'Footprint includes open-source software and open sizing datasets:',
  legalLicenseStride:
    'Brand size chart transcriptions — derived from the MIT-licensed Stride project dataset and published market conversion tables.',
  legalLicenseReact: 'React & React DOM — MIT License.',
  legalLicenseCapacitor: 'Capacitor Android Runtime — MIT License.',
  legalLicenseTailwind: 'Tailwind CSS — MIT License.',
  legalLicenseJsPdf:
    'jsPDF & jsPDF-AutoTable — MIT License (used offline for the printable calibration sheet).',
  brandHeroAriaFoss: 'Footprint Brannock caliper emblem for local-only storage',
  brandHeroAriaPlay: 'Footprint Brannock caliper emblem with optional cloud backup',
  brandHeroTitleFoss: 'ON-DEVICE LEDGER',
  brandHeroTitlePlay: 'BRANNOCK CLOUD SYNC',
  brandHeroSubtitleFoss: 'Zero trackers · Pure offline',
  brandHeroSubtitlePlay: '27.0 cm · US 9.5 · EU 42.5',
  proHeroTitle: 'Every brand last, measured to the millimetre',
  proHeroSubtitle:
    'Unlock all 6 brand packs (126 brands), cross-brand matrix comparisons, custom brand charts, and unlimited household profiles.',

  // Engine & Vision display mappings
  packAthletic: 'Athletic',
  packLifestyle: 'Sneakers and lifestyle',
  packKids: 'Children',
  packWork: 'Work and safety',
  packComfort: 'Comfort and sandals',
  packOutdoor: 'Outdoor',
  chartLabelStdMen: 'Standard - men',
  chartLabelStdWomen: 'Standard - women',
  chartLabelStdKidsBrannock: 'Standard - children (Brannock)',
  chartLabelStdKidsRetailY: 'Standard - children (retail sizes, 1Y to 13Y)',
  chartLabelStdKidsRetailNum: 'Standard - children (retail sizes, 1 to 6)',
  chartLabelStdUnisex: 'Standard - unisex',
  chartLabelMarketMen: 'The market table - men',
  chartLabelMarketWomen: 'The market table - women',
  chartLabelMarketKids: 'The market table - children',
  chartLabelMarketUnisex: 'The market table - unisex',
  chartBrandStandard: 'Standard',
  chartBrandMarket: 'The market table',
  chartSuffixBabiesToddlers: 'babies and toddlers',
  chartSuffixLittleChildren: 'little children',
  chartSuffixYouth: 'youth',
  standardSourceFull:
    'ISO 9235 (European), ISO 2816 (Japanese Mondopoint), Brannock scales (United States and United Kingdom)',

  // Dynamic engine notes
  noteNoSizeWithNearest: 'This chart has no {system} {label}. The nearest is {nearest}.',
  noteNoSize: 'This chart has no {system} {label}.',
  noteEuThirds:
    'The standard chart uses whole and half European sizes. Brands that use thirds, such as 42 2/3, are in the brand charts.',
  noteAlsoHas: 'This chart also has {alternatives}, which is a different size.',
  noteLongerRange:
    'This size covers a longer range of foot than the {other} scale does, so it is {start} at one end and {end} at the other.',
  noteTopOfSize:
    'Your foot is at the top of this size, so the next size up gives more room. That is the usual advice for a longer foot or a growing one.',
  noteKidsGrow:
    'Children grow. A size with a little room in it lasts longer than one that fits exactly today.',
  noteDoesNotCover: 'This chart does not cover a foot of {label} {unit}.',
  noteUnitCmLong: 'centimetres',
  noteUnitInLong: 'inches',
  noteStartsAt: 'This chart starts at {cm} cm, which is smaller than this foot.',
  noteStopsAt: 'This chart stops at {cm} cm, which is smaller than this foot.',

  // Dynamic vision reasons
  reasonClean: 'The reference and the foot were both found cleanly.',
  reasonRefFair: 'The reference was not found cleanly, so the scale may be a little out.',
  reasonRefPoor: 'The reference was not found well, so the scale cannot be trusted.',
  reasonNotFootShape: 'The shape that was found does not look much like a foot.',
  reasonFootSmall: 'The foot is small in the picture, so the marks are coarse.',
  reasonFlatLight: 'The light is flat, so the foot does not stand out from the paper.',
  reasonBadLength:
    'The length that came out is not a length of foot, so the picture is wrong.',
  reasonNotClear: 'The picture is not clear enough to be sure.',

  // Auth & backup errors
  errInvalidJson: 'That file is not valid JSON.',
  errUnrecognizedBackup: 'Backup file format is not recognized.',
  errNotFootprintBackup: 'This file is not a Footprint backup.',
  errGoogleCancelled: 'Google sign-in was cancelled.',
  errNoGoogleCred: 'No Google account is available on this device.',
  errAuthInvalidEmail: 'Please enter a valid email address.',
  errAuthWrongCreds: 'That email address and password do not match our records.',
  errAuthEmailInUse:
    'An account with that email address already exists. Try signing in instead.',
  errAuthWeakPassword: 'Please choose a password with at least 6 characters.',
  errAuthTooManyRequests: 'Too many attempts right now. Please wait a moment and try again.',
  errAuthRecentLogin:
    'For your security, please verify your sign-in before deleting your account.',
  errAuthPopupClosed: 'The sign-in window was closed before finishing.',
  errAuthPopupBlocked:
    'Pop-ups are blocked by your browser. Allow pop-ups for this site and try again.',
  errAuthOpNotAllowed: 'Email sign-in is not enabled for this build yet.',
  errAuthNetworkFailed: 'You appear to be offline. Check your connection and try again.',
} as const

export type MessageKey = keyof typeof en
export type Messages = Record<MessageKey, string>
