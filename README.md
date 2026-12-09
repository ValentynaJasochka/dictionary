# Vocafold

English flashcards with Ukrainian translations. Browse topic groups, study grammar, search the vocabulary, and add your own cards. Custom cards, study progress and hidden cards are saved locally: IndexedDB in the browser, SQLite in the Android build. No server is used.

## Local development

Run these commands from the project folder.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the locked dependencies. |
| `npm start` | Start the development server at [localhost:3000](http://localhost:3000). |
| `npm test -- --watchAll=false` | Run the automated tests once. |
| `npm run build` | Create the production bundle in `build`. |

## Language settings

`src/config/languages.js` defines independent interface (`en`), learning (`en`), and translation (`uk`) languages. Topic display labels are English; canonical topic IDs and browser-storage keys are unchanged. Ukrainian word translations and grammar teaching content remain learning material. There is no locale picker or i18n dependency.


## Local data and backups

The bundled vocabulary remains in `src/data/english-topics/*.json`. User data is separate. `src/storage` contains the storage adapters, validation, migration and repository; `UserDataProvider` opens the database before rendering the dictionary.

- Web: IndexedDB database `vocafold-user-data`, version 1, store `documents`.
- Native Capacitor: SQLite database `vocafold`, version 1, table `user_data`. A single versioned JSON document keeps custom cards, learned status and hidden cards in one atomic transaction. Data is limited to slightly less than 10 MB so it always fits a backup file.
- Saves update the visible state only after commit. Writes are serialized. Compare-and-swap guards reject stale writes from another window instead of overwriting them.
- On first launch, `dictionary.custom-words.v1`, `dictionary.learned-words.v1` and `dictionary.hidden-words.v1` are migrated from localStorage. Original keys are retained for recovery, but are never used as the current store after a successful database commit. A failed migration can be retried. Invalid source data blocks startup instead of being silently discarded.
- `schemaVersion` is independent of the app release number. Unsupported versions are rejected without resetting the database. Add an explicit migration when changing the document schema; never delete the database on app updates.
- Built-in cards now have committed IDs. Keep an existing ID when changing wording, translation, examples or moving a card. `scripts/stable-card-ids.cjs` and the vocabulary-generation scripts preserve known IDs. For ambiguous changes, carry the ID explicitly rather than generating a replacement. User-card UUIDs are retained through export and import. Progress and hidden status use IDs; old meaning-based keys are mapped during migration.

Use **Backup → Export backup** to save a JSON file. Use **Backup → Import backup** to inspect a file, then choose **Import and merge**. Validation and ID-conflict checks happen before the single atomic save. Reimporting the same file does not duplicate cards. Import combines learned and hidden flags, so an older backup can restore an older learned/hidden status. Conflicting versions of a card with the same ID are rejected rather than overwritten. Maximum backup size: 10 MB. Files are plain JSON and include the user's own card text.

Web export downloads a file. Android export opens the system Save dialog and writes the backup directly to the chosen document. A browser and an installed app have separate storage: export from the browser and import on the phone to transfer existing data. Uninstalling or clearing app/browser data requires restoration from an external backup.

## Android application

Android is the only mobile publication target. There is no iOS project.

| Setting | Value |
| --- | --- |
| App name | Vocafold |
| Application ID | `app.vocafold.android` |
| Version name | `package.json` (`1.0.0` initially) |
| Version code | `VOCAFOLD_VERSION_CODE`, default `1` |
| Minimum Android version | Android 7.0 / API 24 |
| Compile / target SDK | 36 |

Keep the application ID and upload signing key unchanged after publishing. Increment the version code for every Play upload. The app ID is configured for this project; availability and brand ownership must be checked before the first store listing.

### Build and install

Install Android Studio and Android SDK Platform 36 and Build Tools 36.1.0. Use JDK 21 (recommended). The build helper also detects the Android Studio runtime on Windows; the Gradle wrapper is pinned to 8.14.8 for current runtime compatibility. Set `JAVA_HOME` and `ANDROID_HOME` if your tools use other paths. Gradle is limited to one worker to reduce memory use.

| Command | Result |
| --- | --- |
| `npm ci` | Install the locked JavaScript dependencies |
| `npm run android:sync` | Build and copy the full offline web bundle; synchronize native plugins |
| `npm run android:assets` | Regenerate Android icons and splash images from the existing Vocafold brand |
| `npm run android:open` | Open the native project in Android Studio |
| `npm run android:apk` | Build an installable test APK in `releases/Vocafold-1.0.0-debug.apk` |
| `npm run android:bundle` | Build a signed release AAB after signing has been configured |

Transfer the debug APK to your Android phone and open it to install. If Android asks, allow installation for the app used to open this local APK. This debug APK is for testing; use a signed release bundle for Google Play. A debug install and a Play install normally have different signing keys: export a backup before uninstalling or switching between them.

Release signing is configured through the local, ignored `android/keystore.properties`. Start from `android/keystore.properties.example` and keep the real upload key outside source control. The build refuses to produce a release bundle without signing configuration. On PowerShell, set `$env:VOCAFOLD_VERSION_CODE='2'` (or the next release number) before building an update. App data is stored separately from the APK and is retained when an update with the same ID and signing key is installed.

### Native behavior

- Web content, fonts and vocabulary are bundled in the APK. There is no remote `server.url`. The merged manifest removes the INTERNET permission and disables cleartext traffic.
- Custom cards and progress use native SQLite. The LocalBackup plugin exports JSON through Android's Save document picker without broad storage permissions. File import uses the system file picker.
- Android cloud backup and automatic device transfer are disabled; use Backup to transfer cards intentionally. Do not uninstall or clear app data without an exported copy.
- Android's system Back first hides an open keyboard. It then dismisses backup/deletion dialogs, cancels the add-word form, closes search, or flips a card back. At the main screen it minimizes the app.
- Capacitor's SystemBars handles display cutouts, navigation bars and WebView differences. CSS consumes the injected safe-area values; focused inputs scroll into view when the keyboard resizes the viewport. The activity uses `adjustResize`.
- The native splash screen uses the Vocafold mark on the brand background and hides when the database is ready or a recoverable storage error is shown.
- Pronunciation uses the custom `OfflineSpeech` Android plugin. It only selects English voices whose `isNetworkConnectionRequired()` is false. If no suitable voice exists, the UI explains that an offline English voice must be installed. The app does not download voices or request microphone access.

### Device checks before publication

1. Install the APK, enable airplane mode and verify the whole dictionary, search, grammar and word pronunciation (with an installed offline English voice).
2. Add a personal card, mark a card learned and hide a built-in card. Force-close and reopen; everything must survive.
3. Install an updated APK with the same signing key without uninstalling. Verify cards, IDs and progress again.
4. Open the keyboard in every form field; check the last field and Save button remain reachable in portrait and landscape.
5. Check gesture navigation, three-button navigation, display cutouts, scrolling, Back actions and backup dialogs.
6. Export a backup outside the app cache, import it on a clean test installation, then import it again. Cards must not duplicate. Invalid files must leave current data unchanged.
7. Complete the same checks on at least one physical phone. Automated web tests cannot verify hardware keyboards, a vendor's TTS engine or the Android document picker.



### Verification of the first Android build

The Windows Android build completed successfully. The APK signature and 16 KB ZIP alignment were verified; the package has no INTERNET permission. All 70 automated tests passed. On the dedicated API 36.1 emulator, airplane-mode startup, native SQLite writes, local backup save/import, no duplicate imports, keyboard dismissal, form/dialog Back actions, and preservation of the card ID and learned status after installing the updated APK were checked.

The emulator's System UI and Pixel Launcher displayed ANR messages during boot, which limited final visual and launcher-navigation verification. Complete the physical-phone checks above before publishing. The APK is a debug-signed test build; release signing and the Play listing are separate steps. `releases/android-verification.json` records the build hash and test results.
