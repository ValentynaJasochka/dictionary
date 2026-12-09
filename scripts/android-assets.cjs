const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { spawnSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const args = ['generate', '--android', '--iconBackgroundColor', '#243F36', '--iconBackgroundColorDark', '#243F36',
  '--splashBackgroundColor', '#243F36', '--splashBackgroundColorDark', '#243F36'];
const result = spawnSync(process.execPath, [path.join(root, 'node_modules/@capacitor/assets/bin/capacitor-assets'), ...args], { cwd: root, stdio: 'inherit' });
if (result.status !== 0) process.exit(result.status || 1);
async function main() {
  const res = path.join(root, 'android/app/src/main/res');
  const icon = fs.readFileSync(path.join(root, 'public/vocafold.svg'));
  // Solid brand background for legacy launchers; adaptive icons use an un-inset color layer.
  for (const [density, size] of Object.entries({ ldpi: 36, mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 })) {
    const directory = path.join(res, `mipmap-${density}`);
    fs.mkdirSync(directory, { recursive: true });
    const png = await sharp(icon).resize(size, size).png().toBuffer();
    for (const filename of ['ic_launcher.png', 'ic_launcher_round.png']) fs.writeFileSync(path.join(directory, filename), png);
  }
  const adaptive = `<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/vocafold_launcher_background" />
    <foreground android:drawable="@drawable/vocafold_splash_mark" />
    <monochrome android:drawable="@drawable/vocafold_splash_mark" />
</adaptive-icon>\n`;
  for (const name of ['ic_launcher.xml', 'ic_launcher_round.xml']) fs.writeFileSync(path.join(res, 'mipmap-anydpi-v26', name), adaptive);
  fs.writeFileSync(path.join(res, 'values/vocafold_colors.xml'), '<resources><color name="vocafold_launcher_background">#243F36</color></resources>\n');
}
main().catch(error => { console.error(error); process.exit(1); });
