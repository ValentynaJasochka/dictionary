const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const windows = process.platform === 'win32';
const exists = file => file && fs.existsSync(file);
const portableJdks = path.join(root, '.tools', 'jdk21');
const portable = exists(portableJdks) ? fs.readdirSync(portableJdks).map(name => path.join(portableJdks, name)) : [];
const javaCandidates = [process.env.JAVA_HOME, ...portable, path.join(root, '.tools', 'jdk'),
  windows && 'C:/Program Files/Android/Android Studio/jbr'];
const java = javaCandidates.find(location => location && exists(path.join(location, 'bin', windows ? 'java.exe' : 'java')));
const sdkCandidates = [process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, windows && 'C:/Android/Sdk',
  windows && process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Android/Sdk')];
const sdk = sdkCandidates.find(location => location && exists(path.join(location, 'platforms')));
if (!java || !sdk) {
  console.error('Install Android Studio and Android SDK, then set JAVA_HOME and ANDROID_HOME. See README.md.');
  process.exit(1);
}
const task = process.argv[2] || 'assembleDebug';
if (!['assembleDebug', 'bundleRelease', 'lintDebug', 'testDebugUnitTest'].includes(task)) throw new Error('Unsupported Android build task.');
const gradleTask = ':app:' + task;
const env = { ...process.env, JAVA_HOME: java, ANDROID_HOME: sdk,
  GRADLE_USER_HOME: process.env.GRADLE_USER_HOME || path.join(root, '.tools', 'gradle') };
fs.writeFileSync(path.join(root, 'android/local.properties'), `sdk.dir=${sdk.replaceAll('\\', '/')}\n`);
const result = spawnSync(windows ? 'cmd.exe' : './gradlew', windows ? ['/d', '/c', 'gradlew.bat', gradleTask, '--no-daemon', '--console=plain', '-Dorg.gradle.internal.instrumentation.agent=false'] :
  [gradleTask, '--no-daemon', '--console=plain', '-Dorg.gradle.internal.instrumentation.agent=false'], { cwd: path.join(root, 'android'), env, stdio: 'inherit' });
if (result.error) { console.error(result.error.message); process.exit(1); }
if (result.status !== 0) process.exit(result.status || 1);
if (task === 'assembleDebug') {
  const version = require('../package.json').version;
  const destination = path.join(root, 'releases', `Vocafold-${version}-debug.apk`);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(root, 'android/app/build/outputs/apk/debug/app-debug.apk'), destination);
  console.log(`Installable test APK: ${destination}`);
}


