// src/index.mjs
import { createReadStream as createReadStream2 } from "node:fs";
import { readFile as readFile3, stat as stat2 } from "node:fs/promises";
import { fileURLToPath as fileURLToPath3 } from "node:url";
import { join as join3 } from "node:path";

// src/host-persona.mjs
import { readFile as readFile2, writeFile as writeFile2, mkdir as mkdir2, rename } from "node:fs/promises";
import { fileURLToPath as fileURLToPath2 } from "node:url";
import { join as join2 } from "node:path";

// src/scenes.json
var scenes_default = [
  {
    id: "day",
    file: "room-day.png",
    label: "\u539F\u521B\u6F14\u793A \xB7 \u6668\u5149",
    source: "demo/day",
    group: "\u573A\u666F"
  },
  {
    id: "night",
    file: "room-night.png",
    label: "\u539F\u521B\u6F14\u793A \xB7 \u661F\u591C",
    source: "demo/night",
    group: "\u573A\u666F"
  },
  {
    id: "forest",
    file: "room-forest.png",
    label: "\u539F\u521B\u6F14\u793A \xB7 \u6797\u95F4",
    source: "demo/forest",
    group: "\u573A\u666F"
  }
];

// src/resource-pack.json
var resource_pack_default = {
  kind: "demo"
};

// src/i18n.mjs
var SUPPORTED_LOCALES = Object.freeze(["auto", "zh-CN", "zh-TW", "ja", "en"]);
var LOCALE_LABELS = Object.freeze({
  auto: "Auto",
  "zh-CN": "\u7B80\u4F53\u4E2D\u6587",
  "zh-TW": "\u7E41\u9AD4\u4E2D\u6587",
  ja: "\u65E5\u672C\u8A9E",
  en: "English"
});
var MESSAGES = Object.freeze({
  "zh-CN": {
    none: "\u65E0",
    modalSessions: "\u8BFB\u53D6\u4F1A\u8BDD",
    modalAppearance: "\u4EBA\u7269\u4E0E\u573A\u666F",
    close: "\u5173\u95ED",
    sessionsHint: "\u9009\u62E9\u4F1A\u8BDD\u7EE7\u7EED\u5DE5\u4F5C\u3002\u6B64\u5904\u6CBF\u7528\u539F\u751F\u5BF9\u8BDD\uFF0C\u4E0D\u56DE\u6EDA\u6587\u4EF6\u3002",
    newChat: "\u65B0\u7684\u5BF9\u8BDD",
    returnHome: "\u8FD4\u56DE\u4E3B\u754C\u9762",
    unnamedChat: "\u672A\u547D\u540D\u5BF9\u8BDD",
    running: "\u6B63\u5728\u8FD0\u884C",
    resumeChat: "\u7EE7\u7EED\u5BF9\u8BDD",
    actionSessions: "\u4F1A\u8BDD\u5B58\u6863",
    actionAppearance: "\u4EBA\u7269\u4E0E\u573A\u666F",
    actionRestoreNative: "\u5207\u56DE\u539F\u754C\u9762",
    actionEnableTheme: "\u542F\u7528\u89C6\u89C9\u5C0F\u8BF4\u754C\u9762",
    toggleLeftOpen: "\u6536\u8D77\u5BF9\u8BDD\u4E0E\u8D26\u6237\u680F",
    toggleLeftClosed: "\u6253\u5F00\u5BF9\u8BDD\u4E0E\u8D26\u6237\u680F",
    toggleRightOpen: "\u6536\u8D77\u8D44\u6E90\u680F",
    toggleRightClosed: "\u6253\u5F00\u8D44\u6E90\u680F",
    rightBarNotReady: "\u8BF7\u5148\u9009\u62E9\u5DE5\u4F5C\u533A\u6216\u6253\u5F00\u4E00\u4E2A\u5BF9\u8BDD\u3002",
    appearanceIntro: "\u4EBA\u7269\u4E0E\u6A21\u578B\u72EC\u7ACB\u9009\u62E9\u3002\u542F\u7528\u89D2\u8272\u8868\u8FBE\u540E\uFF0C\u5355\u89D2\u8272\u6216\u540C\u89D2\u8272\u4F1A\u52A0\u8F7D\u5BF9\u5E94 skill \u6216\u81EA\u5B9A\u4E49\u89D2\u8272\u8BBE\u5B9A\uFF1B\u6A21\u578B\u3001\u4EFB\u52A1\u5DE5\u5177\u4E0E\u539F\u751F\u5DE5\u4F5C\u6D41\u7A0B\u4FDD\u6301\u4E0D\u53D8\u3002",
    demoModeHint: "\u5F53\u524D\u4E3A\u8F7B\u91CF\u821E\u53F0\uFF1A\u4F60\u53EF\u4EE5\u5BFC\u5165\u672C\u673A\u300A\u5BB6\u6709\u5927\u732B\u300B\u8D44\u6E90\uFF0C\u4E5F\u53EF\u4EE5\u76F4\u63A5\u5728\u4E0B\u65B9\u300C\u81EA\u5B9A\u4E49 VN \u8D44\u6E90\u5305\u300D\u4E0A\u4F20\u4EFB\u610F\u7ACB\u7ED8\u4E0E\u80CC\u666F\u5F00\u7BB1\u4F7F\u7528\u3002",
    leftCharacter: "\u5DE6\u4FA7\u4EBA\u7269",
    rightCharacter: "\u53F3\u4FA7\u4EBA\u7269",
    personaSection: "\u89D2\u8272\u8868\u8FBE",
    personaToggle: "\u5355\u89D2\u8272\u6216\u4E24\u4FA7\u540C\u89D2\u8272\u65F6\uFF0C\u542F\u7528\u5BF9\u5E94\u4EBA\u7269 skill / \u8BBE\u5B9A",
    personaHint: "\u53EA\u6539\u53D8\u8868\u8FBE\u65B9\u5F0F\uFF0C\u6A21\u578B\u548C\u4EFB\u52A1\u5DE5\u5177\u4FDD\u6301\u539F\u6837\u3002\u6B63\u5728\u6267\u884C\u7684\u4EFB\u52A1\u7ED3\u675F\u540E\u518D\u66F4\u65B0\u89D2\u8272\u8868\u8FBE\u3002",
    roleLabelPrefix: "\u89D2\u8272\u8868\u8FBE \xB7 ",
    scenesSection: "\u821E\u53F0\u573A\u666F",
    sceneSearchAria: "\u641C\u7D22\u821E\u53F0\u573A\u666F",
    sceneSearchPlaceholder: "\u641C\u7D22\u573A\u666F\u540D\u79F0\u6216\u539F\u6587\u4EF6\u540D",
    sceneGroupAria: "\u80CC\u666F\u5206\u7C7B",
    groupScene: "\u573A\u666F",
    groupOther: "\u5176\u4ED6\u80CC\u666F",
    groupCustom: "\u81EA\u5B9A\u4E49",
    groupAll: "\u5168\u90E8",
    sceneCount: "\u5F53\u524D\uFF1A{current}\u3002\u5171 {total} \u5F20\u80CC\u666F\uFF0C\u663E\u793A {shown} \u5F20\u3002",
    sceneEmpty: "\u6CA1\u6709\u5339\u914D\u7684\u80CC\u666F\uFF0C\u53EF\u5C1D\u8BD5\u5207\u6362\u5206\u7C7B\u3002",
    motionSection: "\u52A8\u4F5C\u3001\u9605\u8BFB\u4E0E\u754C\u9762\u8BED\u8A00",
    motionToggle: "\u8F7B\u5FAE\u547C\u5438\u4E0E\u8868\u60C5\u8FC7\u6E21",
    portraitToggle: "\u663E\u793A\u4EFB\u52A1\u72B6\u6001\u5934\u50CF",
    textShadowToggle: "\u6587\u5B57\u9605\u8BFB\u63CF\u8FB9",
    languageLabel: "\u754C\u9762\u8BED\u8A00",
    customPackSection: "\u81EA\u5B9A\u4E49 VN \u8D44\u6E90\u5305\uFF08\u4EFB\u610F\u7ACB\u7ED8 / \u80CC\u666F\uFF09",
    customPackIntro: "\u65E0\u9700\u6E38\u620F\u6587\u4EF6\uFF0C\u76F4\u63A5\u4E0A\u4F20 PNG/JPG/WebP/SVG \u56FE\u7247\u521B\u5EFA\u672C\u5730\u81EA\u5B9A\u4E49\u89D2\u8272\u6216\u821E\u53F0\u80CC\u666F\uFF1B\u4EC5\u4FDD\u5B58\u5728\u4F60\u7684\u672C\u673A DSH \u76EE\u5F55\u3002",
    customPackName: "\u8D44\u6E90\u5305\u540D\u79F0",
    customPackNamePlaceholder: "\u4F8B\u5982\uFF1A\u6211\u7684\u684C\u9762\u52A9\u624B",
    customCharName: "\u89D2\u8272\u540D\u79F0\uFF08\u53EF\u9009\uFF09",
    customCharNamePlaceholder: "\u4F8B\u5982\uFF1AAria",
    customNormalFile: "\u9ED8\u8BA4\u7ACB\u7ED8\uFF08PNG/WebP/SVG\uFF09",
    customHappyFile: "\u5F00\u5FC3\u7ACB\u7ED8\uFF08\u53EF\u9009\uFF09",
    customConcernFile: "\u4E13\u6CE8/\u62C5\u5FE7\u7ACB\u7ED8\uFF08\u53EF\u9009\uFF09",
    customBgFile: "\u81EA\u5B9A\u4E49\u80CC\u666F\u56FE\uFF08\u53EF\u9009\uFF09",
    customPrompt: "\u89D2\u8272\u8868\u8FBE\u98CE\u683C\uFF08\u53EF\u9009\uFF09",
    customPromptPlaceholder: "\u4F8B\u5982\uFF1A\u4FDD\u6301\u7B80\u6D01\u514B\u5236\u7684\u6280\u672F\u53E3\u543B\uFF0C\u5B8C\u6210\u4EFB\u52A1\u65F6\u7ED9\u51FA\u7B80\u77ED\u9F13\u52B1\u3002",
    customUploadBtn: "\u4FDD\u5B58\u81EA\u5B9A\u4E49\u5305",
    customUploading: "\u6B63\u5728\u4FDD\u5B58\u2026",
    customDeleteBtn: "\u5220\u9664",
    customSavedOk: "\u5DF2\u4FDD\u5B58\u81EA\u5B9A\u4E49\u5305\u300C{name}\u300D\uFF0C\u53EF\u76F4\u63A5\u4E0A\u65B9\u9009\u7528\u3002",
    customDeletedOk: "\u5DF2\u79FB\u9664\u81EA\u5B9A\u4E49\u5305\u300C{name}\u300D\u3002",
    customNeedAsset: "\u8BF7\u81F3\u5C11\u9009\u62E9\u4E00\u5F20\u9ED8\u8BA4\u7ACB\u7ED8\u6216\u4E00\u5F20\u81EA\u5B9A\u4E49\u80CC\u666F\u56FE\u3002",
    customFailed: "\u64CD\u4F5C\u5931\u8D25\uFF1A{error}",
    customInstalledList: "\u5DF2\u52A0\u8F7D\u7684\u81EA\u5B9A\u4E49\u5305",
    customNoneInstalled: "\u6682\u672A\u521B\u5EFA\u81EA\u5B9A\u4E49\u5305\u3002",
    musicPlayerAria: "\u97F3\u4E50\u64AD\u653E\u5668",
    musicBuiltInDemo: "\u5185\u7F6E\u6F14\u793A",
    musicBuiltInGame: "\u6E38\u620F\u539F\u58F0",
    musicSourceGame: "\u5BB6\u6709\u5927\u732B \xB7 \u539F\u58F0",
    musicSourceLocal: "\u672C\u5730\u97F3\u4E50",
    musicExpand: "\u5C55\u5F00\u6B4C\u5355",
    musicCollapse: "\u6536\u8D77\u6B4C\u5355",
    musicSeekAria: "\u64AD\u653E\u8FDB\u5EA6",
    musicPrev: "\u4E0A\u4E00\u9996",
    musicPlay: "\u64AD\u653E\u97F3\u4E50",
    musicPause: "\u6682\u505C\u97F3\u4E50",
    musicNext: "\u4E0B\u4E00\u9996",
    musicShuffle: "\u968F\u673A\u64AD\u653E",
    musicImport: "\u5BFC\u5165\u6B4C\u66F2\u6216\u6B4C\u5355",
    musicVolume: "\u97F3\u91CF",
    musicVolumeAria: "\u97F3\u4E50\u97F3\u91CF",
    musicPickFilesAria: "\u9009\u62E9\u6B4C\u66F2\u6216\u6B4C\u5355\u6587\u4EF6",
    musicPlaylistAria: "\u97F3\u4E50\u6B4C\u5355",
    musicAllTracks: "\u5168\u90E8\u97F3\u4E50",
    musicTracksUnit: "\u9996",
    musicEmptyList: "\u6B4C\u5355\u6682\u65E0\u53EF\u64AD\u653E\u6B4C\u66F2\u3002",
    musicDbError: "\u65E0\u6CD5\u6253\u5F00\u672C\u5730\u97F3\u4E50\u5E93\uFF0C\u5185\u7F6E\u539F\u58F0\u4ECD\u53EF\u64AD\u653E\u3002",
    musicClickToPlay: "\u70B9\u51FB\u64AD\u653E\u4EE5\u5F00\u59CB\u97F3\u4E50\u3002",
    musicLoadError: "\u6B4C\u66F2\u8BFB\u53D6\u5931\u8D25\uFF0C\u8BF7\u5207\u6362\u66F2\u76EE\u6216\u91CD\u65B0\u5BFC\u5165\u3002",
    musicCannotPlay: "\u8FD9\u9996\u6B4C\u66F2\u6682\u65F6\u65E0\u6CD5\u64AD\u653E\u3002",
    musicLoading: "\u6B63\u5728\u8BFB\u53D6\u6B4C\u66F2\u2026",
    musicImportedName: "\u5BFC\u5165\u6B4C\u66F2",
    musicImportMissing: "\u5DF2\u5BFC\u5165\u3002\u7F3A\u5C11 {count} \u9996\u6B4C\u66F2\uFF0C\u8BF7\u540C\u65F6\u9009\u62E9\u76F8\u5E94\u97F3\u9891\u6587\u4EF6\u91CD\u65B0\u5BFC\u5165\u6B4C\u5355\u3002",
    musicImportDone: "\u5DF2\u5BFC\u5165 {songs} \u9996\u6B4C\u66F2\u3001{lists} \u4E2A\u6B4C\u5355\u3002",
    musicImportFail: "\u5BFC\u5165\u5931\u8D25\uFF1A{error}",
    moods: {
      idle: "\u6B63\u5728\u503E\u542C",
      thinking: "\u6B63\u5728\u601D\u8003",
      working: "\u6B63\u5728\u6267\u884C",
      speaking: "\u6B63\u5728\u56DE\u590D",
      waiting: "\u7B49\u5F85\u4F60\u7684\u56DE\u7B54",
      approval: "\u7B49\u5F85\u4F60\u7684\u786E\u8BA4",
      finished: "\u672C\u8F6E\u5DF2\u5B8C\u6210",
      goal: "\u76EE\u6807\u5DF2\u5B8C\u6210",
      failed: "\u9047\u5230\u95EE\u9898",
      stopped: "\u5DF2\u505C\u6B62",
      offline: "\u8FDE\u63A5\u4E2D\u65AD"
    }
  },
  "zh-TW": {
    none: "\u7121",
    modalSessions: "\u8B80\u53D6\u5DE5\u4F5C\u968E\u6BB5",
    modalAppearance: "\u4EBA\u7269\u8207\u5834\u666F",
    close: "\u95DC\u9589",
    sessionsHint: "\u9078\u64C7\u5C0D\u8A71\u7E7C\u7E8C\u5DE5\u4F5C\u3002\u6B64\u8655\u6CBF\u7528\u539F\u751F\u5C0D\u8A71\uFF0C\u4E0D\u56DE\u6EFE\u6A94\u6848\u3002",
    newChat: "\u65B0\u7684\u5C0D\u8A71",
    returnHome: "\u8FD4\u56DE\u4E3B\u756B\u9762",
    unnamedChat: "\u672A\u547D\u540D\u5C0D\u8A71",
    running: "\u6B63\u5728\u57F7\u884C",
    resumeChat: "\u7E7C\u7E8C\u5C0D\u8A71",
    actionSessions: "\u5C0D\u8A71\u5B58\u6A94",
    actionAppearance: "\u4EBA\u7269\u8207\u5834\u666F",
    actionRestoreNative: "\u5207\u56DE\u539F\u4ECB\u9762",
    actionEnableTheme: "\u555F\u7528\u8996\u89BA\u5C0F\u8AAA\u4ECB\u9762",
    toggleLeftOpen: "\u6536\u5408\u5C0D\u8A71\u8207\u5E33\u6236\u6B04",
    toggleLeftClosed: "\u958B\u555F\u5C0D\u8A71\u8207\u5E33\u6236\u6B04",
    toggleRightOpen: "\u6536\u5408\u8CC7\u6E90\u6B04",
    toggleRightClosed: "\u958B\u555F\u8CC7\u6E90\u6B04",
    rightBarNotReady: "\u8ACB\u5148\u9078\u64C7\u5DE5\u4F5C\u5340\u6216\u958B\u555F\u4E00\u500B\u5C0D\u8A71\u3002",
    appearanceIntro: "\u4EBA\u7269\u8207\u6A21\u578B\u5206\u5225\u9078\u64C7\u3002\u555F\u7528\u89D2\u8272\u8868\u9054\u5F8C\uFF0C\u55AE\u89D2\u8272\u6216\u540C\u89D2\u8272\u6703\u8F09\u5165\u5C0D\u61C9 skill \u6216\u81EA\u8A02\u89D2\u8272\u8A2D\u5B9A\uFF1B\u6A21\u578B\u3001\u4EFB\u52D9\u5DE5\u5177\u8207\u539F\u751F\u6D41\u7A0B\u7DAD\u6301\u4E0D\u8B8A\u3002",
    demoModeHint: "\u76EE\u524D\u70BA\u8F15\u91CF\u821E\u81FA\uFF1A\u4F60\u53EF\u4EE5\u532F\u5165\u672C\u6A5F\u300A\u5BB6\u6709\u5927\u8C93\u300B\u8CC7\u6E90\uFF0C\u4E5F\u53EF\u4EE5\u76F4\u63A5\u5728\u4E0B\u65B9\u300C\u81EA\u8A02 VN \u8CC7\u6E90\u5305\u300D\u4E0A\u50B3\u4EFB\u610F\u7ACB\u7E6A\u8207\u80CC\u666F\u7ACB\u5373\u4F7F\u7528\u3002",
    leftCharacter: "\u5DE6\u5074\u4EBA\u7269",
    rightCharacter: "\u53F3\u5074\u4EBA\u7269",
    personaSection: "\u89D2\u8272\u8868\u9054",
    personaToggle: "\u55AE\u89D2\u8272\u6216\u5169\u5074\u540C\u89D2\u8272\u6642\uFF0C\u555F\u7528\u5C0D\u61C9\u4EBA\u7269 skill\uFF0F\u8A2D\u5B9A",
    personaHint: "\u53EA\u6539\u8B8A\u8868\u9054\u65B9\u5F0F\uFF0C\u6A21\u578B\u8207\u4EFB\u52D9\u5DE5\u5177\u7DAD\u6301\u539F\u6A23\u3002\u9032\u884C\u4E2D\u7684\u4EFB\u52D9\u7D50\u675F\u5F8C\u518D\u66F4\u65B0\u89D2\u8272\u8868\u9054\u3002",
    roleLabelPrefix: "\u89D2\u8272\u8868\u9054 \xB7 ",
    scenesSection: "\u821E\u81FA\u5834\u666F",
    sceneSearchAria: "\u641C\u5C0B\u821E\u81FA\u5834\u666F",
    sceneSearchPlaceholder: "\u641C\u5C0B\u5834\u666F\u540D\u7A31\u6216\u539F\u6A94\u540D",
    sceneGroupAria: "\u80CC\u666F\u5206\u985E",
    groupScene: "\u5834\u666F",
    groupOther: "\u5176\u4ED6\u80CC\u666F",
    groupCustom: "\u81EA\u8A02",
    groupAll: "\u5168\u90E8",
    sceneCount: "\u76EE\u524D\uFF1A{current}\u3002\u5171 {total} \u5F35\u80CC\u666F\uFF0C\u986F\u793A {shown} \u5F35\u3002",
    sceneEmpty: "\u6C92\u6709\u7B26\u5408\u7684\u80CC\u666F\uFF0C\u53EF\u5617\u8A66\u5207\u63DB\u5206\u985E\u3002",
    motionSection: "\u52D5\u4F5C\u3001\u95B1\u8B80\u8207\u4ECB\u9762\u8A9E\u8A00",
    motionToggle: "\u8F15\u5FAE\u547C\u5438\u8207\u8868\u60C5\u904E\u6E21",
    portraitToggle: "\u986F\u793A\u4EFB\u52D9\u72C0\u614B\u982D\u50CF",
    textShadowToggle: "\u6587\u5B57\u95B1\u8B80\u63CF\u908A",
    languageLabel: "\u4ECB\u9762\u8A9E\u8A00",
    customPackSection: "\u81EA\u8A02 VN \u8CC7\u6E90\u5305\uFF08\u4EFB\u610F\u7ACB\u7E6A\uFF0F\u80CC\u666F\uFF09",
    customPackIntro: "\u7121\u9808\u904A\u6232\u6A94\u6848\uFF0C\u76F4\u63A5\u4E0A\u50B3 PNG/JPG/WebP/SVG \u5716\u7247\u5EFA\u7ACB\u672C\u6A5F\u81EA\u8A02\u89D2\u8272\u6216\u821E\u81FA\u80CC\u666F\uFF1B\u50C5\u5132\u5B58\u5728\u4F60\u7684\u672C\u6A5F DSH \u76EE\u9304\u3002",
    customPackName: "\u8CC7\u6E90\u5305\u540D\u7A31",
    customPackNamePlaceholder: "\u4F8B\u5982\uFF1A\u6211\u7684\u684C\u9762\u5925\u4F34",
    customCharName: "\u89D2\u8272\u540D\u7A31\uFF08\u9078\u586B\uFF09",
    customCharNamePlaceholder: "\u4F8B\u5982\uFF1AAria",
    customNormalFile: "\u9810\u8A2D\u7ACB\u7E6A\uFF08PNG/WebP/SVG\uFF09",
    customHappyFile: "\u958B\u5FC3\u7ACB\u7E6A\uFF08\u9078\u586B\uFF09",
    customConcernFile: "\u5C08\u6CE8\uFF0F\u64D4\u6182\u7ACB\u7E6A\uFF08\u9078\u586B\uFF09",
    customBgFile: "\u81EA\u8A02\u80CC\u666F\u5716\uFF08\u9078\u586B\uFF09",
    customPrompt: "\u89D2\u8272\u8868\u9054\u98A8\u683C\uFF08\u9078\u586B\uFF09",
    customPromptPlaceholder: "\u4F8B\u5982\uFF1A\u4FDD\u6301\u7C21\u6F54\u6E05\u695A\u7684\u6280\u8853\u53E3\u543B\uFF0C\u4EFB\u52D9\u5B8C\u6210\u6642\u7D66\u4E88\u7C21\u77ED\u9F13\u52F5\u3002",
    customUploadBtn: "\u5132\u5B58\u81EA\u8A02\u5305",
    customUploading: "\u5132\u5B58\u4E2D\u2026",
    customDeleteBtn: "\u522A\u9664",
    customSavedOk: "\u5DF2\u5132\u5B58\u81EA\u8A02\u5305\u300C{name}\u300D\uFF0C\u53EF\u76F4\u63A5\u65BC\u4E0A\u65B9\u9078\u7528\u3002",
    customDeletedOk: "\u5DF2\u79FB\u9664\u81EA\u8A02\u5305\u300C{name}\u300D\u3002",
    customNeedAsset: "\u8ACB\u81F3\u5C11\u9078\u64C7\u4E00\u5F35\u9810\u8A2D\u7ACB\u7E6A\u6216\u4E00\u5F35\u81EA\u8A02\u80CC\u666F\u5716\u3002",
    customFailed: "\u64CD\u4F5C\u5931\u6557\uFF1A{error}",
    customInstalledList: "\u5DF2\u8F09\u5165\u7684\u81EA\u8A02\u5305",
    customNoneInstalled: "\u5C1A\u672A\u5EFA\u7ACB\u81EA\u8A02\u5305\u3002",
    musicPlayerAria: "\u97F3\u6A02\u64AD\u653E\u5668",
    musicBuiltInDemo: "\u5167\u5EFA\u793A\u7BC4",
    musicBuiltInGame: "\u904A\u6232\u539F\u8072",
    musicSourceGame: "\u5BB6\u6709\u5927\u8C93 \xB7 \u539F\u8072",
    musicSourceLocal: "\u672C\u6A5F\u97F3\u6A02",
    musicExpand: "\u5C55\u958B\u6B4C\u55AE",
    musicCollapse: "\u6536\u5408\u6B4C\u55AE",
    musicSeekAria: "\u64AD\u653E\u9032\u5EA6",
    musicPrev: "\u4E0A\u4E00\u9996",
    musicPlay: "\u64AD\u653E\u97F3\u6A02",
    musicPause: "\u66AB\u505C\u97F3\u6A02",
    musicNext: "\u4E0B\u4E00\u9996",
    musicShuffle: "\u96A8\u6A5F\u64AD\u653E",
    musicImport: "\u532F\u5165\u6B4C\u66F2\u6216\u6B4C\u55AE",
    musicVolume: "\u97F3\u91CF",
    musicVolumeAria: "\u97F3\u6A02\u97F3\u91CF",
    musicPickFilesAria: "\u9078\u64C7\u6B4C\u66F2\u6216\u6B4C\u55AE\u6A94\u6848",
    musicPlaylistAria: "\u97F3\u6A02\u6B4C\u55AE",
    musicAllTracks: "\u5168\u90E8\u97F3\u6A02",
    musicTracksUnit: "\u9996",
    musicEmptyList: "\u6B4C\u55AE\u66AB\u7121\u53EF\u64AD\u653E\u6B4C\u66F2\u3002",
    musicDbError: "\u7121\u6CD5\u958B\u555F\u672C\u6A5F\u97F3\u6A02\u5EAB\uFF0C\u5167\u5EFA\u539F\u8072\u4ECD\u53EF\u64AD\u653E\u3002",
    musicClickToPlay: "\u9EDE\u64CA\u64AD\u653E\u4EE5\u958B\u59CB\u97F3\u6A02\u3002",
    musicLoadError: "\u6B4C\u66F2\u8B80\u53D6\u5931\u6557\uFF0C\u8ACB\u5207\u63DB\u66F2\u76EE\u6216\u91CD\u65B0\u532F\u5165\u3002",
    musicCannotPlay: "\u9019\u9996\u6B4C\u66F2\u66AB\u6642\u7121\u6CD5\u64AD\u653E\u3002",
    musicLoading: "\u6B63\u5728\u8B80\u53D6\u6B4C\u66F2\u2026",
    musicImportedName: "\u532F\u5165\u6B4C\u66F2",
    musicImportMissing: "\u5DF2\u532F\u5165\u3002\u7F3A\u5C11 {count} \u9996\u6B4C\u66F2\uFF0C\u8ACB\u540C\u6642\u9078\u53D6\u5C0D\u61C9\u97F3\u8A0A\u6A94\u6848\u91CD\u65B0\u532F\u5165\u6B4C\u55AE\u3002",
    musicImportDone: "\u5DF2\u532F\u5165 {songs} \u9996\u6B4C\u66F2\u3001{lists} \u500B\u6B4C\u55AE\u3002",
    musicImportFail: "\u532F\u5165\u5931\u6557\uFF1A{error}",
    moods: {
      idle: "\u6B63\u5728\u50BE\u807D",
      thinking: "\u6B63\u5728\u601D\u8003",
      working: "\u6B63\u5728\u57F7\u884C",
      speaking: "\u6B63\u5728\u56DE\u8986",
      waiting: "\u7B49\u5F85\u4F60\u7684\u56DE\u7B54",
      approval: "\u7B49\u5F85\u4F60\u7684\u78BA\u8A8D",
      finished: "\u672C\u8F2A\u5DF2\u5B8C\u6210",
      goal: "\u76EE\u6A19\u5DF2\u5B8C\u6210",
      failed: "\u9047\u5230\u554F\u984C",
      stopped: "\u5DF2\u505C\u6B62",
      offline: "\u9023\u7DDA\u4E2D\u65B7"
    }
  },
  ja: {
    none: "\u306A\u3057",
    modalSessions: "\u30BB\u30C3\u30B7\u30E7\u30F3\u8AAD\u8FBC",
    modalAppearance: "\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u3068\u80CC\u666F",
    close: "\u9589\u3058\u308B",
    sessionsHint: "\u30BB\u30C3\u30B7\u30E7\u30F3\u3092\u9078\u3093\u3067\u4F5C\u696D\u3092\u518D\u958B\u3057\u307E\u3059\u3002\u30CD\u30A4\u30C6\u30A3\u30D6\u4F1A\u8A71\u3092\u5F15\u304D\u7D99\u304E\u3001\u30D5\u30A1\u30A4\u30EB\u306F\u5DFB\u304D\u623B\u3057\u307E\u305B\u3093\u3002",
    newChat: "\u65B0\u3057\u3044\u4F1A\u8A71",
    returnHome: "\u30DB\u30FC\u30E0\u3078\u623B\u308B",
    unnamedChat: "\u7121\u984C\u306E\u4F1A\u8A71",
    running: "\u5B9F\u884C\u4E2D",
    resumeChat: "\u4F1A\u8A71\u3092\u7D9A\u3051\u308B",
    actionSessions: "\u30BB\u30C3\u30B7\u30E7\u30F3\u4E00\u89A7",
    actionAppearance: "\u30AD\u30E3\u30E9\u30FB\u80CC\u666F\u8A2D\u5B9A",
    actionRestoreNative: "\u6A19\u6E96UI\u306B\u623B\u3059",
    actionEnableTheme: "VN\u30B9\u30C6\u30FC\u30B8\u3092\u6709\u52B9\u5316",
    toggleLeftOpen: "\u5DE6\u30B5\u30A4\u30C9\u30D0\u30FC\u3092\u9589\u3058\u308B",
    toggleLeftClosed: "\u5DE6\u30B5\u30A4\u30C9\u30D0\u30FC\u3092\u958B\u304F",
    toggleRightOpen: "\u30EA\u30BD\u30FC\u30B9\u6B04\u3092\u9589\u3058\u308B",
    toggleRightClosed: "\u30EA\u30BD\u30FC\u30B9\u6B04\u3092\u958B\u304F",
    rightBarNotReady: "\u5148\u306B\u30EF\u30FC\u30AF\u30B9\u30DA\u30FC\u30B9\u307E\u305F\u306F\u4F1A\u8A71\u3092\u958B\u3044\u3066\u304F\u3060\u3055\u3044\u3002",
    appearanceIntro: "\u30E2\u30C7\u30EB\u3068\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u306F\u72EC\u7ACB\u3057\u3066\u9078\u629E\u3067\u304D\u307E\u3059\u3002\u5358\u4E00\u307E\u305F\u306F\u5DE6\u53F3\u540C\u4E00\u30AD\u30E3\u30E9\u306E\u5834\u5408\u3001\u5BFE\u5FDC\u3059\u308B\u8A71\u3057\u65B9 skill\uFF0F\u30AB\u30B9\u30BF\u30E0\u8A2D\u5B9A\u3092\u6709\u52B9\u5316\u3067\u304D\u307E\u3059\u3002",
    demoModeHint: "\u73FE\u5728\u306F\u8EFD\u91CF\u30C7\u30E2\u30E2\u30FC\u30C9\u3067\u3059\u3002\u624B\u5143\u306E\u30B2\u30FC\u30E0\u7D20\u6750\u3092\u53D6\u308A\u8FBC\u3080\u307B\u304B\u3001\u4E0B\u306E\u300C\u30AB\u30B9\u30BF\u30E0 VN \u30D1\u30C3\u30AF\u300D\u304B\u3089\u4EFB\u610F\u306E\u7ACB\u3061\u7D75\u30FB\u80CC\u666F\u3092\u8FFD\u52A0\u3067\u304D\u307E\u3059\u3002",
    leftCharacter: "\u5DE6\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC",
    rightCharacter: "\u53F3\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC",
    personaSection: "\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u8868\u73FE",
    personaToggle: "\u5358\u4E00\u307E\u305F\u306F\u540C\u4E00\u30AD\u30E3\u30E9\u9078\u629E\u6642\u306B\u8A71\u3057\u65B9 skill\uFF0F\u8A2D\u5B9A\u3092\u6709\u52B9\u5316",
    personaHint: "\u53E3\u8ABF\u306E\u307F\u8ABF\u6574\u3057\u3001\u30E2\u30C7\u30EB\u3084\u30C4\u30FC\u30EB\u6A29\u9650\u306F\u305D\u306E\u307E\u307E\u7DAD\u6301\u3055\u308C\u307E\u3059\u3002\u5B9F\u884C\u4E2D\u30BF\u30B9\u30AF\u306E\u7D42\u4E86\u5F8C\u306B\u53CD\u6620\u3055\u308C\u307E\u3059\u3002",
    roleLabelPrefix: "\u8868\u73FE \xB7 ",
    scenesSection: "\u30B9\u30C6\u30FC\u30B8\u80CC\u666F",
    sceneSearchAria: "\u80CC\u666F\u3092\u691C\u7D22",
    sceneSearchPlaceholder: "\u80CC\u666F\u540D\u307E\u305F\u306F\u30D5\u30A1\u30A4\u30EB\u540D\u3067\u691C\u7D22",
    sceneGroupAria: "\u80CC\u666F\u30AB\u30C6\u30B4\u30EA",
    groupScene: "\u30B7\u30FC\u30F3",
    groupOther: "\u305D\u306E\u4ED6",
    groupCustom: "\u30AB\u30B9\u30BF\u30E0",
    groupAll: "\u3059\u3079\u3066",
    sceneCount: "\u73FE\u5728\uFF1A{current}\uFF08\u5168 {total} \u679A\u4E2D {shown} \u679A\u8868\u793A\uFF09",
    sceneEmpty: "\u4E00\u81F4\u3059\u308B\u80CC\u666F\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u30AB\u30C6\u30B4\u30EA\u3092\u5207\u308A\u66FF\u3048\u3066\u307F\u3066\u304F\u3060\u3055\u3044\u3002",
    motionSection: "\u30E2\u30FC\u30B7\u30E7\u30F3\u30FB\u8868\u793A\u30FB\u8A00\u8A9E",
    motionToggle: "\u547C\u5438\u30E2\u30FC\u30B7\u30E7\u30F3\u3068\u8868\u60C5\u30D5\u30A7\u30FC\u30C9",
    portraitToggle: "\u30B9\u30C6\u30FC\u30BF\u30B9\u9854\u30A2\u30A4\u30B3\u30F3\u3092\u8868\u793A",
    textShadowToggle: "\u30C6\u30AD\u30B9\u30C8\u306E\u7E01\u53D6\u308A\u5F71",
    languageLabel: "UI \u8A00\u8A9E",
    customPackSection: "\u30AB\u30B9\u30BF\u30E0 VN \u30D1\u30C3\u30AF\uFF08\u4EFB\u610F\u306E\u7ACB\u3061\u7D75\u30FB\u80CC\u666F\uFF09",
    customPackIntro: "\u30B2\u30FC\u30E0\u672C\u4F53\u306A\u3057\u3067\u3082 PNG/JPG/WebP/SVG \u3092\u30A2\u30C3\u30D7\u30ED\u30FC\u30C9\u3057\u3066\u72EC\u81EA\u306E\u30AD\u30E3\u30E9\u7ACB\u3061\u7D75\u30FB\u80CC\u666F\u3092\u8FFD\u52A0\u3067\u304D\u307E\u3059\uFF08\u30ED\u30FC\u30AB\u30EB DSH \u306E\u307F\u306B\u4FDD\u5B58\uFF09\u3002",
    customPackName: "\u30D1\u30C3\u30AF\u540D",
    customPackNamePlaceholder: "\u4F8B\uFF1A\u30DE\u30A4\u76F8\u68D2\u30D1\u30C3\u30AF",
    customCharName: "\u30AD\u30E3\u30E9\u30AF\u30BF\u30FC\u540D\uFF08\u4EFB\u610F\uFF09",
    customCharNamePlaceholder: "\u4F8B\uFF1AAria",
    customNormalFile: "\u901A\u5E38\u7ACB\u3061\u7D75\uFF08PNG/WebP/SVG\uFF09",
    customHappyFile: "\u559C\u3073\u7ACB\u3061\u7D75\uFF08\u4EFB\u610F\uFF09",
    customConcernFile: "\u771F\u5263\uFF0F\u56F0\u308A\u7ACB\u3061\u7D75\uFF08\u4EFB\u610F\uFF09",
    customBgFile: "\u30AB\u30B9\u30BF\u30E0\u80CC\u666F\uFF08\u4EFB\u610F\uFF09",
    customPrompt: "\u53E3\u8ABF\u30AC\u30A4\u30C9\u30E9\u30A4\u30F3\uFF08\u4EFB\u610F\uFF09",
    customPromptPlaceholder: "\u4F8B\uFF1A\u4E01\u5BE7\u304B\u3064\u7C21\u6F54\u306B\u6280\u8853\u89E3\u8AAC\u3057\u3001\u5B8C\u4E86\u6642\u306B\u4E00\u8A00\u52B4\u3046\u3002",
    customUploadBtn: "\u30AB\u30B9\u30BF\u30E0\u30D1\u30C3\u30AF\u3092\u4FDD\u5B58",
    customUploading: "\u4FDD\u5B58\u4E2D\u2026",
    customDeleteBtn: "\u524A\u9664",
    customSavedOk: "\u30AB\u30B9\u30BF\u30E0\u30D1\u30C3\u30AF\u300C{name}\u300D\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F\u3002\u4E0A\u304B\u3089\u9078\u629E\u3067\u304D\u307E\u3059\u3002",
    customDeletedOk: "\u30AB\u30B9\u30BF\u30E0\u30D1\u30C3\u30AF\u300C{name}\u300D\u3092\u524A\u9664\u3057\u307E\u3057\u305F\u3002",
    customNeedAsset: "\u901A\u5E38\u7ACB\u3061\u7D75\u307E\u305F\u306F\u30AB\u30B9\u30BF\u30E0\u80CC\u666F\u3092\u5C11\u306A\u304F\u3068\u30821\u679A\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    customFailed: "\u5931\u6557\u3057\u307E\u3057\u305F\uFF1A{error}",
    customInstalledList: "\u8AAD\u307F\u8FBC\u307F\u6E08\u307F\u30AB\u30B9\u30BF\u30E0\u30D1\u30C3\u30AF",
    customNoneInstalled: "\u30AB\u30B9\u30BF\u30E0\u30D1\u30C3\u30AF\u306F\u307E\u3060\u3042\u308A\u307E\u305B\u3093\u3002",
    musicPlayerAria: "\u97F3\u697D\u30D7\u30EC\u30FC\u30E4\u30FC",
    musicBuiltInDemo: "\u30C7\u30E2\u97F3\u6E90",
    musicBuiltInGame: "\u30B2\u30FC\u30E0\u539F\u66F2",
    musicSourceGame: "Nekojishi \xB7 OST",
    musicSourceLocal: "\u30ED\u30FC\u30AB\u30EB\u97F3\u6E90",
    musicExpand: "\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3092\u958B\u304F",
    musicCollapse: "\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3092\u9589\u3058\u308B",
    musicSeekAria: "\u518D\u751F\u4F4D\u7F6E",
    musicPrev: "\u524D\u306E\u66F2",
    musicPlay: "\u518D\u751F",
    musicPause: "\u4E00\u6642\u505C\u6B62",
    musicNext: "\u6B21\u306E\u66F2",
    musicShuffle: "\u30B7\u30E3\u30C3\u30D5\u30EB",
    musicImport: "\u66F2\u307E\u305F\u306F\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3092\u8FFD\u52A0",
    musicVolume: "\u97F3\u91CF",
    musicVolumeAria: "\u97F3\u91CF\u30B9\u30E9\u30A4\u30C0\u30FC",
    musicPickFilesAria: "\u97F3\u58F0\u30FB\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3092\u9078\u629E",
    musicPlaylistAria: "\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u9078\u629E",
    musicAllTracks: "\u3059\u3079\u3066\u306E\u66F2",
    musicTracksUnit: "\u66F2",
    musicEmptyList: "\u518D\u751F\u53EF\u80FD\u306A\u66F2\u304C\u3042\u308A\u307E\u305B\u3093\u3002",
    musicDbError: "\u30ED\u30FC\u30AB\u30EB\u97F3\u697D\u30E9\u30A4\u30D6\u30E9\u30EA\u3092\u958B\u3051\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u5185\u8535\u97F3\u6E90\u306F\u518D\u751F\u3067\u304D\u307E\u3059\u3002",
    musicClickToPlay: "\u518D\u751F\u30DC\u30BF\u30F3\u3092\u62BC\u3057\u3066\u97F3\u697D\u3092\u958B\u59CB\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    musicLoadError: "\u66F2\u306E\u8AAD\u307F\u8FBC\u307F\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u5225\u306E\u66F2\u3092\u9078\u3076\u304B\u518D\u8AAD\u8FBC\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    musicCannotPlay: "\u3053\u306E\u66F2\u306F\u518D\u751F\u3067\u304D\u307E\u305B\u3093\u3002",
    musicLoading: "\u8AAD\u307F\u8FBC\u307F\u4E2D\u2026",
    musicImportedName: "\u8FFD\u52A0\u3057\u305F\u66F2",
    musicImportMissing: "\u53D6\u308A\u8FBC\u307F\u5B8C\u4E86\u3002{count} \u66F2\u304C\u898B\u3064\u304B\u308A\u307E\u305B\u3093\u3002\u97F3\u58F0\u30D5\u30A1\u30A4\u30EB\u3082\u4E00\u7DD2\u306B\u9078\u629E\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    musicImportDone: "{songs} \u66F2\u30FB{lists} \u4EF6\u306E\u30D7\u30EC\u30A4\u30EA\u30B9\u30C8\u3092\u53D6\u308A\u8FBC\u307F\u307E\u3057\u305F\u3002",
    musicImportFail: "\u53D6\u308A\u8FBC\u307F\u5931\u6557\uFF1A{error}",
    moods: {
      idle: "\u5F85\u6A5F\u4E2D",
      thinking: "\u601D\u8003\u4E2D",
      working: "\u4F5C\u696D\u4E2D",
      speaking: "\u8FD4\u4FE1\u4E2D",
      waiting: "\u56DE\u7B54\u5F85\u3061",
      approval: "\u627F\u8A8D\u5F85\u3061",
      finished: "\u30BF\u30FC\u30F3\u5B8C\u4E86",
      goal: "\u76EE\u6A19\u9054\u6210",
      failed: "\u30A8\u30E9\u30FC\u767A\u751F",
      stopped: "\u505C\u6B62\u6E08\u307F",
      offline: "\u5207\u65AD\u4E2D"
    }
  },
  en: {
    none: "None",
    modalSessions: "Load Session",
    modalAppearance: "Characters & Stage",
    close: "Close",
    sessionsHint: "Pick a session to continue. Uses native DSH history without rolling back files.",
    newChat: "New Chat",
    returnHome: "Return to stage",
    unnamedChat: "Untitled Session",
    running: "Running",
    resumeChat: "Continue",
    actionSessions: "Sessions",
    actionAppearance: "Characters & Stage",
    actionRestoreNative: "Switch to native UI",
    actionEnableTheme: "Enable VN stage",
    toggleLeftOpen: "Hide sidebar",
    toggleLeftClosed: "Show sidebar",
    toggleRightOpen: "Hide resource panel",
    toggleRightClosed: "Show resource panel",
    rightBarNotReady: "Select a workspace or open a conversation first.",
    appearanceIntro: "Characters and models are independent. Enabling character expression activates the matching skill or custom prompt for a single (or mirrored) character while keeping models, tools, and permissions intact.",
    demoModeHint: "Running lightweight demo stage. Import local Nekojishi assets or upload any custom sprite/background right below in Custom VN Packs.",
    leftCharacter: "Left Character",
    rightCharacter: "Right Character",
    personaSection: "Character Expression",
    personaToggle: "Enable character skill / prompt when one character is active",
    personaHint: "Adjusts phrasing only; model and tool permissions stay unchanged. Updates after any active turn finishes.",
    roleLabelPrefix: "Persona \xB7 ",
    scenesSection: "Stage Backgrounds",
    sceneSearchAria: "Search stage backgrounds",
    sceneSearchPlaceholder: "Search by title or filename",
    sceneGroupAria: "Background category",
    groupScene: "Scenes",
    groupOther: "Other",
    groupCustom: "Custom",
    groupAll: "All",
    sceneCount: "Current: {current}. Showing {shown} of {total} backgrounds.",
    sceneEmpty: "No matching backgrounds. Try switching categories.",
    motionSection: "Motion, Readability & Language",
    motionToggle: "Subtle breathing & expression fade",
    portraitToggle: "Show task-state portrait",
    textShadowToggle: "Text readability outline",
    languageLabel: "Interface Language",
    customPackSection: "Custom VN Packs (Bring Your Own Sprites / Backgrounds)",
    customPackIntro: "No game files needed. Upload PNG/JPG/WebP/SVG images to create local custom characters or backgrounds stored strictly inside your local DSH data directory.",
    customPackName: "Pack Name",
    customPackNamePlaceholder: "e.g. Studio Companion",
    customCharName: "Character Name (optional)",
    customCharNamePlaceholder: "e.g. Aria",
    customNormalFile: "Default Sprite (PNG/WebP/SVG)",
    customHappyFile: "Happy Sprite (optional)",
    customConcernFile: "Focused / Concerned Sprite (optional)",
    customBgFile: "Custom Background (optional)",
    customPrompt: "Persona Guideline (optional)",
    customPromptPlaceholder: "e.g. Keep technical answers crisp and encouraging upon completion.",
    customUploadBtn: "Save Custom Pack",
    customUploading: "Saving\u2026",
    customDeleteBtn: "Delete",
    customSavedOk: 'Saved custom pack "{name}". Select it above.',
    customDeletedOk: 'Removed custom pack "{name}".',
    customNeedAsset: "Select at least a default sprite or a custom background image.",
    customFailed: "Action failed: {error}",
    customInstalledList: "Installed Custom Packs",
    customNoneInstalled: "No custom packs installed yet.",
    musicPlayerAria: "Music Player",
    musicBuiltInDemo: "Built-in Demo",
    musicBuiltInGame: "Original OST",
    musicSourceGame: "Nekojishi \xB7 OST",
    musicSourceLocal: "Local Audio",
    musicExpand: "Expand playlists",
    musicCollapse: "Collapse playlists",
    musicSeekAria: "Playback position",
    musicPrev: "Previous track",
    musicPlay: "Play music",
    musicPause: "Pause music",
    musicNext: "Next track",
    musicShuffle: "Shuffle",
    musicImport: "Import tracks or playlists",
    musicVolume: "Volume",
    musicVolumeAria: "Music volume",
    musicPickFilesAria: "Choose audio or playlist files",
    musicPlaylistAria: "Music playlist",
    musicAllTracks: "All Music",
    musicTracksUnit: "tracks",
    musicEmptyList: "No playable tracks in this playlist.",
    musicDbError: "Could not open local music library; built-in audio remains available.",
    musicClickToPlay: "Click play to start music.",
    musicLoadError: "Could not load track. Try another track or re-import.",
    musicCannotPlay: "This track cannot be played right now.",
    musicLoading: "Loading track\u2026",
    musicImportedName: "Imported Tracks",
    musicImportMissing: "Imported. {count} track(s) missing; select the audio files together with the playlist.",
    musicImportDone: "Imported {songs} track(s) and {lists} playlist(s).",
    musicImportFail: "Import failed: {error}",
    moods: {
      idle: "Listening",
      thinking: "Thinking",
      working: "Working",
      speaking: "Replying",
      waiting: "Waiting for answer",
      approval: "Awaiting approval",
      finished: "Turn complete",
      goal: "Goal achieved",
      failed: "Issue encountered",
      stopped: "Stopped",
      offline: "Disconnected"
    }
  }
});

// src/state.mjs
var SCENES = Object.freeze(scenes_default);
var sceneMap = new Map(SCENES.map((scene) => [scene.id, scene]));
var DEFAULT_CUSTOM_CONTOUR = Object.freeze({ width: 420, height: 900, ratio: 420 / 900, rows: Array.from({ length: 128 }, () => [0.08, 0.92]) });
var DEFAULTS = Object.freeze({
  enabled: true,
  left: resource_pack_default.kind === "game" ? "tig" : "none",
  right: resource_pack_default.kind === "game" ? "lpdcat" : "none",
  scene: "night",
  motion: true,
  showPortrait: true,
  textShadow: true,
  persona: resource_pack_default.kind === "game",
  locale: "auto"
});
var CHARACTERS = Object.freeze({
  none: { name: "\u65E0", normal: null },
  tig: { name: "\u864E\u7237", normal: "tig-normal.png", happy: "tig-happy.png", concern: "tig-concern.png" },
  lpd: { name: "\u4E91\u8C79", normal: "lpd-normal.png", happy: "lpd-happy.png", concern: "lpd-concern.png" },
  lpdcat: { name: "\u77F3\u864E", normal: "lpdcat-normal.png", happy: "lpdcat-happy.png", concern: "lpdcat-concern.png" }
});
var MOODS = Object.freeze({
  idle: { label: "\u6B63\u5728\u503E\u542C", expression: "normal", portrait: "normal" },
  thinking: { label: "\u6B63\u5728\u601D\u8003", expression: "normal", portrait: "serious" },
  working: { label: "\u6B63\u5728\u6267\u884C", expression: "normal", portrait: "serious" },
  speaking: { label: "\u6B63\u5728\u56DE\u590D", expression: "happy", portrait: "normal" },
  waiting: { label: "\u7B49\u5F85\u4F60\u7684\u56DE\u7B54", expression: "concern", portrait: "confused" },
  approval: { label: "\u7B49\u5F85\u4F60\u7684\u786E\u8BA4", expression: "concern", portrait: "serious" },
  finished: { label: "\u672C\u8F6E\u5DF2\u5B8C\u6210", expression: "happy", portrait: "laugh" },
  goal: { label: "\u76EE\u6807\u5DF2\u5B8C\u6210", expression: "happy", portrait: "laugh" },
  failed: { label: "\u9047\u5230\u95EE\u9898", expression: "concern", portrait: "difficult" },
  stopped: { label: "\u5DF2\u505C\u6B62", expression: "normal", portrait: "difficult" },
  offline: { label: "\u8FDE\u63A5\u4E2D\u65AD", expression: "concern", portrait: "confused" }
});
function buildCharacterRegistry(customPacks = []) {
  const registry = { ...CHARACTERS };
  for (const pack of customPacks ?? []) {
    for (const ch of pack.characters ?? []) {
      if (ch && typeof ch.key === "string" && ch.key.startsWith("custom:")) {
        registry[ch.key] = {
          name: ch.name,
          custom: true,
          packId: pack.id,
          packName: pack.name,
          normal: ch.normalUrl,
          happy: ch.happyUrl ?? ch.normalUrl,
          concern: ch.concernUrl ?? ch.normalUrl,
          portrait: ch.portraitUrl ?? ch.normalUrl,
          prompt: ch.prompt ?? ""
        };
      }
    }
  }
  return registry;
}
function roleForSelection(left, right, enabled = true, characters = CHARACTERS) {
  if (!enabled) return null;
  const roles = [...new Set([left, right].filter((role) => role && role !== "none" && Object.hasOwn(characters, role)))];
  return roles.length === 1 ? roles[0] : null;
}

// src/custom-pack.mjs
import { createReadStream } from "node:fs";
import { mkdir, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
var PACK_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;
var ITEM_ID_RE = /^[a-z0-9][a-z0-9_-]{0,47}$/;
var SAFE_FILE_RE = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}\.(png|jpg|jpeg|webp|svg)$/i;
var MAX_FILE_BYTES = 5 * 1024 * 1024;
var MAX_REQUEST_BYTES = 16 * 1024 * 1024;
var MIME_BY_EXT = Object.freeze({
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml"
});
function customPacksRoot() {
  const base = process.env.DSH_HOME ?? fileURLToPath(new URL("../.local-state/", import.meta.url));
  return resolve(join(base, "customizations", "nekojishi", "custom-packs"));
}
function slugifyId(raw, fallback = "pack") {
  const clean = String(raw || "").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^[^a-z0-9]+|[-_]+$/g, "").slice(0, 40);
  return clean || `${fallback}-${Date.now().toString(36)}`;
}
function isValidPackId(id) {
  return typeof id === "string" && PACK_ID_RE.test(id);
}
function validateImageBuffer(buf, ext) {
  if (!Buffer.isBuffer(buf) || buf.length === 0 || buf.length > MAX_FILE_BYTES) return false;
  const lower = ext.toLowerCase();
  if (lower === ".png") {
    return buf.length >= 8 && buf[0] === 137 && buf[1] === 80 && buf[2] === 78 && buf[3] === 71;
  }
  if (lower === ".jpg" || lower === ".jpeg") {
    return buf.length >= 3 && buf[0] === 255 && buf[1] === 216 && buf[2] === 255;
  }
  if (lower === ".webp") {
    return buf.length >= 12 && buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  }
  if (lower === ".svg") {
    const text = buf.toString("utf8");
    if (!/<svg[\s>]/i.test(text)) return false;
    if (/<script[\s>]|on[a-z]+\s*=|javascript:/i.test(text)) return false;
    return true;
  }
  return false;
}
function decodeDataUrlOrBase64(input) {
  if (!input || typeof input !== "object") return null;
  const filename = String(input.filename || "");
  const rawExt = extname(filename).toLowerCase();
  if (!Object.hasOwn(MIME_BY_EXT, rawExt)) {
    throw new Error(`Unsupported image extension: ${rawExt || "(none)"}`);
  }
  let b64 = String(input.data || "");
  const comma = b64.indexOf(",");
  if (b64.startsWith("data:") && comma >= 0) b64 = b64.slice(comma + 1);
  const buf = Buffer.from(b64, "base64");
  if (!validateImageBuffer(buf, rawExt)) {
    throw new Error(`Invalid or unsafe image file: ${filename}`);
  }
  return { ext: rawExt, buf };
}
function sanitizeManifest(packId, raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = String(raw.name || packId).trim().slice(0, 80) || packId;
  const author = String(raw.author || "Local User").trim().slice(0, 60);
  const allowedFiles = /* @__PURE__ */ new Set();
  const characters = [];
  const scenes = [];
  for (const ch of Array.isArray(raw.characters) ? raw.characters : []) {
    if (!ch || typeof ch !== "object" || !ITEM_ID_RE.test(String(ch.id || ""))) continue;
    const normal = String(ch.normal || "");
    if (!SAFE_FILE_RE.test(normal)) continue;
    const happy = SAFE_FILE_RE.test(String(ch.happy || "")) ? String(ch.happy) : normal;
    const concern = SAFE_FILE_RE.test(String(ch.concern || "")) ? String(ch.concern) : normal;
    const portrait = SAFE_FILE_RE.test(String(ch.portrait || "")) ? String(ch.portrait) : normal;
    for (const f of [normal, happy, concern, portrait]) allowedFiles.add(f);
    characters.push({
      key: `custom:${packId}:${ch.id}`,
      id: ch.id,
      packId,
      name: String(ch.name || ch.id).trim().slice(0, 40) || ch.id,
      normalUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(normal)}`,
      happyUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(happy)}`,
      concernUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(concern)}`,
      portraitUrl: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(portrait)}`,
      prompt: typeof ch.prompt === "string" ? ch.prompt.trim().slice(0, 2e3) : ""
    });
  }
  for (const sc of Array.isArray(raw.scenes) ? raw.scenes : []) {
    if (!sc || typeof sc !== "object" || !ITEM_ID_RE.test(String(sc.id || ""))) continue;
    const file = String(sc.file || "");
    if (!SAFE_FILE_RE.test(file)) continue;
    allowedFiles.add(file);
    scenes.push({
      id: `custom:${packId}:${sc.id}`,
      packId,
      label: String(sc.label || sc.id).trim().slice(0, 60) || sc.id,
      file,
      url: `/nekojishi-custom/${encodeURIComponent(packId)}/${encodeURIComponent(file)}`,
      source: `custom/${packId}/${file}`,
      group: "\u81EA\u5B9A\u4E49"
    });
  }
  return { id: packId, name, author, characters, scenes, allowedFiles: [...allowedFiles] };
}
async function loadCustomPacks(root = customPacksRoot()) {
  const packs = [];
  let entries;
  try {
    entries = await readdir(root, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return packs;
    throw error;
  }
  for (const entry of entries) {
    if (!entry.isDirectory() || !isValidPackId(entry.name)) continue;
    try {
      const raw = JSON.parse(await readFile(join(root, entry.name, "pack.json"), "utf8"));
      const clean = sanitizeManifest(entry.name, raw);
      if (clean && (clean.characters.length || clean.scenes.length)) packs.push(clean);
    } catch {
    }
  }
  return packs.sort((a, b) => a.id.localeCompare(b.id));
}
async function saveUploadedCustomPack(payload, root = customPacksRoot()) {
  if (!payload || typeof payload !== "object") throw new Error("Invalid JSON payload.");
  const name = String(payload.name || "").trim().slice(0, 80);
  if (!name) throw new Error("Pack name is required.");
  const packId = isValidPackId(payload.id) ? payload.id : slugifyId(name, "pack");
  const normalDecoded = payload.normal ? decodeDataUrlOrBase64(payload.normal) : null;
  const happyDecoded = payload.happy ? decodeDataUrlOrBase64(payload.happy) : null;
  const concernDecoded = payload.concern ? decodeDataUrlOrBase64(payload.concern) : null;
  const bgDecoded = payload.background ? decodeDataUrlOrBase64(payload.background) : null;
  if (!normalDecoded && !bgDecoded) {
    throw new Error("Provide at least a default character sprite or a background image.");
  }
  const packDir = resolve(join(root, packId));
  if (!packDir.startsWith(resolve(root))) throw new Error("Invalid pack path.");
  await mkdir(packDir, { recursive: true });
  const characters = [];
  const scenes = [];
  if (normalDecoded) {
    const charName = String(payload.characterName || name).trim().slice(0, 40) || name;
    const charId = slugifyId(charName, "char");
    const normalFile = `${charId}-normal${normalDecoded.ext}`;
    await writeFile(join(packDir, normalFile), normalDecoded.buf);
    let happyFile = normalFile;
    let concernFile = normalFile;
    if (happyDecoded) {
      happyFile = `${charId}-happy${happyDecoded.ext}`;
      await writeFile(join(packDir, happyFile), happyDecoded.buf);
    }
    if (concernDecoded) {
      concernFile = `${charId}-concern${concernDecoded.ext}`;
      await writeFile(join(packDir, concernFile), concernDecoded.buf);
    }
    characters.push({
      id: charId,
      name: charName,
      normal: normalFile,
      happy: happyFile,
      concern: concernFile,
      portrait: normalFile,
      prompt: typeof payload.prompt === "string" ? payload.prompt.trim().slice(0, 2e3) : ""
    });
  }
  if (bgDecoded) {
    const bgId = slugifyId(payload.backgroundLabel || `${packId}-bg`, "bg");
    const bgFile = `bg-${bgId}${bgDecoded.ext}`;
    await writeFile(join(packDir, bgFile), bgDecoded.buf);
    scenes.push({
      id: bgId,
      label: String(payload.backgroundLabel || name).trim().slice(0, 60) || name,
      file: bgFile
    });
  }
  const manifest = {
    id: packId,
    name,
    author: String(payload.author || "Local User").trim().slice(0, 60),
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    characters,
    scenes
  };
  await writeFile(join(packDir, "pack.json"), JSON.stringify(manifest, null, 2), "utf8");
  return sanitizeManifest(packId, manifest);
}
async function deleteCustomPack(packId, root = customPacksRoot()) {
  if (!isValidPackId(packId)) throw new Error("Invalid pack id.");
  const packDir = resolve(join(root, packId));
  if (!packDir.startsWith(resolve(root))) throw new Error("Invalid pack path.");
  await rm(packDir, { recursive: true, force: true });
}
async function installCustomPacks(ctx, onChanged = () => {
}) {
  const sendJson = (res, status, value) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(value));
  };
  ctx.effect(
    () => ctx.webServer.register({
      kind: "exact",
      path: "/nekojishi-ui/custom-packs",
      handler: async (req, res) => {
        if (req.method === "GET") {
          const packs = await loadCustomPacks();
          sendJson(res, 200, { packs });
          return;
        }
        if (req.method === "POST") {
          let size = 0;
          const chunks = [];
          for await (const chunk of req) {
            size += chunk.length;
            if (size > MAX_REQUEST_BYTES) {
              sendJson(res, 413, { error: "Payload too large (max 16 MB)." });
              return;
            }
            chunks.push(chunk);
          }
          let body;
          try {
            body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          } catch {
            sendJson(res, 400, { error: "Invalid JSON payload." });
            return;
          }
          try {
            const saved = await saveUploadedCustomPack(body);
            await onChanged();
            sendJson(res, 201, { pack: saved, packs: await loadCustomPacks() });
          } catch (error) {
            sendJson(res, 400, { error: error.message });
          }
          return;
        }
        sendJson(res, 405, { error: "Method not allowed." });
      }
    }),
    "nekojishi: custom-packs api"
  );
  ctx.effect(
    () => ctx.webServer.register({
      kind: "prefix",
      path: "/nekojishi-ui/custom-packs/",
      handler: async (req, res) => {
        if (req.method !== "DELETE") {
          sendJson(res, 405, { error: "DELETE required." });
          return;
        }
        let packId;
        try {
          packId = decodeURIComponent(
            new URL(req.url, "http://localhost").pathname.slice("/nekojishi-ui/custom-packs/".length)
          );
        } catch {
          sendJson(res, 400, { error: "Malformed pack id." });
          return;
        }
        if (!isValidPackId(packId)) {
          sendJson(res, 400, { error: "Invalid pack id." });
          return;
        }
        await deleteCustomPack(packId);
        await onChanged();
        sendJson(res, 200, { deleted: packId, packs: await loadCustomPacks() });
      }
    }),
    "nekojishi: custom-packs delete"
  );
  ctx.effect(
    () => ctx.webServer.register({
      kind: "prefix",
      path: "/nekojishi-custom",
      handler: async (req, res) => {
        if (req.method !== "GET" && req.method !== "HEAD") {
          res.writeHead(405);
          res.end();
          return;
        }
        let rel;
        try {
          rel = decodeURIComponent(new URL(req.url, "http://localhost").pathname.slice("/nekojishi-custom/".length));
        } catch {
          res.writeHead(400);
          res.end();
          return;
        }
        const parts = rel.split("/");
        if (parts.length !== 2) {
          res.writeHead(404);
          res.end();
          return;
        }
        const [packId, filename] = parts;
        if (!isValidPackId(packId) || !SAFE_FILE_RE.test(filename)) {
          res.writeHead(404);
          res.end();
          return;
        }
        const packs = await loadCustomPacks();
        const pack = packs.find((p) => p.id === packId);
        if (!pack || !pack.allowedFiles.includes(filename)) {
          res.writeHead(404);
          res.end();
          return;
        }
        const root = customPacksRoot();
        const filePath = resolve(join(root, packId, filename));
        if (!filePath.startsWith(resolve(join(root, packId)))) {
          res.writeHead(404);
          res.end();
          return;
        }
        let info;
        try {
          info = await stat(filePath);
        } catch {
          res.writeHead(404);
          res.end();
          return;
        }
        const etag = `"${info.size}-${Math.floor(info.mtimeMs)}"`;
        if (req.headers["if-none-match"] === etag) {
          res.writeHead(304);
          res.end();
          return;
        }
        const type = MIME_BY_EXT[extname(filename).toLowerCase()] ?? "application/octet-stream";
        res.writeHead(200, {
          "Content-Type": type,
          "Content-Length": info.size,
          "Cache-Control": "private, max-age=86400",
          ETag: etag,
          "X-Content-Type-Options": "nosniff"
        });
        if (req.method === "HEAD") {
          res.end();
          return;
        }
        const stream = createReadStream(filePath);
        stream.on("error", () => res.destroy());
        stream.pipe(res);
      }
    }),
    "nekojishi: custom-packs assets"
  );
}

// src/host-persona.mjs
async function installPersona(ctx) {
  const root = fileURLToPath2(new URL("../skills/", import.meta.url));
  const builtinDefinitions = /* @__PURE__ */ new Map();
  for (const role of ["tig", "lpd", "lpdcat"]) {
    const folder = join2(root, "nekojishi-" + role);
    const path = join2(folder, "SKILL.md");
    const raw = await readFile2(path, "utf8");
    const content = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "").trim();
    const description = raw.match(/^description:\s*(.+)$/m)?.[1] ?? CHARACTERS[role].name;
    builtinDefinitions.set(role, { content, folder, custom: false });
    ctx.skills.register({ name: "nekojishi-" + role, description, content, path, source: "bundled", resourceBase: { kind: "directory", path: folder } });
  }
  let customDefinitions = /* @__PURE__ */ new Map();
  let registry = { ...CHARACTERS };
  const refreshCustom = async () => {
    const packs = await loadCustomPacks();
    const nextDefs = /* @__PURE__ */ new Map();
    for (const pack of packs) {
      for (const ch of pack.characters) {
        if (ch.prompt) {
          nextDefs.set(ch.key, { content: ch.prompt, name: ch.name, packName: pack.name, custom: true });
        }
      }
    }
    customDefinitions = nextDefs;
    registry = buildCharacterRegistry(packs);
  };
  await refreshCustom();
  const lookupDefinition = (role) => builtinDefinitions.get(role) ?? customDefinitions.get(role) ?? null;
  const isKnownRole = (role) => builtinDefinitions.has(role) || Object.hasOwn(registry, role) && role !== "none";
  const stateDirectory = join2(process.env.DSH_HOME ?? fileURLToPath2(new URL("../.local-state/", import.meta.url)), "customizations", "nekojishi");
  const stateFile = join2(stateDirectory, "role-bindings.json");
  let bindings = {}, defaultRole = null;
  try {
    const saved = JSON.parse(await readFile2(stateFile, "utf8"));
    defaultRole = isKnownRole(saved.defaultRole) ? saved.defaultRole : null;
    for (const [id, role] of Object.entries(saved.bindings ?? saved)) {
      if (/^[\w-]{1,160}$/.test(id) && (role === null || isKnownRole(role))) bindings[id] = role;
    }
  } catch (error) {
    if (error.code !== "ENOENT") ctx.logger.warn("Nekojishi role bindings could not be read");
  }
  let pending = Promise.resolve();
  const save = () => {
    const data = JSON.stringify({ defaultRole, bindings }, null, 2);
    pending = pending.catch(() => {
    }).then(async () => {
      await mkdir2(stateDirectory, { recursive: true });
      await writeFile2(stateFile + ".tmp", data);
      await rename(stateFile + ".tmp", stateFile);
    });
    return pending;
  };
  ctx.systemPrompt.context({
    name: "nekojishi:character-expression",
    order: 850,
    required: true,
    interpolate: false,
    text: (context) => {
      const id = context.agent?.id ?? context.scope?.id;
      const role = Object.hasOwn(bindings, id) ? bindings[id] : defaultRole;
      const skill = lookupDefinition(role);
      if (skill) {
        if (skill.custom) {
          return `<nekojishi-character-expression custom="true" role="${role}" name="${skill.name}">
${skill.content}
\u4EC5\u8C03\u6574\u8868\u8FBE\u53E3\u543B\uFF0C\u4FDD\u6301\u539F\u6709\u6A21\u578B\u3001\u5DE5\u5177\u6743\u9650\u4E0E\u771F\u5B9E\u5B8C\u6210\u5224\u65AD\u4E0D\u53D8\u3002
</nekojishi-character-expression>`;
        }
        return `<nekojishi-character-expression skill="nekojishi-${role}">
${skill.content}
\u6280\u80FD\u8D44\u6E90\u76EE\u5F55\uFF1A${skill.folder}
</nekojishi-character-expression>`;
      }
      return Object.hasOwn(bindings, id) ? '<nekojishi-character-expression active="false">\u5F53\u524D\u5DF2\u5173\u95ED\u4EBA\u7269\u8868\u8FBE\u3002\u5386\u53F2\u89D2\u8272\u53F0\u8BCD\u4EC5\u4F5C\u5BF9\u8BDD\u8BB0\u5F55\uFF0C\u672C\u6B21\u4EFB\u52A1\u4F7F\u7528\u539F\u751F Agent \u7684\u4E13\u4E1A\u8868\u8FBE\uFF0C\u7EE7\u7EED\u539F\u4EFB\u52A1\u4E0E\u5DE5\u5177\u6743\u9650\u3002</nekojishi-character-expression>' : "";
    }
  });
  ctx.effect(() => ctx.webServer.register({
    kind: "exact",
    path: "/nekojishi-ui/persona",
    handler: async (req, res) => {
      const send = (status, value) => {
        res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
        res.end(JSON.stringify(value));
      };
      if (req.method !== "POST") {
        send(405, { error: "POST required" });
        return;
      }
      let size = 0, chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 4096) {
          send(413, { error: "Request too large" });
          return;
        }
        chunks.push(chunk);
      }
      let body;
      try {
        body = JSON.parse(Buffer.concat(chunks));
      } catch {
        send(400, { error: "Invalid JSON" });
        return;
      }
      const { sessionId, left, right, enabled } = body;
      if (sessionId !== null && (typeof sessionId !== "string" || !/^[\w-]{1,160}$/.test(sessionId)) || !Object.hasOwn(registry, left) || !Object.hasOwn(registry, right) || typeof enabled !== "boolean") {
        send(400, { error: "Invalid character selection" });
        return;
      }
      const role = roleForSelection(left, right, enabled, registry);
      const previous = sessionId === null ? defaultRole : bindings[sessionId] ?? null;
      const defaultChanged = defaultRole !== role;
      defaultRole = role;
      if (sessionId !== null) bindings[sessionId] = role;
      if (previous !== role || defaultChanged) {
        await save();
        ctx.emit("system-prompt/change");
      }
      const skillId = role ? role.startsWith("custom:") ? role : "nekojishi-" + role : null;
      send(200, { role, skill: skillId });
    }
  }), "nekojishi: session character binding");
  return { refreshCustom };
}

// src/index.mjs
var inject = ["webServer", "skills", "systemPrompt"];
async function apply(ctx) {
  const persona = await installPersona(ctx);
  await installCustomPacks(ctx, async () => {
    await persona.refreshCustom();
    ctx.emit("system-prompt/change");
  });
  const root = fileURLToPath3(new URL(resource_pack_default.kind === "game" ? "../assets/" : "../demo-assets/", import.meta.url));
  let manifest;
  try {
    manifest = JSON.parse(await readFile3(join3(root, "manifest.json"), "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    ctx.logger.warn("Nekojishi resources are not imported. Native UI remains available; follow the repository local-import instructions.");
    return;
  }
  const whitelist = new Set(manifest.files);
  ctx.effect(() => ctx.webServer.register({ kind: "prefix", path: "/nekojishi-assets", handler: async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405);
      res.end();
      return;
    }
    let name;
    try {
      name = decodeURIComponent(new URL(req.url, "http://localhost").pathname.slice("/nekojishi-assets/".length));
    } catch {
      res.writeHead(400);
      res.end();
      return;
    }
    if (!whitelist.has(name)) {
      res.writeHead(404);
      res.end();
      return;
    }
    const actual = manifest.aliases?.[name] ?? name;
    if (actual.includes("/") || actual.includes("\\") || actual === "..") {
      res.writeHead(404);
      res.end();
      return;
    }
    const file = join3(root, actual);
    let info;
    try {
      info = await stat2(file);
    } catch {
      res.writeHead(404);
      res.end();
      return;
    }
    const etag = `"${info.size}-${Math.floor(info.mtimeMs)}"`;
    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304);
      res.end();
      return;
    }
    const type = actual.endsWith(".svg") ? "image/svg+xml" : actual.endsWith(".wav") ? "audio/wav" : actual.endsWith(".png") ? "image/png" : actual.endsWith(".jpg") ? "image/jpeg" : actual.endsWith(".mp3") ? "audio/mpeg" : "application/json; charset=utf-8";
    let start = 0, end = info.size - 1, status = 200;
    if (req.headers.range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
      if (match) {
        start = match[1] ? Number(match[1]) : Math.max(0, info.size - Number(match[2]));
        end = match[1] && match[2] ? Math.min(end, Number(match[2])) : end;
        status = 206;
      } else start = info.size;
      if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= info.size) {
        res.writeHead(416, { "Content-Range": `bytes */${info.size}` });
        res.end();
        return;
      }
    }
    res.writeHead(status, { "Content-Type": type, "Content-Length": end - start + 1, "Accept-Ranges": "bytes", ...status === 206 ? { "Content-Range": `bytes ${start}-${end}/${info.size}` } : {}, "Cache-Control": "private, max-age=86400", "ETag": etag, "X-Content-Type-Options": "nosniff" });
    if (req.method === "HEAD") {
      res.end();
      return;
    }
    const stream = createReadStream2(file, { start, end });
    stream.on("error", () => res.destroy());
    stream.pipe(res);
  } }), "nekojishi: assets");
}
export {
  apply,
  inject
};
//# sourceMappingURL=index.js.map
