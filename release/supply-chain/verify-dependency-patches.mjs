import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const repositoryRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

const xcode = require("xcode");
const xcodeProject = xcode.project("/dev/null");
xcodeProject.hash = { project: { objects: {} } };
assert.match(
  xcodeProject.generateUuid(),
  /^[0-9A-F]{24}$/,
  "xcode must remain compatible with the patched uuid CommonJS API",
);

const uuidEntry = require.resolve("uuid", {
  paths: [path.dirname(require.resolve("xcode"))],
});
let uuidDirectory = path.dirname(uuidEntry);
let uuidPackage;
while (uuidDirectory !== path.dirname(uuidDirectory)) {
  try {
    uuidPackage = JSON.parse(
      await readFile(path.join(uuidDirectory, "package.json"), "utf8"),
    );
    if (uuidPackage.name === "uuid") break;
  } catch {
    // Keep walking from the resolved entry to the owning package directory.
  }
  uuidDirectory = path.dirname(uuidDirectory);
}
assert.equal(
  uuidPackage?.version,
  "11.1.1",
  "xcode must resolve the audited uuid 11.1.1 override",
);

// expo-router 57 pins query-string 7, whose decoder has open advisories. The root
// override installs 9.5.1 instead, which exports only `default`, so every place
// expo-router loads it must be patched to read that.
const expoRouterEntry = require.resolve("expo-router");
const fromExpoRouter = createRequire(expoRouterEntry);
const queryStringEntry = fromExpoRouter.resolve("query-string");
const queryStringPackage = JSON.parse(
  await readFile(
    path.join(path.dirname(queryStringEntry), "package.json"),
    "utf8",
  ),
);
assert.equal(
  queryStringPackage.version,
  "9.5.1",
  "expo-router must resolve the audited query-string 9.5.1 override; 10 and later use the RegExp `v` flag, which Hermes cannot compile",
);
const decodeUriComponentPackage = JSON.parse(
  await readFile(
    path.join(
      path.dirname(
        createRequire(queryStringEntry).resolve("decode-uri-component"),
      ),
      "package.json",
    ),
    "utf8",
  ),
);
assert.equal(
  decodeUriComponentPackage.version,
  "0.5.1",
  "query-string must resolve the fixed decode-uri-component 0.5.1",
);

const expoRouterBuild = path.dirname(expoRouterEntry);
const queryStringCallers = [];
for (const file of await readdir(expoRouterBuild, { recursive: true })) {
  if (!file.endsWith(".js")) continue;
  const source = await readFile(path.join(expoRouterBuild, file), "utf8");
  for (const line of source.split("\n")) {
    if (!line.includes('require("query-string")')) continue;
    queryStringCallers.push(file);
    assert.equal(
      line,
      'const queryString = __importStar(require("query-string")).default;',
      `expo-router/build/${file} must read query-string's default export`,
    );
  }
}
assert.equal(
  queryStringCallers.length,
  4,
  "expo-router must load query-string from the four reviewed files; if it no longer does, retire the override and the patch",
);

const { default: queryString } = fromExpoRouter("query-string");
assert.equal(
  queryString.stringify({ b: "あ", a: ["1", "2"] }, { sort: false }),
  "b=%E3%81%82&a=1&a=2",
);
const malformed = "%80".repeat(4000);
assert.deepEqual(
  { ...queryString.parse(`a=${malformed}&b=c+d%20%C3%A5`) },
  { a: malformed, b: "c d å" },
  "query-string must leave malformed escapes literal and decode the rest",
);

const reactNativePdfBridge = await readFile(
  path.join(repositoryRoot, "node_modules/react-native-pdf/index.js"),
  "utf8",
);
assert.match(
  reactNativePdfBridge,
  /onPageChanged\(Number\(message\[1\]\), Number\(message\[2\]\), size\)/,
  "react-native-pdf must forward each native page size to JavaScript",
);
const reactNativePdfAndroid = await readFile(
  path.join(
    repositoryRoot,
    "node_modules/react-native-pdf/android/src/main/java/org/wonday/pdf/PdfView.java",
  ),
  "utf8",
);
assert.match(
  reactNativePdfAndroid,
  /pageChanged\|"\+page\+"\|"\+numberOfPages\+"\|"\+pageSize\.getWidth\(\)\+"\|"\+pageSize\.getHeight\(\)/,
  "react-native-pdf Android must report the current page dimensions",
);
const reactNativePdfIos = await readFile(
  path.join(repositoryRoot, "node_modules/react-native-pdf/ios/RNPDFPdf/RNPDFPdfView.mm"),
  "utf8",
);
assert.match(
  reactNativePdfIos,
  /pageChanged\|%lu\|%lu\|%f\|%f/,
  "react-native-pdf iOS must report the current page dimensions",
);

const reactNativeAndroidPointerEvent = await readFile(
  path.join(
    repositoryRoot,
    "node_modules/react-native/ReactAndroid/src/main/java/com/facebook/react/uimanager/events/PointerEvent.kt",
  ),
  "utf8",
);
assert.match(
  reactNativeAndroidPointerEvent,
  /pointerType == PointerEventHelper\.POINTER_TYPE_PEN[\s\S]*motionEvent\.getPressure\(index\)\.toDouble\(\)\.coerceIn\(0\.0, 1\.0\)/,
  "React Native Android must preserve normalized MotionEvent stylus pressure",
);
const reactNativePatch = await readFile(
  path.join(repositoryRoot, "patches/react-native+0.86.2.patch"),
  "utf8",
);
assert.match(
  reactNativePatch,
  /PointerEvent\.kt[\s\S]*POINTER_TYPE_PEN[\s\S]*motionEvent\.getPressure\(index\)/,
  "the reviewed React Native 0.86.2 pressure bridge patch must be committed",
);
const reactNativeHermesGradle = await readFile(
  path.join(
    repositoryRoot,
    "node_modules/react-native/ReactAndroid/hermes-engine/build.gradle.kts",
  ),
  "utf8",
);
assert.match(
  reactNativeHermesGradle,
  /eachFile \{[\s\S]*this\.path = this\.path\.substringAfter\("\/"\)/,
  "React Native Android must flatten the Hermes tarball root whatever it is called",
);
assert.match(
  reactNativePatch,
  /hermes-engine\/build\.gradle\.kts[\s\S]*substringAfter\("\/"\)/,
  "the reviewed React Native 0.86.2 Hermes tarball patch must be committed",
);

const androidPointerPlugin = await readFile(
  path.join(
    repositoryRoot,
    "apps/mobile/plugins/with-android-pointer-events.js",
  ),
  "utf8",
);
assert.match(
  androidPointerPlugin,
  /includeBuild\(irohaReactNativeSource\)[\s\S]*substitute module\("com\.facebook\.react:react-native"\) using project\(":packages:react-native:ReactAndroid"\)[\s\S]*substitute module\("com\.facebook\.react:react-android"\) using project\(":packages:react-native:ReactAndroid"\)[\s\S]*substitute module\("com\.facebook\.react:hermes-engine"\) using project\(":packages:react-native:ReactAndroid:hermes-engine"\)[\s\S]*substitute module\("com\.facebook\.react:hermes-android"\) using project\(":packages:react-native:ReactAndroid:hermes-engine"\)[\s\S]*substitute module\("com\.facebook\.hermes:hermes-android"\) using project\(":packages:react-native:ReactAndroid:hermes-engine"\)/,
  "Android prebuild must substitute the prebuilt React Android and Hermes AARs with matching source projects",
);

console.log("Dependency patch verification passed.");
