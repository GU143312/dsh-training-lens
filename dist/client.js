window.__ModuleLoader__.load({ id: "dsh-training-lens", factory(require) { const module = {exports: {}}; const exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client.js
var client_exports = {};
__export(client_exports, {
  LensPanel: () => LensPanel,
  apply: () => apply,
  dashboardUrl: () => dashboardUrl,
  inject: () => inject
});
module.exports = __toCommonJS(client_exports);
var import_react = __toESM(require("react"), 1);

// src/wire.js
var stringCodec = (name, limit) => ({
  mode: "strict",
  typeSymbol: `dsh-training-lens#${name}`,
  create: () => ({
    parse(value) {
      if (typeof value !== "string" || value.length > limit)
        throw new Error("Invalid Training Lens request.");
      return value;
    }
  })
});
var TYPERT_REMOTE = {
  package: "dsh-training-lens",
  descriptors: [
    {
      id: "dsh-training-lens#trainingLens/control",
      service: "trainingLens",
      namespace: "trainingLens",
      method: "control",
      invocation: { kind: "direct" },
      parameters: [
        {
          name: "request",
          wire: "request",
          source: "json",
          codec: stringCodec("request", 2e4)
        }
      ],
      result: stringCodec("result", 4e4)
    }
  ]
};
var TYPERT = {
  package: "dsh-training-lens",
  face: "host",
  schemas: [],
  model: { services: [], events: [], objects: [] },
  invocations: TYPERT_REMOTE.descriptors
};

// src/client.js
var h = import_react.default.createElement;
var demoDocument = '<!doctype html>\n<html lang="zh-CN" data-offline>\n  <head>\n    <meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src blob:; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; form-action \'none\'; base-uri \'none\'">\n    <meta name="viewport" content="width=device-width,initial-scale=1" />\n    <title>Training Lens \xB7 \u8BAD\u7EC3\u89C6\u7A97</title>\n    <style>* {\n  box-sizing: border-box;\n}\n:root {\n  --ink: #112d2b;\n  --muted: #607473;\n  --line: #dbe4df;\n  --paper: #f4f7f5;\n  --sea: #007d6a;\n  --orange: #c15b21;\n  --night: #103e39;\n  --light: #e1f4ec;\n}\nbody {\n  margin: 0;\n  font:\n    14px/1.5 "Segoe UI",\n    "Microsoft YaHei UI",\n    "PingFang SC",\n    system-ui,\n    sans-serif;\n  color: var(--ink);\n  background: var(--paper);\n  -webkit-font-smoothing: antialiased;\n  font-variant-numeric: tabular-nums;\n}\nbutton,\nselect {\n  font: inherit;\n  color: inherit;\n  border: 0;\n  background: none;\n  cursor: pointer;\n}\nbutton:focus-visible,\nselect:focus-visible,\na:focus-visible,\n[tabindex]:focus-visible {\n  outline: 3px solid #31a893;\n  outline-offset: 3px;\n}\na {\n  color: var(--sea);\n  text-underline-offset: 4px;\n}\n[hidden] {\n  display: none !important;\n}\nh1,\nh2,\nh3,\np {\n  margin: 0;\n}\n.shell {\n  width: min(1220px, 93%);\n  margin: auto;\n}\nheader {\n  background: white;\n  border-bottom: 1px solid var(--line);\n}\n.bar,\n.row,\n.logo,\nnav,\n.segment,\n.flag,\n.runselect,\n.intro,\n.legend,\n.actions,\n.dashfoot {\n  display: flex;\n  align-items: center;\n}\n.bar {\n  height: 68px;\n  gap: 44px;\n}\n.logo {\n  gap: 10px;\n  white-space: nowrap;\n  line-height: 1;\n  font-weight: 680;\n  letter-spacing: -0.4px;\n  font-size: 19px;\n}\n.logo svg {\n  height: 36px;\n  width: 36px;\n}\n.logo span {\n  letter-spacing: 0;\n  font-weight: 500;\n  color: var(--muted);\n  font-size: 14px;\n  margin-left: 2px;\n}\nnav {\n  height: 100%;\n  gap: 24px;\n}\nnav button {\n  font-size: 14px;\n  height: 100%;\n  padding: 3px 3px 0;\n  border-bottom: 3px solid transparent;\n  color: var(--muted);\n}\nnav button[aria-pressed="true"] {\n  color: var(--sea);\n  font-weight: 650;\n  border-color: var(--sea);\n}\n.flag {\n  margin-left: auto;\n  gap: 8px;\n  font-size: 12px;\n  color: #5b706a;\n  font-weight: 500;\n}\n.flag i,\n.dot {\n  display: inline-block;\n  height: 7px;\n  width: 7px;\n  border-radius: 50%;\n  background: #42a482;\n}\n.intro {\n  justify-content: space-between;\n  margin: 21px 0 17px;\n  gap: 12px;\n}\n.runselect {\n  gap: 14px;\n  min-width: 0;\n}\n.eyebrow {\n  font-size: 11px;\n  letter-spacing: 1.5px;\n  color: var(--muted);\n  font-weight: 650;\n  text-transform: uppercase;\n}\n.runselect label {\n  white-space: nowrap;\n  font-size: 13px;\n  color: var(--muted);\n}\n.select {\n  position: relative;\n  max-width: 100%;\n  min-width: 0;\n}\n.select select {\n  font-weight: 680;\n  font-size: 20px;\n  padding: 3px 30px 3px 0;\n  appearance: none;\n  max-width: 100%;\n  letter-spacing: -0.25px;\n}\n.select:after {\n  content: "";\n  pointer-events: none;\n  position: absolute;\n  right: 5px;\n  top: 38%;\n  width: 7px;\n  height: 7px;\n  border-right: 2px solid var(--sea);\n  border-bottom: 2px solid var(--sea);\n  transform: rotate(45deg);\n}\n.runstep {\n  font:\n    13px/1.5 Consolas,\n    monospace;\n  padding-left: 16px;\n  border-left: 1px solid #c9d6d0;\n  color: var(--muted);\n  white-space: nowrap;\n}\n.readonly {\n  font-size: 13px;\n  color: #4d6961;\n  gap: 7px;\n}\n.readonly svg {\n  width: 16px;\n  height: 16px;\n}\n.grid {\n  display: grid;\n  grid-template-columns: minmax(0, 2.22fr) minmax(278px, 1fr);\n  gap: 16px;\n}\n.panel {\n  min-width: 0;\n  background: white;\n  border: 1px solid var(--line);\n  border-radius: 18px;\n  box-shadow: 0 2px 4px #12383003;\n}\n.plotpanel {\n  padding: 21px 24px 13px;\n}\n.spread {\n  justify-content: space-between;\n  gap: 14px;\n}\nh2 {\n  font-size: 19px;\n  letter-spacing: -0.3px;\n  font-weight: 660;\n}\n.segment {\n  background: #eff3f1;\n  border-radius: 9px;\n  padding: 3px;\n  gap: 1px;\n}\n.segment button {\n  white-space: nowrap;\n  border-radius: 7px;\n  color: var(--muted);\n  padding: 5px 12px;\n  font-size: 12px;\n}\n.segment button[aria-pressed="true"] {\n  background: white;\n  box-shadow: 0 1px 4px #0e36241c;\n  color: var(--night);\n  font-weight: 650;\n}\n.legend {\n  gap: 32px;\n  margin: 14px 0 6px;\n  min-height: 55px;\n}\n.series {\n  display: grid;\n  grid-template-columns: auto 1fr;\n  align-items: baseline;\n  column-gap: 9px;\n}\n.series label {\n  grid-column: 1/-1;\n  color: #425954;\n  font-weight: 550;\n  font-size: 13px;\n}\n.series i {\n  display: inline-block;\n  width: 18px;\n  height: 3px;\n  border-radius: 6px;\n  margin-right: 7px;\n  vertical-align: 3px;\n}\n.series b {\n  font-size: 26px;\n  letter-spacing: -0.75px;\n  line-height: 1.25;\n  font-weight: 645;\n}\nsmall,\n.sub {\n  font-size: 12px;\n  color: var(--muted);\n}\n.chart {\n  width: 100%;\n  height: clamp(225px, 33vh, 322px);\n  position: relative;\n  touch-action: pan-y;\n  cursor: crosshair;\n}\n.chart svg {\n  display: block;\n  width: 100%;\n  height: 100%;\n  overflow: visible;\n}\nsvg text {\n  font-family: inherit;\n  font-variant-numeric: tabular-nums;\n}\n.hint {\n  padding: 7px 0 0;\n  font-size: 12px;\n  min-height: 32px;\n  color: var(--muted);\n  display: flex;\n  align-items: center;\n  gap: 11px;\n  flex-wrap: wrap;\n}\n.hint b {\n  font-weight: 620;\n  color: #223f39;\n}\n.insight {\n  overflow: hidden;\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  padding: 24px 26px 20px;\n  background: var(--night);\n  color: #f3fff9;\n  border-color: var(--night);\n}\n.insight .row {\n  gap: 8px;\n}\n.insight .eyebrow {\n  font-size: 13px;\n  letter-spacing: 0.7px;\n  color: #b3decb;\n  font-weight: 550;\n}\n.insight .big {\n  font-size: clamp(36px, 3.9vw, 50px);\n  font-weight: 590;\n  letter-spacing: -1.6px;\n  line-height: 1.2;\n  margin: 10px 0 3px;\n}\n.insight p {\n  color: #c2ded6;\n  font-size: 13px;\n  line-height: 1.65;\n}\n.insight .div {\n  border-top: 1px solid #ffffff2e;\n  margin: 19px 0 15px;\n}\n.insight h3 {\n  font-size: 16px;\n  letter-spacing: 0.1px;\n  margin: 0 0 10px;\n  font-weight: 620;\n}\n.insight .srow {\n  display: flex;\n  justify-content: space-between;\n  margin: 7px 0;\n  font-size: 14px;\n  align-items: center;\n  color: #d1e4de;\n}\n.insight .srow strong {\n  font-size: 19px;\n  font-weight: 610;\n}\n.insight .note {\n  font-size: 12px;\n  color: #b3d2ca;\n  margin-top: auto;\n  padding-top: 12px;\n}\n.insight .sidebtn {\n  font-size: 13px;\n  color: white;\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding: 12px 0 0;\n  font-weight: 600;\n  width: max-content;\n}\n.insight .sidebtn:hover {\n  text-decoration: underline;\n  text-underline-offset: 4px;\n}\n.cards {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 14px;\n  margin-top: 15px;\n}\n.metric {\n  display: block;\n  position: relative;\n  padding: 16px 18px;\n  text-align: left;\n  border-radius: 14px;\n  transition:\n    background 0.15s,\n    border-color 0.15s;\n}\n.metric:hover,\n.metric[aria-pressed="true"] {\n  background: #eefbf6;\n  border-color: #33977c;\n}\n.metric .row {\n  justify-content: space-between;\n  gap: 6px;\n  align-items: center;\n}\n.metric .name {\n  font-size: 13px;\n  font-weight: 570;\n  color: #495f59;\n}\n.metric .name span {\n  color: #6b8279;\n  font-size: 15px;\n}\n.metric strong {\n  font-size: 23px;\n  font-weight: 650;\n  letter-spacing: -0.5px;\n  margin: 5px 0 2px;\n}\n.metric svg {\n  width: 38%;\n  height: 30px;\n}\n.metric small {\n  word-break: break-word;\n  font:\n    12px/1.4 Consolas,\n    monospace;\n}\n.dashfoot {\n  font-size: 12px;\n  color: var(--muted);\n  gap: 8px;\n  padding: 16px 0 30px;\n  justify-content: space-between;\n}\n.dashfoot button,\n.linkbtn {\n  font-size: 13px;\n  font-weight: 610;\n  color: var(--sea);\n  padding: 4px 0;\n}\n.dashfoot button:hover,\n.linkbtn:hover {\n  text-decoration: underline;\n}\n.bar {\n  gap: 30px;\n}\n.actions {\n  gap: 7px;\n  flex-wrap: wrap;\n}\n.actions button,\n.outline,\n.solid,\n.close {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  font-size: 13px;\n  font-weight: 550;\n  padding: 7px 10px;\n  border-radius: 9px;\n  white-space: nowrap;\n}\n.actions button:hover,\n.close:hover,\n.outline:hover {\n  background: #e9f3ef;\n  color: var(--sea);\n}\n.actions svg {\n  height: 17px;\n  width: 17px;\n  stroke: currentColor;\n  stroke-width: 1.75;\n  fill: none;\n  stroke-linejoin: round;\n  stroke-linecap: round;\n}\n.actions .outline,\n.outline {\n  border: 1px solid #c8d8d1;\n  background: #fff;\n  padding: 7px 13px;\n}\n.solid {\n  background: var(--sea);\n  color: #fff;\n  padding: 9px 16px;\n}\n.solid:hover {\n  background: var(--night);\n}\ninput,\ntextarea,\ndialog select {\n  font: inherit;\n  color: var(--ink);\n  padding: 8px 10px;\n  background: white;\n  border: 1px solid #c9d9d2;\n  border-radius: 8px;\n  max-width: 100%;\n  min-width: 0;\n}\ninput:focus-visible,\ntextarea:focus-visible,\nsummary:focus-visible {\n  outline: 2px solid var(--sea);\n  outline-offset: 1px;\n}\nbutton:disabled,\nselect:disabled {\n  opacity: 0.52;\n  cursor: default;\n}\n#lang {\n  color: var(--sea);\n  font-size: 12px;\n}\n#badge {\n  background: #ffebd6;\n  color: #8e3b08;\n  font-size: 11px;\n  min-width: 19px;\n  line-height: 19px;\n  border-radius: 10px;\n}\n#freshness {\n  font-size: 12px;\n  color: var(--muted);\n}\n#freshness.old {\n  color: #a64712;\n}\n.runselect {\n  flex: 1;\n}\n.runselect option {\n  font-size: 15px;\n}\n.grid {\n  align-items: stretch;\n}\n#title,\n.series label,\n.metric .name,\n.metric small,\n.hint span,\n.insight,\n.runselect,\ndialog strong,\n#metadata,\n#comparisons,\n#events,\ndialog h3 {\n  overflow-wrap: anywhere;\n}\n.spread > * {\n  min-width: 0;\n}\n.segment {\n  flex-shrink: 0;\n}\n.legend {\n  gap: 12px 32px;\n  flex-wrap: wrap;\n}\n.series {\n  min-width: 0;\n  max-width: 100%;\n}\n.series label {\n  max-width: 28ch;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  display: block;\n}\n.series small {\n  white-space: nowrap;\n}\n.color0 {\n  --lineColor: #00816e;\n  --lightColor: #86f1ca;\n}\n.color1 {\n  --lineColor: #cb6028;\n  --lightColor: #ffbe8b;\n}\n.color2 {\n  --lineColor: #6665b2;\n  --lightColor: #cfc7ff;\n}\n.color3 {\n  --lineColor: #346887;\n  --lightColor: #c2e9ff;\n}\n.series i {\n  background: var(--lineColor);\n}\n.insight .srow {\n  gap: 8px;\n}\n.srow strong {\n  color: var(--lightColor);\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n.insight .big.message {\n  font-size: 26px;\n  letter-spacing: -0.5px;\n}\n.insight button.sidebtn {\n  max-width: 100%;\n  text-align: left;\n}\n.chart svg {\n  user-select: none;\n  overflow: hidden;\n}\n.chart:focus-visible {\n  border-radius: 4px;\n}\n.chart .placeholder {\n  display: grid;\n  place-items: center;\n  height: 100%;\n  color: var(--muted);\n}\n.metric {\n  width: 100%;\n  border: 1px solid var(--line);\n  overflow: hidden;\n}\n.metric .row {\n  min-width: 0;\n}\n.metric .name,\n.metric small {\n  display: block;\n  white-space: nowrap;\n  text-overflow: ellipsis;\n  overflow: hidden;\n}\n.metric small {\n  font-family: inherit;\n}\n.metric svg {\n  min-width: 24px;\n}\n.metric strong {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  max-width: 100%;\n}\n.metric:hover {\n  background: #f6fffb;\n}\n#cards {\n  grid-template-columns: repeat(auto-fit, minmax(min(100%, 225px), 1fr));\n  margin-top: 10px;\n}\n#cards:empty {\n  display: none;\n}\n.subline {\n  gap: 14px;\n  padding: 8px 4px 0;\n  justify-content: space-between;\n  font-size: 12px;\n  color: var(--muted);\n}\n#seek {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-shrink: 0;\n}\n#step {\n  width: 106px;\n  font-size: 12px;\n  padding: 5px 8px;\n}\n#comparisons,\n#other {\n  margin: 14px 0;\n}\n#comparisons {\n  padding: 16px 22px;\n}\n#comparisons .pair {\n  display: grid;\n  grid-template-columns: 1fr 1fr 1.2fr;\n  gap: 10px;\n  padding: 9px 0;\n  border-bottom: 1px solid var(--line);\n  font-size: 13px;\n}\n#comparisons .pair:last-child {\n  border: none;\n}\n#other .chart {\n  height: clamp(150px, 26vh, 240px);\n}\n#other .legend {\n  margin: 0 0 6px;\n}\n#status,\n#warnings,\n#events p {\n  background: #fff3e4;\n  color: #804117;\n  border-radius: 10px;\n  padding: 10px 16px;\n  margin: 14px 0;\n  font-size: 13px;\n  overflow-wrap: anywhere;\n}\n#status:empty,\n#events:empty {\n  display: none;\n}\n#events .calm {\n  background: #eaf7f0;\n  color: var(--night);\n}\ndetails.advanced {\n  margin-top: 15px;\n  font-size: 13px;\n  color: var(--muted);\n}\nsummary {\n  cursor: pointer;\n  width: fit-content;\n}\n#metadata {\n  padding: 12px 0;\n}\n.dashfoot {\n  border-top: 1px solid var(--line);\n  margin-top: 14px;\n}\n.dashfoot button,\n.linkbtn {\n  white-space: nowrap;\n}\n.empty {\n  padding: clamp(35px, 12vw, 130px) 22px;\n  text-align: center;\n}\n.empty p {\n  margin: 12px auto 20px;\n  color: var(--muted);\n  max-width: 520px;\n}\ndialog {\n  width: min(590px, 94vw);\n  max-height: 88dvh;\n  padding: 0 24px 24px;\n  border-radius: 18px;\n  border: 1px solid var(--line);\n  color: var(--ink);\n  background: white;\n  box-shadow: 0 20px 70px #062c2833;\n  overscroll-behavior: contain;\n}\ndialog::backdrop {\n  background: #0c29254d;\n}\n.dialogtop {\n  position: sticky;\n  z-index: 1;\n  top: 0;\n  background: #fff;\n  padding: 18px 0 14px;\n  margin-bottom: 14px;\n  border-bottom: 1px solid var(--line);\n}\n.close {\n  color: var(--sea);\n  background: #edf6f1;\n}\ndialog label {\n  display: grid;\n  gap: 6px;\n  font-size: 13px;\n  margin: 10px 0;\n  min-width: 0;\n}\ndialog label > span {\n  color: #526961;\n}\ndialog p {\n  margin: 12px 0;\n  color: #49625a;\n  line-height: 1.75;\n}\ndialog h3 {\n  font-size: 15px;\n}\n.fields {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 0 15px;\n}\n.spaced {\n  margin: 14px 0;\n}\n#group {\n  font-size: 13px;\n}\n#search,\ntextarea {\n  width: 100%;\n}\n#library .item,\n#runList label {\n  display: flex;\n  gap: 9px;\n  align-items: center;\n  border-bottom: 1px solid var(--line);\n  padding: 9px 0;\n  overflow-wrap: anywhere;\n  font-size: 13px;\n}\n#runList input {\n  accent-color: var(--sea);\n  min-width: 16px;\n  min-height: 16px;\n}\n#library .item span {\n  flex: 1;\n}\n#library .item small {\n  display: block;\n  font-size: 11px;\n}\n.metric small.age {\n  margin-top: 4px;\n  font-size: 11px;\n}\n#third {\n  margin-top: 14px;\n}\n.reportActions {\n  flex-wrap: wrap;\n}\n#library button {\n  font-size: 12px;\n  padding: 5px 7px;\n  border: 1px solid var(--line);\n  border-radius: 7px;\n  white-space: nowrap;\n}\n#library button[aria-pressed="true"] {\n  color: var(--sea);\n  border-color: #acd6c2;\n  background: #e7f6ef;\n}\npre {\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n  padding: 14px;\n  font-size: 12px;\n  background: var(--paper);\n  border-radius: 10px;\n  max-height: 31vh;\n  overflow: auto;\n}\n.reportActions {\n  gap: 10px;\n}\n#prompt {\n  font-size: 13px;\n  line-height: 1.6;\n}\n@media (max-width: 1080px) {\n  .shell {\n    width: 95%;\n  }\n  .bar {\n    gap: 16px;\n  }\n  .logo span {\n    display: none;\n  }\n  nav {\n    gap: 15px;\n  }\n  .runstep {\n    display: none;\n  }\n  .insight {\n    padding: 20px;\n  }\n  .plotpanel {\n    padding: 18px 19px 10px;\n  }\n  #cards {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n    gap: 10px;\n  }\n  .metric {\n    padding: 14px;\n  }\n}\n@media (max-height: 550px) and (min-width: 761px) {\n  .bar {\n    height: 48px;\n  }\n  .logo {\n    font-size: 17px;\n  }\n  .logo svg {\n    width: 28px;\n    height: 28px;\n  }\n  .intro {\n    margin: 8px 0;\n  }\n  .select select {\n    font-size: 17px;\n  }\n  .plotpanel {\n    padding: 12px 16px 7px;\n  }\n  .legend {\n    margin: 5px 0;\n    min-height: 45px;\n  }\n  .series b {\n    font-size: 22px;\n  }\n  .chart {\n    height: clamp(145px, calc(100dvh - 242px), 232px);\n  }\n  .hint {\n    min-height: 26px;\n    padding-top: 2px;\n  }\n  .insight {\n    padding: 15px 18px;\n  }\n  .insight .big {\n    font-size: 33px;\n    margin: 4px 0;\n  }\n  .insight .div {\n    margin: 10px 0;\n  }\n  .insight .srow {\n    margin: 3px 0;\n  }\n  .insight h3 {\n    margin-bottom: 5px;\n  }\n  .insight .note {\n    padding-top: 5px;\n  }\n  .insight .sidebtn {\n    padding-top: 7px;\n  }\n  .grid {\n    gap: 11px;\n  }\n}\n@media (max-width: 900px) {\n  .bar {\n    gap: 13px;\n  }\n  .actions {\n    gap: 2px;\n  }\n  .actions button {\n    padding: 7px;\n  }\n  .logo {\n    font-size: 17px;\n  }\n  .flag {\n    font-size: 11px;\n  }\n  .toolbar {\n    gap: 4px;\n  }\n  .runselect {\n    gap: 9px;\n  }\n  .metric svg {\n    width: 32%;\n  }\n  .metric strong {\n    font-size: 20px;\n  }\n  .series b {\n    font-size: 23px;\n  }\n  .legend {\n    gap: 12px 19px;\n  }\n  .series label {\n    max-width: 21ch;\n  }\n  #freshness {\n    max-width: 110px;\n  }\n  h2 {\n    font-size: 17px;\n  }\n}\n@media (max-width: 760px) {\n  .grid {\n    grid-template-columns: minmax(0, 1fr);\n    gap: 11px;\n  }\n  .shell {\n    width: calc(100% - 28px);\n  }\n  .bar {\n    height: auto;\n    display: grid;\n    grid-template-columns: auto 1fr;\n    gap: 2px 6px;\n    padding-top: 9px;\n  }\n  .logo {\n    font-size: 16px;\n    gap: 7px;\n  }\n  .logo svg {\n    width: 29px;\n    height: 29px;\n  }\n  .flag {\n    grid-area: 1/2;\n    justify-self: end;\n  }\n  nav {\n    height: 42px;\n    gap: 14px;\n  }\n  nav button {\n    font-size: 13px;\n    white-space: nowrap;\n    padding: 0;\n  }\n  .actions {\n    justify-content: flex-end;\n  }\n  .actions button {\n    font-size: 12px;\n    padding: 6px;\n  }\n  .actions svg {\n    width: 15px;\n    height: 15px;\n  }\n  .intro {\n    margin: 12px 0 10px;\n    gap: 5px;\n    flex-wrap: wrap;\n  }\n  .select select {\n    font-size: 16px;\n    max-width: 100%;\n    text-overflow: ellipsis;\n  }\n  .runselect label {\n    display: none;\n  }\n  .runselect {\n    min-width: 120px;\n  }\n  .intro .toolbar {\n    max-width: 100%;\n    margin-left: auto;\n    justify-content: space-between;\n  }\n  .plotpanel {\n    padding: 14px 14px 9px;\n  }\n  .panel {\n    border-radius: 14px;\n  }\n  .segment button {\n    padding: 4px 7px;\n    font-size: 11px;\n  }\n  .spread {\n    gap: 6px;\n  }\n  h2 {\n    font-size: 16px;\n  }\n  .legend {\n    margin: 10px 0 4px;\n    gap: 7px 14px;\n  }\n  .series {\n    display: flex;\n    flex-direction: column;\n    flex: 1;\n  }\n  .series b {\n    font-size: 22px;\n  }\n  .series label {\n    font-size: 12px;\n    max-width: 100%;\n  }\n  .series small {\n    font-size: 11px;\n  }\n  .chart {\n    height: clamp(185px, 29vh, 270px);\n  }\n  .hint {\n    gap: 4px 10px;\n    font-size: 11px;\n  }\n  .insight {\n    padding: 18px 19px;\n  }\n  .insight .div {\n    margin: 12px 0;\n  }\n  .insight .big {\n    margin: 6px 0;\n    font-size: 35px;\n  }\n  .insight .srow {\n    margin: 4px 0;\n  }\n  .insight .note {\n    padding-top: 7px;\n  }\n  .subline {\n    flex-wrap: wrap;\n    gap: 5px;\n  }\n  .dashfoot {\n    align-items: flex-start;\n  }\n  #cards {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n  }\n  .metric {\n    padding: 12px;\n  }\n  #comparisons .pair {\n    grid-template-columns: 1fr;\n  }\n  .metric small {\n    font-size: 11px;\n  }\n  .metric svg {\n    width: 28%;\n  }\n  .fields {\n    gap: 0 10px;\n  }\n  dialog {\n    padding: 0 15px 14px;\n  }\n  .dialogtop {\n    padding: 12px 0;\n    margin-bottom: 6px;\n  }\n}\n@media (max-width: 520px) {\n  #alerts span,\n  #export span {\n    display: none;\n  }\n  #alerts svg,\n  #export svg {\n    width: 18px;\n    height: 18px;\n  }\n  .live .toolbar {\n    width: 100%;\n  }\n  #freshness {\n    max-width: none;\n  }\n  .metric strong {\n    font-size: 18px;\n  }\n  .series label {\n    font-size: 11px;\n  }\n  .series b {\n    font-size: 20px;\n  }\n  .series i {\n    width: 13px;\n  }\n  .flag {\n    gap: 5px;\n  }\n}\n.windowForm {\n  flex-wrap: wrap;\n  gap: 10px;\n}\n.windowForm input {\n  width: 135px;\n}\n.plotpanel .spread {\n  flex-wrap: wrap;\n}\n@media (max-width: 520px) {\n  #library .item {\n    flex-wrap: wrap;\n  }\n  #library .item span {\n    flex-basis: 100%;\n  }\n  #library .item button {\n    flex: 1;\n  }\n}\n@media (max-width: 360px) {\n  .logo {\n    font-size: 14px;\n  }\n  .flag {\n    font-size: 10px;\n  }\n  .bar {\n    gap: 0;\n  }\n  .actions button {\n    padding: 5px;\n  }\n  .metric svg {\n    display: none;\n  }\n  .plotpanel .spread {\n    flex-wrap: wrap;\n  }\n  .fields {\n    grid-template-columns: 1fr;\n  }\n}\n</style>\n  </head>\n  <body>\n    <header>\n      <div class="shell bar">\n        <div class="logo">\n          <svg\n            aria-hidden="true"\n            xmlns="http://www.w3.org/2000/svg"\n            viewBox="0 0 96 96"\n            width="96"\n            height="96"\n          >\n            <rect width="96" height="96" fill="#103e39" rx="23" />\n            <circle\n              cx="44"\n              cy="43"\n              r="26.5"\n              fill="none"\n              stroke="#eafff4"\n              stroke-width="7"\n            />\n            <path\n              d="M64 63l14 14"\n              fill="none"\n              stroke="#eafff4"\n              stroke-linecap="round"\n              stroke-width="9"\n            />\n            <path\n              d="M11 53h16l9-17 12 17 11-21"\n              stroke="#103e39"\n              stroke-width="13"\n              fill="none"\n              stroke-linecap="round"\n              stroke-linejoin="round"\n            />\n            <path\n              d="M11 53h16l9-17 12 17 11-21"\n              stroke="#63e9b1"\n              stroke-width="6.5"\n              fill="none"\n              stroke-linecap="round"\n              stroke-linejoin="round"\n            />\n            <circle\n              cx="59"\n              cy="32"\n              r="6.4"\n              fill="#ffbd72"\n              stroke="#103e39"\n              stroke-width="2"\n            />\n          </svg>\n          Training Lens<span>\u8BAD\u7EC3\u89C6\u7A97</span>\n        </div>\n        <nav>\n          <button id="overview" data-t="overview" aria-pressed="true"></button>\n          <button id="compare" data-t="compare" aria-pressed="false"></button>\n        </nav>\n        <div class="flag"><i></i><span id="source"></span></div>\n        <div class="actions">\n          <button id="alerts">\n            <svg viewBox="0 0 24 24" aria-hidden="true">\n              <path\n                d="M18 8a6 6 0 0 0-12 0c0 4-1 6-3 8v1h18v-1c-2-2-3-4-3-8ZM10 20q2 3 4 0"\n              /></svg\n            ><span data-t="alerts"></span><b id="badge" hidden></b>\n          </button>\n          <button id="export">\n            <svg viewBox="0 0 24 24" aria-hidden="true">\n              <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" /></svg\n            ><span data-t="report"></span>\n          </button>\n          <button id="lang" lang="en">EN</button>\n        </div>\n      </div>\n    </header>\n    <main class="shell">\n      <div class="intro">\n        <div class="runselect">\n          <label for="run" data-t="run"></label>\n          <div class="select"><select id="run"></select></div>\n          <span class="runstep" id="runstep"></span>\n        </div>\n        <div class="row actions toolbar">\n          <span id="freshness"></span>\n          <button id="pause"></button>\n          <button id="refresh" data-t="refresh"></button>\n          <button class="outline" id="adjust">\n            <svg viewBox="0 0 24 24" aria-hidden="true">\n              <path d="M3 7h6m4 0h8M3 17h10m4 0h4" />\n              <circle cx="11" cy="7" r="2" />\n              <circle cx="15" cy="17" r="2" /></svg\n            ><span data-t="adjust"></span>\n          </button>\n        </div>\n      </div>\n      <div id="status" role="status" hidden></div>\n      <section id="empty" class="panel empty">\n        <h2 id="emptyTitle">Training Lens</h2>\n        <p id="emptyHelp"></p>\n        <button class="solid" id="try" data-t="try" hidden></button>\n      </section>\n      <div id="dashboard" hidden>\n        <div class="grid">\n          <section class="panel plotpanel">\n            <div class="row spread">\n              <h2 id="title"></h2>\n              <div class="segment" id="range">\n                <button value="0" data-t="all" aria-pressed="true"></button>\n                <button\n                  value="4000"\n                  data-t="recent"\n                  aria-pressed="false"\n                ></button>\n              </div>\n            </div>\n            <div class="legend" id="legend"></div>\n            <div class="chart" tabindex="0" id="chart"></div>\n            <div class="hint" id="hint" aria-live="polite"></div>\n          </section>\n          <aside class="panel insight">\n            <div class="eyebrow" id="kicker"></div>\n            <div class="big" id="big"></div>\n            <p id="context"></p>\n            <div class="div"></div>\n            <div id="summary"></div>\n            <p class="note" id="note"></p>\n            <button id="locate" class="sidebtn"></button>\n          </aside>\n        </div>\n        <div class="row subline">\n          <span id="plotnote"></span>\n          <form id="seek">\n            <label for="step" data-t="seek"></label\n            ><input\n              id="step"\n              required\n              type="number"\n              step="1"\n              placeholder="Step"\n            /><button type="submit" class="linkbtn" data-t="go"></button>\n          </form>\n        </div>\n        <section id="comparisons" class="panel" hidden></section>\n        <section id="other" class="panel plotpanel" hidden>\n          <div id="otherLegend" class="legend"></div>\n          <div class="chart" tabindex="0" id="otherChart"></div>\n          <div class="hint" id="otherHint"></div>\n        </section>\n        <section id="third" class="panel plotpanel" hidden>\n          <div id="thirdLegend" class="legend"></div>\n          <div class="chart" tabindex="0" id="thirdChart"></div>\n          <div class="hint" id="thirdHint"></div>\n        </section>\n        <section id="cards" class="cards"></section>\n        <section id="warnings" hidden></section>\n        <details class="advanced">\n          <summary data-t="details"></summary>\n          <div id="metadata"></div>\n        </details>\n      </div>\n      <footer class="dashfoot">\n        <span id="foot"></span>\n        <button class="linkbtn" id="switchSource"></button>\n      </footer>\n    </main>\n\n    <dialog id="settings" aria-labelledby="settingsTitle">\n      <div class="dialogtop row spread">\n        <h2 id="settingsTitle" data-t="adjust"></h2>\n        <button class="close" data-t="done"></button>\n      </div>\n      <div class="fields">\n        <label\n          ><span data-t="scene"></span\n          ><select id="scene"></select\n        ></label>\n        <label\n          ><span data-t="smoothing"></span\n          ><select id="smooth"></select\n        ></label>\n        <label\n          ><span data-t="primary"></span\n          ><select id="primary"></select\n        ></label>\n        <label\n          ><span data-t="secondary"></span\n          ><select id="secondary"></select\n        ></label>\n        <label\n          ><span data-t="direction"></span\n          ><select id="direction"></select\n        ></label>\n        <label\n          ><span data-t="overlay"></span\n          ><select id="overlay"></select\n        ></label>\n      </div>\n      <form class="row windowForm" id="windowForm">\n        <label for="windowSize" data-t="windowSize"></label>\n        <input\n          id="windowSize"\n          type="number"\n          min="1"\n          max="1000000000000"\n          step="1"\n          required\n        />\n        <button class="linkbtn" data-t="useWindow"></button>\n      </form>\n      <div class="row spread spaced">\n        <small data-t="assumption"></small\n        ><button id="reset" class="linkbtn" data-t="reset"></button>\n      </div>\n      <div class="row spread spaced">\n        <h3 id="libraryTitle"></h3>\n        <select id="group"></select>\n      </div>\n      <input id="search" type="search" autocomplete="off" />\n      <div id="library"></div>\n      <button id="more" class="linkbtn" data-t="more"></button>\n    </dialog>\n\n    <dialog id="compareDialog" aria-labelledby="compareTitle">\n      <div class="dialogtop row spread">\n        <h2 id="compareTitle" data-t="compare"></h2>\n        <button class="close" data-t="close"></button>\n      </div>\n      <p data-t="compareHelp"></p>\n      <label><span data-t="base"></span><strong id="base"></strong></label>\n      <label\n        ><span data-t="metric"></span\n        ><select id="compareTag"></select\n      ></label>\n      <div id="runList"></div>\n      <p id="compareNote" role="status"></p>\n      <div class="row spaced spread">\n        <button class="linkbtn" id="clearCompare" data-t="overview"></button\n        ><button class="solid" id="applyCompare" data-t="compareNow"></button>\n      </div>\n    </dialog>\n\n    <dialog id="alertDialog" aria-labelledby="alertTitle">\n      <div class="dialogtop row spread">\n        <h2 id="alertTitle" data-t="alerts"></h2>\n        <button class="close" data-t="close"></button>\n      </div>\n      <p data-t="alertHelp"></p>\n      <div id="events"></div>\n      <h3 id="ruleName"></h3>\n      <form id="rules">\n        <div class="fields">\n          <label\n            ><span data-t="condition"></span\n            ><select id="op"></select\n          ></label>\n          <label\n            ><span data-t="limit"></span\n            ><input id="limit" type="number" step="any" required\n          /></label>\n        </div>\n        <div class="row spaced spread">\n          <button\n            class="linkbtn"\n            type="button"\n            id="clearRule"\n            data-t="disable"\n          ></button\n          ><button class="solid" data-t="saveRule"></button>\n        </div>\n      </form>\n    </dialog>\n\n    <dialog id="reportDialog" aria-labelledby="reportTitle">\n      <div class="dialogtop row spread">\n        <h2 id="reportTitle" data-t="report"></h2>\n        <button class="close" data-t="close"></button>\n      </div>\n      <p data-t="reportHelp"></p>\n      <pre id="reportText"></pre>\n      <div class="row spaced reportActions">\n        <button id="md" class="solid">Markdown</button\n        ><button id="json" class="outline">JSON</button\n        ><button id="png" class="outline">PNG</button>\n      </div>\n      <p id="reportNotice" role="status" hidden></p>\n      <h3 data-t="ask"></h3>\n      <p data-t="privacy"></p>\n      <textarea rows="3" id="prompt" readonly></textarea>\n    </dialog>\n\n    <dialog id="helpDialog" aria-labelledby="helpTitle">\n      <div class="dialogtop row spread">\n        <h2 id="helpTitle" data-t="openLogs"></h2>\n        <button class="close" data-t="close"></button>\n      </div>\n      <p data-t="how"></p>\n      <p data-t="checkHelp"></p>\n    </dialog>\n    <script>(()=>{var xe=["eval","train","progress","optimization","system","other"],Pe=["general","rl","supervised","performance","custom"];var Se=e=>String(e).replace(/([a-z])([A-Z])/g,"$1 $2").toLowerCase().replace(/[^a-z0-9\\u4e00-\\u9fff]+/g," ").trim();function j(e){let t=Se(e),n=v=>v.test(t),o=n(/\\b(eval|evaluation|val|valid|validation|test)\\b/),r=n(/\\b(reward|rewards|return|returns|rew)\\b/),s=n(/\\b(loss|error|mse|mae|rmse|perplexity)\\b/),a=n(/\\b(accuracy|acc|f1|auc|precision|recall)\\b/),c=n(/\\b(success|win)\\b/),u=n(/\\b(episodes|episode count|num episodes|episodes total|total episodes)\\b/)&&!n(/\\b(length|len|reward|return|seconds|mean|avg)\\b/),m=n(/\\b(fps|throughput)\\b|\\b(steps|samples|tokens|iterations) (per second|per sec|s)\\b/),y=!m&&(u||n(/\\b(timesteps|epoch|epochs|global step|total steps|steps total|total samples|samples total|seconds total|total seconds)\\b/)),d=m||n(/\\b(gpu|cpu|memory|latency|duration|time|seconds|utilization)\\b/),g=s||n(/\\b(network|optimizer|learning rate|lr|gradient|grad|entropy|kl|clip)\\b/);return{group:o?"eval":y?"progress":g?"optimization":d?"system":n(/\\b(train|training|rollout|mcts)\\b/)?"train":"other",evaluation:o,reward:r,loss:s,accuracy:a,success:c,episodes:u,throughput:m,progress:y}}function Ye(e){return[...e].sort((t,n)=>xe.indexOf(j(t).group)-xe.indexOf(j(n).group)||t.localeCompare(n))}function Rt(e,t="general"){let n=Ye(e),o=p=>n.find(b=>p(j(b),Se(b))),r=o(p=>p.evaluation&&p.reward),s=o(p=>p.evaluation&&p.loss),a=o(p=>p.evaluation&&(p.accuracy||p.success)),c=o(p=>!p.evaluation&&p.reward),u=o(p=>!p.evaluation&&p.loss),m=o((p,b)=>!p.evaluation&&p.loss&&/\\b(value|critic|v)\\b/.test(b)),y=o((p,b)=>!p.evaluation&&p.episodes&&/\\btotal\\b/.test(b))??o(p=>!p.evaluation&&p.episodes),d=o(p=>p.throughput),g=o(p=>p.evaluation&&!p.progress),f={general:[r,s,a,g,c,u,y,d,o((p,b)=>/\\b(learning rate|lr)\\b/.test(b))],rl:[r,a,c,y,u,m,d,g],supervised:[s,a,u,o((p,b)=>/\\b(learning rate|lr)\\b/.test(b)),d],performance:[d,y,o((p,b)=>/\\b(latency|duration)\\b/.test(b)),o((p,b)=>/\\b(memory|utilization)\\b/.test(b)),u],custom:[]},v=[...new Set((f[t]??f.general).filter(Boolean))].slice(0,6),k=v[0]??n[0]??"";return{primary:k,secondary:v[1]??n.find(p=>p!==k)??k,pins:v}}function Y(e){let t=e&&typeof e=="object"?e:{},n=o=>typeof o=="string"&&o.length>0&&o.length<4096;return{scene:Pe.includes(t.scene)?t.scene:"general",primary:n(t.primary)?t.primary:null,secondary:n(t.secondary)?t.secondary:null,pins:Array.isArray(t.pins)?[...new Set(t.pins.filter(n))].slice(0,6):null,objectives:Object.fromEntries(Object.entries(t.objectives&&typeof t.objectives=="object"?t.objectives:{}).filter(([o,r])=>n(o)&&["none","min","max"].includes(r)).slice(-64)),smooth:["0","0.6","0.9"].includes(t.smooth)?t.smooth:"0",recentSteps:Number.isSafeInteger(t.recentSteps)&&t.recentSteps>0&&t.recentSteps<=1e12?t.recentSteps:4e3,rules:Array.isArray(t.rules)?t.rules.filter(o=>o&&n(o.tag)&&["above","below"].includes(o.op)&&Number.isFinite(o.limit)).slice(-32).map(({tag:o,op:r,limit:s})=>({tag:o,op:r,limit:s})):[]}}function et(e,t){let n=Y(e),o=Rt(t,n.scene),r=n.primary??o.primary;return{...n,primary:r,secondary:n.secondary??o.secondary,pins:n.pins??o.pins,direction:["none","min","max"].includes(n.objectives[r])?n.objectives[r]:"none"}}function tt(e,t,n="all"){let o=Se(t).split(/\\s+/).filter(Boolean);return Ye(e).filter(r=>(n==="all"||j(r).group===n)&&o.every(s=>Se(r).includes(s)))}function ke(e,t){return`training-lens:view:v1:${JSON.stringify([e,t])}`}function nt(e,t,n){try{return Y(JSON.parse(e.getItem(ke(t,n))))}catch{return Y(null)}}function ot(e,t,n,o){try{return e.setItem(ke(t,n),JSON.stringify(Y(o))),!0}catch{return!1}}function Q(e){if(!/^[a-zA-Z0-9_.\\s/-]+$/.test(String(e)))return"";let t=String(e).replace(/([a-z])([A-Z])/g,"$1 $2").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().replace(/\\b(training|train|validation|valid|val|eval|evaluation|test)\\b/g,"").trim().replace(/ +/g," ");return["mean reward","rollout ep rew mean","ep rew mean","mcts mean reward"].includes(t)?"mean reward":t==="acc"?"accuracy":/^(loss|reward|return|accuracy|success rate|precision|recall|f1|auc|mse|rmse|mae|perplexity)$/.test(t)?t:""}function te(e,t){return e===t&&e?!0:!!Q(e)&&Q(e)===Q(t)&&j(e).evaluation!==j(t).evaluation}function rt(e,t){let n=et(e,t),o=t.find(r=>r!==n.primary&&te(n.primary,r));return e?.secondary||(n.secondary=o||(n.secondary===n.primary?t.find(r=>r!==n.primary):n.secondary)),n.secondary===n.primary&&(n.secondary=""),n}function ze({run:e,metric:t,secondary:n,baselines:o=[],span:r=0},s){let a=new URLSearchParams({run:e,metric:t,span:String(r)});if(o.length)for(let c of o)a.append("baseline",c);else n&&n!==t&&a.set("secondary",n);return s!=null&&a.set("point",s),a}function _e(e,t){return t==="min"||t!=="max"&&j(e).loss?"minimum":"best"}function st(e){let[t,...n]=e.lines;return n.every(o=>t.axis===o.axis&&te(t.tag,o.tag))}function le(e,t){return Number.isFinite(e)&&Number.isFinite(t)&&Number.isFinite(e-t)?e-t:null}function ee(e,t=0,n="minimum"){let o=e.pairs[t],r=e.lines[0],s=e.lines[t+1];if(!o?.last||r.axis!==s.axis||!te(r.tag,s.tag))return null;let[a,c]=n==="minimum"?[o.fromMin,o.fromMinCount]:n==="best"?[o.fromMax,o.fromMaxCount]:[o.first,o.count],u=o.last,m=a&&a[0]<u[0]?[le(u[1],a[1]),le(u[2],a[2])]:null;return{count:c??null,start:a,end:u,changes:m,difference:le(u[1],u[2])}}function Ie(e,t){let n=[];for(let[o,r]of e.lines.entries()){r.missing?n.push({index:o,code:"missing"}):r.count||n.push({index:o,code:"noPoints"}),r.invalid&&n.push({index:o,code:"invalid",count:r.invalid}),r.freshness==="stale"&&e.lines.findIndex(a=>a.run===r.run)===o&&n.push({index:o,code:"stale"});let s=r.latest?.[1];o===0&&t?.tag===r.tag&&Number.isFinite(t.limit)&&Number.isFinite(s)&&(t.op==="above"&&s>t.limit||t.op==="below"&&s<t.limit)&&n.push({index:o,code:t.op,limit:t.limit,step:r.latest[0],value:s}),o>0&&r.axis!==e.lines[0].axis&&n.push({index:o,code:"axisMismatch"})}return n}var ae=e=>e?e.slice(0,2):null;function it(e,{sample:t=!1,rule:n,generatedAt:o}={}){let r=e.lines.map(s=>({run:s.run,tag:s.tag,axis:s.axis==="\u8BAD\u7EC3\u8F6E\u6B21"?"epoch":"step",missing:s.missing,freshness:s.freshness,count:s.count,nonFinite:s.invalid,first:ae(s.first),latest:ae(s.latest),minimum:ae(s.minimum),maximum:ae(s.best),firstHigherAfterMin:ae(s.after_min),firstLowerAfterMax:ae(s.after_max),change:le(s.latest?.[1],s.first?.[1])}));return{schema:"training-lens/v1",sample:t,generatedAt:o??new Date().toISOString(),range:[e.start,e.end],lines:r,comparedWithPrimary:e.pairs.map((s,a)=>({line:a+1,full:ee(e,a,"first"),fromMinimum:ee(e,a,"minimum"),fromMaximum:ee(e,a,"best")})),alerts:Ie(e,n),threshold:n?.tag===r[0]?.tag?n:null}}var Me=e=>String(e).replace(/[\\u0000-\\u001f\\u007f-\\u009f\\u2028\\u2029\\u202a-\\u202e\\u2066-\\u2069]/g," ").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/[\\\\\\[\\]*_~|#()!\\x60]/g,"\\\\$&");function De(e,t="zh"){let n=(c,u)=>t==="zh"?c:u,o=c=>Number.isFinite(c)?String(Number(c.toPrecision(7))):"\u2014",r=c=>c?o(c[1])+" @ "+String(c[0]):"\u2014",s=["# Training Lens \xB7 "+n("\u8BAD\u7EC3\u8BB0\u5F55","Training review"),"",(e.sample?n("**\u5408\u6210\u793A\u4F8B\uFF0C\u975E\u5B9E\u9A8C\u7ED3\u679C**","**Synthetic example, not an experiment**"):"TensorBoard")+" \xB7 "+e.generatedAt,"",e.range[0]==null?n("\u5168\u90E8\u8BB0\u5F55","All records"):e.range.join(" \u2192 "),"",n("\u6570\u636E\u6309\u5B9E\u9645\u8BB0\u5F55\u6B65\u6570\u7EDF\u8BA1\u3002\u6781\u503C\u4E0D\u4EE3\u8868\u6700\u4F73\u6A21\u578B\u3002","Values use recorded steps. Extrema do not identify the best model."),""];for(let[c,u]of e.lines.entries()){s.push("## "+Me(u.run)+" \xB7 "+Me(u.tag),"",n("\u8BB0\u5F55\u6570","Records")+" "+u.count+" \xB7 "+n("\u975E\u6709\u9650\u503C","Non-finite")+" "+u.nonFinite+" \xB7 "+u.axis,"",n("\u9996\u6761","First")+" "+r(u.first)+" \u2192 "+n("\u672B\u6761","Latest")+" "+r(u.latest),"",n("\u6700\u4F4E","Minimum")+" "+r(u.minimum)+" \xB7 "+n("\u6700\u9AD8","Maximum")+" "+r(u.maximum),"",n("\u6700\u4F4E\u70B9\u540E\u9996\u6B21\u66F4\u9AD8","First higher after minimum")+" "+r(u.firstHigherAfterMin),"",n("\u6700\u9AD8\u70B9\u540E\u9996\u6B21\u66F4\u4F4E","First lower after maximum")+" "+r(u.firstLowerAfterMax),"");let m=e.comparedWithPrimary[c-1];if(!m)continue;if(!m.full){s.push(n("\u4E0E\u4E3B\u66F2\u7EBF\u6CA1\u6709\u53EF\u6BD4\u8F83\u7684\u5171\u540C\u8BB0\u5F55\u3002","No comparable shared record with the primary line."),"");continue}let{end:y,difference:d}=m.full;s.push(n("\u672B\u6B21\u5171\u540C\u8BB0\u5F55","Last shared step")+" "+y[0]+" \xB7 "+n("\u4E3B\u66F2\u7EBF\u51CF\u672C\u66F2\u7EBF","Primary minus this line")+" "+o(d),"");let g=new Set;for(let f of[m.full,m.fromMinimum,m.fromMaximum])!f?.changes||g.has(f.start[0])||(g.add(f.start[0]),s.push(f.start[0]+" \u2192 "+f.end[0]+" \xB7 "+n("\u4E3B\u66F2\u7EBF\u53D8\u5316 / \u672C\u66F2\u7EBF\u53D8\u5316","Primary change / this line change")+" "+f.changes.map(o).join(" / "),""))}s.push("## "+n("\u63D0\u9192","Alerts"),""),e.threshold&&s.push(n("\u4E3B\u6307\u6807\u89C4\u5219","Primary rule")+" "+e.threshold.op+" "+o(e.threshold.limit),"");let a={stale:"\u5199\u5165\u8F83\u65E9",invalid:"\u975E\u6709\u9650\u503C",missing:"\u672A\u8BB0\u5F55",noPoints:"\u533A\u95F4\u65E0\u8BB0\u5F55",above:"\u9AD8\u4E8E\u9608\u503C",below:"\u4F4E\u4E8E\u9608\u503C",axisMismatch:"\u6A2A\u8F74\u4E0D\u540C"};for(let c of e.alerts){let u=e.lines[c.index];s.push("- "+Me(u.run)+" \xB7 "+Me(u.tag)+" \xB7 "+n(a[c.code],c.code))}return e.alerts.length||s.push(n("\u672A\u89E6\u53D1","None triggered")),s.push("",n("\u5199\u5165\u65F6\u95F4\u4EC5\u4EE3\u8868\u65E5\u5FD7\u65B0\u9C9C\u5EA6\u3002","Log freshness alone does not establish trainer health."),""),s.join(`\n`)}var He=["SFT \xB7 run-03","SFT \xB7 run-02","RL \xB7 run-07","SFT \xB7 train-only","SFT \xB7 NaN"],Ne=Array.from({length:121},(e,t)=>t);function at(e){let t=He.indexOf(e);if(t<0)throw new Error("Unknown example");let n=t===2,o=n?[.14,.21,.18,.3,.33,.31,.4,.42,.52,.45,.51,.58,.61,.58,.65,.64,.71,.66,.72,.79,.77,.84,.81,.82]:[1.04,.96,.867,.811,.765,.73,.668,.562,.534,.521,.458,.424,.403,.362,.361,.334,.318,.329,.372,.406,.431,.475,.529,.584],r=Ne.map(a=>{let c=(Math.sin(a*2.33)*.018+Math.cos(a*.86)*.022+Math.sin(a*5.234)*.021)*(1-.72*a/120),u=n?.147+.815*(1-Math.exp(-a/55))+c*1.55:.095+.925*Math.exp(-a/(t===1?62:45))+c;return[100*a,+u.toFixed(3)]}),s=o.map((a,c)=>[500*c,t===1?+(.299+.78*Math.exp(-c/7)+.018*Math.sin(c)).toFixed(3):t===4&&(c===13||c===23)?null:a]);return{[n?"train/reward":"train/loss"]:r,...t===3?{}:{[n?"eval/reward":"validation/loss"]:s},"train/learning_rate":Ne.map(a=>[100*a,Math.min(1,a/12)*(19e-6*(1+Math.cos(Math.PI*Math.max(0,a-12)/108))/2+1e-6)]),...n?{"train/episodes":Ne.map(a=>[100*a,a*48])}:{"train/tokens_per_sec":Ne.map(a=>[100*a,Math.floor(2180+115*Math.sin(a*5.12)+67*Math.cos(a*.8)+a*1.3)])}}}function lt(e=[]){let t=e.filter(a=>Number.isFinite(a[1])),n=t.reduce((a,c)=>!a||a[1]>c[1]?c:a,null),o=t.reduce((a,c)=>!a||a[1]<c[1]?c:a,null),r=a=>a&&(e.find(c=>c[0]>a[0]&&c[1]!==a[1])??null),s=a=>Number.isFinite(r(a)?.[1])?r(a):null;return{count:e.length,invalid:e.length-t.length,points:e,previous_finite:Number.isFinite(e.at(-1)?.[1])?t.at(-2)??null:null,minimum:n,best:o,first:e[0]??null,latest:e.at(-1)??null,after_min:s(n),after_max:s(o),downsampled:!1}}function ct(e){let t=e||He[0],n=at(t);return{selected:t,root:"demo:training-lens",runs:He.map(o=>({id:o})),series:Object.fromEntries(Object.entries(n).map(([o,r])=>[o,lt(r)])),freshness:"demo",latest_step:12e3,axis:"\u65E5\u5FD7 step",warnings:[],config:{},generated_at:Date.now()/1e3}}function ut({run:e,metric:t,secondary:n,baselines:o=[],span:r=0},s){let a=[[e,t],...o.length?o.map(d=>[d,t]):n?[[e,n]]:[]].map(([d,g])=>({run:d,tag:g,rows:at(d)[g]})),c=r?Math.max(...a.filter(d=>d.run===e).map(d=>d.rows?.at(-1)?.[0]??0)):null,u=r?c-r:null,m=a.map(({run:d,tag:g,rows:f})=>{let v=(f||[]).filter(k=>!r||k[0]>=u&&k[0]<=c);return{run:d,tag:g,missing:!f,freshness:"demo",axis:"\u65E5\u5FD7 step",...s==null?lt(v):{point:v.find(k=>k[0]===s)??null}}}),y=s!=null?[]:m.slice(1).map(d=>{let g=new Map(d.points),f=m[0].points.filter(([b,L])=>Number.isFinite(L)&&Number.isFinite(g.get(b))).map(([b,L])=>[b,L,g.get(b)]),v=b=>f.findIndex(L=>L[0]===b?.[0]),k=v(m[0].minimum),p=v(m[0].best);return{count:f.length,first:f[0]??null,last:f.at(-1)??null,fromMin:f[k]??null,fromMax:f[p]??null,fromMinCount:k<0?null:f.length-k,fromMaxCount:p<0?null:f.length-p}});return{start:u,end:c,lines:m,pairs:y}}var Ce=["#00816e","#cb6028","#6665b2","#346887"];function A(e,t=3){if(!Number.isFinite(e))return"\u2014";let n=Math.abs(e);return n!==0&&(n<.001||n>=1e6)?e.toExponential(2):e.toLocaleString("en-US",{maximumFractionDigits:t})}var ne=e=>Number.isFinite(e)?e.toLocaleString("en-US",{maximumFractionDigits:0}):"\u2014",Ae=e=>(Number.isFinite(e)&&e>0?"+":"")+A(e);function I(e,t,n={},o){let r=document.createElementNS("http://www.w3.org/2000/svg",t);for(let[s,a]of Object.entries(n))r.setAttribute(s,String(a));return o!=null&&(r.textContent=o),e&&e.append(r),r}function dt(e){let t=1/0,n=-1/0,o=1/0,r=-1/0;for(let s of e)for(let[a,c]of s.points)t=Math.min(a,t),n=Math.max(a,n),Number.isFinite(c)&&(o=Math.min(o,c),r=Math.max(r,c));if(t===n&&(t-=1,n+=1),r===o){let s=Math.abs(o)*.05||1;o-=s,r+=s}return{a:t,b:n,lo:o,hi:r}}function mt(e,t,n,o,r,s=0,a=!1){let c=[],u=null,m=0,y;function d(){m===1&&I(e,"circle",{cx:y[0],cy:y[1],r:a?1.8:3,fill:r}),m=0,u=null}for(let[g,f]of t){if(!Number.isFinite(f)){d();continue}u=u===null?f:s*u+(1-s)*f,y=[n(g),o(u)],c.push((m?"L":"M")+y[0].toFixed(2)+","+y[1].toFixed(2)),m++}d(),I(e,"path",{d:c.join(" "),stroke:r,"stroke-width":a?1.8:2.35,fill:"none","stroke-linejoin":"round","stroke-linecap":"round","vector-effect":"non-scaling-stroke"})}function pt(e,t){let n=I(null,"svg",{viewBox:"0 0 100 32",preserveAspectRatio:"none","aria-hidden":"true"}),{a:o,b:r,lo:s,hi:a}=dt([{points:e}]);return Number.isFinite(s)&&mt(n,e,c=>2+96*(c-o)/(r-o),c=>29-26*(c-s)/(a-s),Ce[t],0,!0),n}var Be=(e,t,n,o,r="middle",s="#617670",a=11)=>I(e,"text",{x:t,y:n,fill:s,"font-size":a,"text-anchor":r},o);function Te(e,{lines:t,alpha:n,mark:o,caption:r,t:s,onStep:a,width:c=Math.max(180,e.clientWidth),height:u=Math.max(110,e.clientHeight)}){e.setAttribute("aria-label",r+" \xB7 "+s("hover")),e.replaceChildren(),e.onpointermove=e.onpointerdown=e.onkeydown=null;let{a:m,b:y,lo:d,hi:g}=dt(t);if(!Number.isFinite(d)){let h=document.createElement("div");return h.className="placeholder",h.textContent=s(t.some(S=>S.count)?"noValue":"noPoints"),e.append(h),{move(){}}}let f=I(e,"svg",{viewBox:`0 0 ${c} ${u}`,role:"img","aria-label":r}),v=u<185?3:4,k=Math.min(9,Math.max(1,1-Math.floor(Math.log10((g-d)/v)))),p=Array.from({length:v+1},(h,S)=>d+S*(g-d)/v),b=p.map(h=>A(h,k));new Set(b).size<b.length&&(b=p.map(h=>h.toExponential(5)));let L=Math.max(36,Math.max(...b.map(h=>h.length))*6.2+11),R=c-(c<440?21:29),z=u-28,V=18,B=h=>L+(R-L)*(h-m)/(y-m),E=h=>z-(z-V)*(h-d)/(g-d);for(let[h,S]of p.entries())I(f,"line",{x1:L,x2:R,y1:E(S),y2:E(S),stroke:"#e0e9e5","stroke-dasharray":h?"4 4":"0"}),Be(f,L-9,E(S)+4,b[h],"end");let je=Math.max(1,Math.min(6,Math.floor((R-L)/68),y-m));for(let h=0;h<=je;h++){let S=Math.round(m+h*(y-m)/je),O=ne(S);O.length>6&&(O=A(S/1e3,1)+"k"),Be(f,B(S),u-6,O,h===je&&O.length>=7?"end":"middle")}let W=[...new Set(t.flatMap(h=>h.points.map(S=>S[0])))].sort((h,S)=>h-S);for(let h of t){let S=Ce[h.color];if(mt(f,h.points,B,E,S,n),!n&&h.points.length<=45)for(let[_,Z]of h.points)Number.isFinite(Z)&&I(f,"circle",{cx:B(_),cy:E(Z),r:2.35,fill:S});let O=h.latest;O&&Number.isFinite(O[1])&&!n&&I(f,"circle",{cx:B(O[0]),cy:E(O[1]),r:4,stroke:"#fff","stroke-width":1.4,fill:S})}if(o?.point&&o.point[0]>=m&&o.point[0]<=y){let h=B(o.point[0]),S=E(o.point[1]),O=Ce[o.color],_=Math.min(c,o.label.length*7+29),Z=Math.max(0,Math.min(c-_,h-_/2)),Qe=S>V+34?S-36:S+11;I(f,"line",{x1:h,x2:h,y1:V,y2:z,stroke:O,"stroke-opacity":.4,"stroke-dasharray":"4 4"}),I(f,"circle",{cx:h,cy:S,r:5,fill:O,stroke:"white","stroke-width":2}),I(f,"rect",{x:Z,y:Qe,width:_,height:23,rx:7,fill:o.color===1?"#fff0e4":"#dcf5eb"}),Be(f,Z+_/2,Qe+15.5,o.label,"middle",o.color===1?"#994511":"#006553",11)}let be=I(f,"g",{"aria-hidden":"true"}),we=o?.point?.[0]??W.at(-1);function Ot(h,S){if(be.replaceChildren(),we=h,!(h<m||h>y)){I(be,"line",{x1:B(h),x2:B(h),y1:V,y2:z,stroke:"#31514b","stroke-width":1.1});for(let O of t){let _=S[O.index];Number.isFinite(_?.[1])&&I(be,"circle",{cx:B(h),cy:E(_[1]),r:4.6,fill:"white",stroke:Ce[O.color],"stroke-width":2.5})}}}function Ze(h){let S=h.clientX-e.getBoundingClientRect().left,O=W.reduce((_,Z)=>Math.abs(B(_)-S)<Math.abs(B(Z)-S)?_:Z);(O!==we||!be.hasChildNodes())&&a(O)}return e.onpointermove=Ze,e.onpointerdown=Ze,e.onkeydown=h=>{if(!["ArrowLeft","ArrowRight","End","Home"].includes(h.key))return;h.preventDefault();let S=W.findIndex(_=>_>=we),O=h.key==="Home"?0:h.key==="End"?W.length-1:h.key==="ArrowLeft"?S===-1?W.length-1:S-1:S<0?W.length-1:S+ +(W[S]===we);a(W[Math.max(0,Math.min(W.length-1,O))])},{move:Ot}}function Ue(e,t,n){let o=URL.createObjectURL(e),r=document.createElement("a");r.href=o,r.download="training-lens-"+(t.sample?"demo-":"")+t.generatedAt.slice(0,10)+"."+n,document.body.append(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(o),3e4)}async function Et(e,t,n,o){let r=document.createElement("div");Te(r,{...e,t,width:n,height:o});let s=r.querySelector("svg");if(!s)return null;s.setAttribute("width",n*2),s.setAttribute("height",o*2),s.setAttribute("font-family","Segoe UI, Microsoft YaHei, sans-serif");let a=new XMLSerializer().serializeToString(s),c=new Image,u=URL.createObjectURL(new Blob([a],{type:"image/svg+xml;charset=utf-8"}));try{return c.src=u,await c.decode(),c}finally{URL.revokeObjectURL(u)}}async function ft({groups:e,report:t,title:n,summary:o,note:r,t:s}){let c=221+e.length*389,u=document.createElement("canvas");u.width=1100*2,u.height=c*2;let m=u.getContext("2d");m.scale(2,2);function y(k,p,b,L,R,z){m.fillStyle=z,m.beginPath(),m.roundRect(k,p,b,L,R),m.fill()}function d(k,p,b,L,R,z=!1,V=1e3,B=!1){m.fillStyle=R,m.font=(z?"600 ":"400 ")+L+"px Segoe UI, Microsoft YaHei UI, sans-serif",m.textAlign=B?"right":"left";let E=String(k).replace(/[\\u0000-\\u001f\\u202a-\\u202e\\u2066-\\u2069]/g," ").slice(0,256);if(m.measureText(E).width>V){for(;E.length>1&&m.measureText(E+"\u2026").width>V;)E=E.slice(0,-1);E+="\u2026"}m.fillText(E,p,b)}let g="#123d37",f="#53716b";y(0,0,1100,c,0,"#f3f7f5"),y(0,0,1100,101,0,g),d("Training Lens",40,36,17,"#9ce8cc",!0),d(n,40,76,26,"white",!0,680),d(t.sample?s("demo"):"TensorBoard",1060,36,16,"#ffca9a",!0,330,!0),d(t.generatedAt.slice(0,19).replace("T"," ")+" UTC",1060,73,15,"#deeee8",!1,330,!0);let v=122;for(let k of e){y(25,v,1050,371,15,"white");let p=975/k.lines.length;for(let[L,R]of k.lines.entries()){let z=56+L*p,V=["#00816e","#cb6028","#6665b2","#346887"][R.color];y(z,v+28,20,4,2,V),d(R.run+" \xB7 "+R.tag,z+29,v+35,16,g,!0,p-44),d(A(R.latest?.[1],5),z,v+72,24,V,!0,p*.45),R.latest?d((R.axis==="\u8BAD\u7EC3\u8F6E\u6B21"?s("epoch"):"Step")+" "+ne(R.latest[0]),z+p-20,v+70,14,f,!1,p*.5,!0):d(s(R.missing?"missing":"noPoints"),z+32,v+70,14,f,!1,p-50)}let b=await Et(k,s,760,190);b?m.drawImage(b,49,v+99,1002,250):d(s("noValue"),64,v+200,18,f),v+=389}return d(o,41,v+19,19,g,!0,1e3),d(r,41,v+54,14,f,!1,1e3),new Promise((k,p)=>u.toBlob(b=>b?k(b):p(Error("PNG")),"image/png"))}var ht={windowSize:["\u6700\u8FD1\u533A\u95F4\u7684\u6B65\u6570","Recent window in steps"],useWindow:["\u67E5\u770B\u533A\u95F4","Apply range"],windowStart:["\u8FD1 ","Last "],windowEnd:[" \u6B65",""],exportFailed:["\u65E0\u6CD5\u5BFC\u51FA\u56FE\u7247\uFF0C\u8BF7\u6539\u7528 Markdown \u6216 JSON\u3002","Cannot create the image. Try Markdown or JSON."],savedImage:["\u56FE\u7247\u5DF2\u751F\u6210\u3002","Chart image created."],overview:["\u66F2\u7EBF\u6982\u89C8","Overview"],compare:["\u5B9E\u9A8C\u5BF9\u6BD4","Compare"],alerts:["\u63D0\u9192","Alerts"],report:["\u5BFC\u51FA\u62A5\u544A","Export"],run:["\u8FD0\u884C","Run"],demo:["\u5408\u6210\u793A\u4F8B","Synthetic demo"],readonly:["\u672C\u5730\u53EA\u8BFB","Read-only"],refresh:["\u5237\u65B0","Refresh"],pause:["\u6682\u505C","Pause"],resume:["\u7EE7\u7EED","Resume"],paused:["\u5DF2\u6682\u505C\u5237\u65B0","Updates paused"],adjust:["\u8C03\u6574\u89C6\u56FE","View"],try:["\u5148\u770B\u793A\u4F8B","Try the demo"],all:["\u5168\u90E8","All"],recent:["\u8FD1 4,000 \u6B65","Last 4k"],seek:["\u67E5\u770B\u539F\u59CB\u8BB0\u5F55","Inspect raw step"],go:["\u5B9A\u4F4D","Go"],details:["\u8FD0\u884C\u8BE6\u60C5\u4E0E\u65E5\u5FD7\u4FE1\u606F","Run details & metadata"],done:["\u5B8C\u6210","Done"],close:["\u5173\u95ED","Close"],scene:["\u573A\u666F","Preset"],smoothing:["\u663E\u793A\u5E73\u6ED1","Display smoothing"],primary:["\u4E3B\u6307\u6807","Primary"],secondary:["\u526F\u6307\u6807","Secondary"],direction:["\u4E3B\u6307\u6807\u76EE\u6807","Primary objective"],overlay:["\u53CC\u66F2\u7EBF\u663E\u793A","Two-series layout"],merged:["\u540C\u7C7B\u6307\u6807\u81EA\u52A8\u53E0\u52A0","Auto-overlay like metrics"],split:["\u5206\u56FE\u663E\u793A","Separate charts"],assumption:["\u4EC5\u6309\u6807\u7B7E\u540D\u79F0\u5339\u914D\u8BAD\u7EC3\u4E0E\u8BC4\u4F30\u6307\u6807\u3002\u8BF7\u786E\u8BA4\u5355\u4F4D\u4E00\u81F4\uFF0C\u5E73\u6ED1\u53EA\u5F71\u54CD\u7ED8\u56FE\u3002","Pairing uses tag names. Check that units match. Smoothing affects only the plot."],reset:["\u6062\u590D\u9ED8\u8BA4","Reset"],more:["\u663E\u793A\u66F4\u591A","Show more"],compareHelp:["\u9009\u62E9\u540C\u4E00\u6807\u7B7E\uFF0C\u6700\u591A\u518D\u52A0\u4E24\u6B21\u8FD0\u884C\u3002\u6BD4\u8F83\u53EA\u91C7\u7528\u5171\u540C\u7684\u5B9E\u9645\u8BB0\u5F55\u6B65\u6570\u3002","Select the same tag in up to two other runs. Only actual shared steps are compared."],base:["\u5F53\u524D\u8FD0\u884C","Current run"],metric:["\u6BD4\u8F83\u6307\u6807","Compare metric"],compareNow:["\u67E5\u770B\u5BF9\u6BD4","Compare runs"],singleRun:["\u5F53\u524D\u76EE\u5F55\u53EA\u53D1\u73B0\u4E00\u6B21\u8FD0\u884C\u3002\u8BF7\u4F7F\u7528\u5305\u542B\u591A\u4E2A\u5B9E\u9A8C\u5B50\u76EE\u5F55\u7684\u65E5\u5FD7\u6839\u76EE\u5F55\u3002","Only one run was found. Open a directory containing multiple experiment folders."],missingRun:["\u8FD0\u884C\u5DF2\u79FB\u52A8\u3002\u8BF7\u91CD\u65B0\u9009\u62E9\u3002","This run moved. Choose another run."],alertHelp:["\u4E3B\u56FE\u548C\u526F\u56FE\u51FA\u73B0\u975E\u6709\u9650\u503C\u3001\u957F\u65F6\u95F4\u672A\u5199\u5165\u6216\u7F3A\u5C11\u6570\u636E\u65F6\uFF0C\u5728\u5F53\u524D\u9875\u9762\u63D0\u9192\u3002\u9608\u503C\u53EA\u68C0\u67E5\u4E3B\u6307\u6807\u7684\u672B\u6761\u8BB0\u5F55\u3002","This page flags non-finite values, stale logs and missing data. Thresholds check the primary metric\u2019s last record."],condition:["\u89E6\u53D1\u6761\u4EF6","Condition"],limit:["\u9608\u503C","Threshold"],disable:["\u5173\u95ED\u9608\u503C","Clear rule"],saveRule:["\u4FDD\u5B58\u9608\u503C","Save threshold"],reportHelp:["\u62A5\u544A\u5305\u542B\u6240\u9009\u533A\u95F4\u7684\u7EDF\u8BA1\u3001\u76F8\u540C\u6B65\u6570\u5BF9\u6BD4\u548C\u63D0\u9192\u3002\u5206\u4EAB\u524D\u8BF7\u68C0\u67E5\u5B9E\u9A8C\u540D\u548C\u6307\u6807\u540D\u3002","The report includes range statistics, shared steps and alerts. Check run names and tags before sharing."],ask:["\u5728 DSH \u4E2D\u8FFD\u95EE","Ask in DSH"],privacy:["\u771F\u5B9E\u770B\u677F\u53EF\u5C06\u4E0B\u65B9\u95EE\u9898\u590D\u5236\u5230 DSH\u3002\u8C03\u7528\u5206\u6790\u5DE5\u5177\u4F1A\u628A\u8FD0\u884C\u540D\u3001\u6307\u6807\u540D\u548C\u7EDF\u8BA1\u7ED3\u679C\u5E26\u5165\u5BF9\u8BDD\uFF0C\u53EF\u80FD\u53D1\u7ED9\u914D\u7F6E\u7684\u6A21\u578B\u670D\u52A1\u3002","For a live dashboard, copy the question below into DSH. Tool results include run names, tags and statistics and may reach your configured model provider."],sampleAsk:["\u793A\u4F8B\u4E0D\u8FDE\u63A5 DSH \u5DE5\u5177\u3002\u6253\u5F00\u81EA\u5DF1\u7684\u65E5\u5FD7\u540E\uFF0C\u53EF\u4EE5\u5728\u5BF9\u8BDD\u4E2D\u8BE2\u95EE\u6700\u8FD1 5,000 \u6B65\u7684\u53D8\u5316\u3002","The demo is separate from DSH tools. Open your own logs to ask about the last 5,000 steps."],openLogs:["\u6253\u5F00\u6211\u7684\u65E5\u5FD7","Open my logs"],how:["\u5728 DSH \u4FA7\u680F\u6253\u5F00\u300C\u8BAD\u7EC3\u89C6\u7A97\u300D\uFF0C\u9009\u62E9\u300C\u6253\u5F00\u6211\u7684\u65E5\u5FD7\u300D\u3002\u586B\u5165 events.out.tfevents.* \u6240\u5728\u76EE\u5F55\u7684\u7EDD\u5BF9\u8DEF\u5F84\u548C\u8BAD\u7EC3\u73AF\u5883\u7684 Python\u3002","Open Training Lens in the DSH sidebar and choose Open my logs. Enter an absolute directory containing events.out.tfevents.* and your Python executable."],checkHelp:["\u70B9\u51FB\u300C\u68C0\u67E5\u73AF\u5883\u300D\u786E\u8BA4 Python 3.10+\u3001TensorBoard \u548C\u76EE\u5F55\u72B6\u6001\uFF0C\u518D\u70B9\u300C\u542F\u52A8\u5E76\u67E5\u770B\u300D\u3002\u63D2\u4EF6\u4E0D\u4F1A\u5B89\u88C5\u4F9D\u8D56\u3002","Check Python 3.10+, TensorBoard and the directory with Check environment, then choose Start and view. The plugin never installs dependencies."],back:["\u8FD4\u56DE\u672C\u5730\u65E5\u5FD7","Back to local logs"],general:["\u901A\u7528","General"],rl:["\u5F3A\u5316\u5B66\u4E60","Reinforcement learning"],supervised:["\u5FAE\u8C03 / \u76D1\u7763\u5B66\u4E60","Fine-tuning / supervised"],performance:["\u6027\u80FD","Performance"],custom:["\u81EA\u5B9A\u4E49","Custom"],eval:["\u8BC4\u4F30","Evaluation"],train:["\u8BAD\u7EC3","Training"],progress:["\u8FDB\u5EA6","Progress"],optimization:["\u4F18\u5316","Optimization"],system:["\u7CFB\u7EDF","System"],other:["\u5176\u4ED6","Other"],none:["\u4EC5\u770B\u6781\u503C","Extrema only"],min:["\u8D8A\u4F4E\u8D8A\u597D","Minimize"],max:["\u8D8A\u9AD8\u8D8A\u597D","Maximize"],off:["\u5173\u95ED","Off"],pinned:["\u5DF2\u56FA\u5B9A","Pinned"],pin:["\u56FA\u5B9A","Pin"],search:["\u6309\u6807\u7B7E\u540D\u641C\u7D22\u6307\u6807","Search tag names"],library:["\u6307\u6807\u5E93","Metric library"],noMatches:["\u6CA1\u6709\u5339\u914D\u7684\u6307\u6807\uFF0C\u8BF7\u66F4\u6362\u5173\u952E\u8BCD\u6216\u5206\u7EC4\u3002","No matching tags. Try another search or group."],noPins:["\u672A\u56FA\u5B9A\u6307\u6807\uFF0C\u53EF\u5728\u8C03\u6574\u89C6\u56FE\u4E2D\u6DFB\u52A0\u3002","Pin metrics in View."],above:["\u9AD8\u4E8E","Above"],below:["\u4F4E\u4E8E","Below"],stale:["\u5199\u5165\u8F83\u65E9","No recent writes"],invalid:["\u5B58\u5728 NaN \u6216\u65E0\u7A77\u503C","NaN or infinite values"],missing:["\u6B64\u8FD0\u884C\u672A\u8BB0\u5F55\u8BE5\u6307\u6807","Not logged in this run"],noPoints:["\u533A\u95F4\u5185\u6CA1\u6709\u8BB0\u5F55","No records in this range"],axisMismatch:["\u6A2A\u8F74\u7C7B\u578B\u4E0D\u540C\uFF0C\u4E0D\u80FD\u76F4\u63A5\u5BF9\u6BD4","Different axes, comparison unavailable"],calm:["\u5F53\u524D\u6CA1\u6709\u89E6\u53D1\u63D0\u9192","No active alerts"],disabled:["\u672A\u8BBE\u7F6E\u9608\u503C","No threshold set"],loading:["\u6B63\u5728\u8BFB\u53D6\u65E5\u5FD7\u2026","Reading events\u2026"],waiting:["\u7B49\u5F85 TensorBoard \u4E8B\u4EF6\u6587\u4EF6","Waiting for TensorBoard events"],emptyHelp:["\u8BF7\u9009\u62E9\u5305\u542B events.out.tfevents.* \u7684\u76EE\u5F55\u3002\u652F\u6301\u591A\u4E2A\u8FD0\u884C\u5B50\u76EE\u5F55\uFF0C\u5199\u5165\u65B0\u8BB0\u5F55\u540E\u4F1A\u81EA\u52A8\u5237\u65B0\u3002","Use a directory containing events.out.tfevents.* files. Run folders are supported. New events appear automatically."],noTags:["\u5DF2\u7ECF\u627E\u5230\u4E8B\u4EF6\u6587\u4EF6\uFF0C\u5C1A\u672A\u8BFB\u5230\u6807\u91CF","Event files found, no scalar records yet"],noTagsHelp:["\u7B49\u5F85\u9996\u6761\u6807\u91CF\u5199\u5165\uFF0C\u6216\u68C0\u67E5\u8BAD\u7EC3\u811A\u672C\u662F\u5426\u8BB0\u5F55\u4E86 scalar\u3002\u56FE\u50CF\u548C\u7EAF\u6587\u672C\u4E0D\u4F1A\u663E\u793A\u4E3A\u66F2\u7EBF\u3002","Wait for the first scalar or check your scalar logging. Images and text are not plotted."],unavailable:["\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u672C\u5730\u770B\u677F","Cannot read the local dashboard"],retry:["\u68C0\u67E5\u76D1\u63A7\u662F\u5426\u4ECD\u5728\u8FD0\u884C\uFF0C\u6216\u91CD\u65B0\u9009\u62E9\u65E5\u5FD7\u76EE\u5F55\u3002","Check that the dashboard is running or reselect the log directory."],memory:["\u6D4F\u89C8\u5668\u5B58\u50A8\u4E0D\u53EF\u7528\uFF0C\u89C6\u56FE\u8BBE\u7F6E\u53EA\u5728\u672C\u9875\u4FDD\u7559\u3002","Storage unavailable. Settings last for this page only."],chartName:["\u66F2\u7EBF","Curve"],lossPair:["\u8BAD\u7EC3\u4E0E\u9A8C\u8BC1\u635F\u5931","Training & validation loss"],rewardPair:["\u8BAD\u7EC3\u4E0E\u8BC4\u4F30\u5956\u52B1","Training & evaluation reward"],trainLoss:["\u8BAD\u7EC3\u635F\u5931","Training loss"],evalLoss:["\u9A8C\u8BC1\u635F\u5931","Validation loss"],trainReward:["\u8BAD\u7EC3\u5956\u52B1","Training reward"],evalReward:["\u8BC4\u4F30\u5956\u52B1","Evaluation reward"],learningRate:["\u5B66\u4E60\u7387","Learning rate"],throughput:["\u541E\u5410\u91CF","Throughput"],episodes:["\u7D2F\u8BA1\u56DE\u5408","Episodes"],evalAcc:["\u9A8C\u8BC1\u51C6\u786E\u7387","Validation accuracy"],trainAcc:["\u8BAD\u7EC3\u51C6\u786E\u7387","Training accuracy"],low:["\u6700\u4F4E\u70B9","Minimum"],high:["\u6700\u9AD8\u70B9","Maximum"],best:["\u76EE\u6807\u6700\u4F18\u503C","Objective optimum"],records:["\u6761\u8BB0\u5F55","records"],firstHigher:["\u9996\u6B21\u66F4\u9AD8","First higher"],firstLower:["\u9996\u6B21\u66F4\u4F4E","First lower"],change:["\u533A\u95F4\u9996\u672B\u53D8\u5316","First-to-last change"],locate:["\u5B9A\u4F4D\u5230","Jump to"],noShared:["\u6CA1\u6709\u5171\u540C\u7684\u6709\u6548\u8BB0\u5F55\u6B65\u6570","No finite shared steps"],exact:["\u53EA\u6BD4\u8F83\u53CC\u65B9\u90FD\u8BB0\u5F55\u7684\u6B65\u6570\u3002","Only shared recorded steps are compared."],extremeOnly:["\u6781\u503C\u6765\u81EA\u539F\u59CB\u8BB0\u5F55\uFF0C\u4E0D\u4EE3\u8868\u6700\u4F73\u6A21\u578B\u3002","Recorded extrema do not identify the best model."],missingEval:["\u672A\u89C1\u9A8C\u8BC1\u8BB0\u5F55","No evaluation tags"],checkEval:["\u68C0\u67E5\u8BAD\u7EC3\u811A\u672C\u662F\u5426\u5DF2\u8FD0\u884C\u9A8C\u8BC1\u5E76\u5199\u5165\u6807\u91CF\uFF0C\u6216\u5207\u6362\u8FD0\u884C\u3002\u6CA1\u6709\u9A8C\u8BC1\u6570\u636E\u65F6\u4E0D\u8865\u96F6\u3002","Check whether evaluation scalars were logged or try another run. Missing values are never filled with zero."],noEval:["\u5F53\u524D\u8FD0\u884C\u6CA1\u6709\u8BC6\u522B\u5230\u9A8C\u8BC1\u6216\u8BC4\u4F30\u6807\u7B7E\u3002","No validation or evaluation tag was recognized in this run."],latest:["\u672B\u6761\u8BB0\u5F55","Latest record"],lastShared:["\u672B\u6B21\u5171\u540C\u8BB0\u5F55","Last shared step"],difference:["\u5F53\u524D\u51CF\u5BF9\u7167","Current minus baseline"],separate:["\u5206\u56FE\u5C55\u793A\uFF0C\u4E0D\u540C\u6307\u6807\u5404\u7528\u81EA\u5DF1\u7684\u7EB5\u8F74\u3002","Separate charts use independent scales."],sampleFoot:["\u4EC5\u4F9B\u4F53\u9A8C \xB7 \u6240\u6709\u6570\u503C\u5747\u4E3A\u5408\u6210\u6570\u636E","Synthetic data for demonstration only"],liveFoot:["\u4EC5\u8BFB\u53D6\u4E8B\u4EF6\u6587\u4EF6 \xB7 \u5199\u5165\u65F6\u95F4\u4E0D\u4EE3\u8868\u8BAD\u7EC3\u8FDB\u7A0B\u5B58\u6D3B","Read-only \xB7 Log activity does not establish trainer health"],gap:["\u672A\u91C7\u6837","Not logged"],hover:["\u79FB\u52A8\u6307\u9488\u6216\u6309 \u2190 \u2192 \u8BFB\u6570","Hover or press \u2190 \u2192 to inspect"],raw:["\u539F\u59CB\u6570\u503C","Raw values"],sampled:["\u663E\u793A\u5DF2\u62BD\u6837\uFF0C\u5B9A\u4F4D\u4E0E\u7EDF\u8BA1\u4F7F\u7528\u539F\u59CB\u8BB0\u5F55","Display sampled. Lookup and statistics use original events."],smoothed:["\u5E73\u6ED1\u66F2\u7EBF\uFF0C\u8BFB\u6570\u4E3A\u539F\u503C","Smoothed paths, raw readings"],latestWrite:["\u6700\u8FD1\u5199\u5165","Last write"],seconds:["\u79D2\u524D","s ago"],minutes:["\u5206\u949F\u524D","m ago"],hours:["\u5C0F\u65F6\u524D","h ago"],days:["\u5929\u524D","d ago"],epoch:["\u8F6E\u6B21","Epoch"],target:["\u76EE\u6807\u8F6E\u6B21","Target epochs"],config:["\u90E8\u5206\u914D\u7F6E\u4FE1\u606F\u4E0D\u53EF\u7528\uFF0C\u6807\u91CF\u4ECD\u53EF\u67E5\u770B\u3002","Some metadata is unavailable. Scalars remain visible."],pointError:["\u672A\u80FD\u8BFB\u53D6\u8BE5\u6B65\u7684\u539F\u59CB\u8BB0\u5F55","Could not load the raw record"],comparison:["\u540C\u6807\u7B7E\u5BF9\u6BD4","Same-tag comparison"],useSample:["\u5207\u6362\u5230\u793A\u4F8B","Try the demo"],unit:["\u53E0\u52A0\u4F9D\u636E\u6807\u7B7E\u540D\u79F0\uFF0C\u8BF7\u6838\u5BF9\u5355\u4F4D","Tags paired by name. Verify units."],prev:["\u4E0A\u4E00\u4E2A\u6709\u6548\u503C","Previous finite value"],root:["\u65E5\u5FD7\u76EE\u5F55","Log directory"],noValue:["\u6CA1\u6709\u6709\u6548\u503C","No finite values"],alertCount:["\u67E5\u770B\u63D0\u9192","View alerts"],status:["\u5199\u5165\u72B6\u6001","Write status"],threshold:["\u9608\u503C","Threshold"]};var i=e=>document.getElementById(e),vt=new URLSearchParams(location.search),Re=document.documentElement.hasAttribute("data-offline"),bt=new Map,ue;try{ue=window.localStorage}catch{}function ge(e,t){try{return t!==void 0&&ue.setItem("training-lens:"+e,t),ue.getItem("training-lens:"+e)}catch{return null}}var q=(vt.get("lang")||ge("lang")||(Re?document.documentElement.lang:navigator.language)).startsWith("zh")?"zh":"en",l=e=>ht[e]?.[q==="zh"?0:1]??e,M=(e,t)=>{i(e).textContent=t},H=(e,t)=>{i(e).hidden=!t},fe=(e,t)=>e.setAttribute("aria-pressed",String(!!t)),w=(e,t="",n)=>{let o=document.createElement(e);return t&&(o.className=t),n!=null&&(o.textContent=n),o},wt=e=>{let t=Q(e),n=j(e).evaluation?"eval":"train";return!j(e).evaluation&&!/(^|[\\W_])(train|training|rollout|mcts)(?=$|[\\W_])/i.test(e)?e:t==="loss"||t==="accuracy"||t.includes("reward")?l(n+(t==="loss"?"Loss":t==="accuracy"?"Acc":"Reward")):/^(train|optimizer)[/_]learning_rate$/.test(e)?l("learningRate"):e==="train/tokens_per_sec"?l("throughput"):e==="train/episodes"?l("episodes"):e};function de(e,t,n){let o=JSON.stringify(t);e._options!==o&&(e.replaceChildren(...t.map(([r,s])=>new Option(s,r))),e._options=o),e.value=n}var P=Re||vt.get("demo")==="1",se=!1,x=null,T=null,F,N,me,Ve,oe=null,C=[],G=0,$=null,ie=[],We=!0,pe="",ce,xt,St,qe=!1,J,re,Le=60,ye=ge("overlay")!=="split",he=!1,X=()=>Object.keys(x.series).filter(e=>x.series[e].count),jt=e=>(e?.axis??x?.axis)==="\u8BAD\u7EC3\u8F6E\u6B21"?l("epoch"):"Step",D=(e,t)=>jt(t)+" "+ne(e),Ee=()=>F?.rules.find(e=>e.tag===N?.primary),Fe=()=>T?Ie(T,Ee()):[];function kt(e){F=Y({...F,...e}),bt.set(me,F),We=ot(ue,x.root,x.selected,F)}function U(e){kt(e),$=null,K()}function Mt(){document.documentElement.lang=q==="zh"?"zh-CN":"en";for(let t of document.querySelectorAll("[data-t]"))t.textContent=l(t.dataset.t);M("lang",q==="zh"?"EN":"\u4E2D\u6587"),i("lang").lang=q==="zh"?"en":"zh";for(let t of["alerts","export","search","group","prompt"]){let n=l(t==="export"?"report":t==="group"?"library":t==="prompt"?"ask":t);i(t).setAttribute("aria-label",n),i(t).title=n}i("search").placeholder=l("search");let e=(t,n,o)=>de(i(t),n.map(r=>[r,l(r)]),o);e("scene",Pe,F?.scene||"general"),e("group",["all",...xe],i("group").value||"all"),e("direction",["none","min","max"],N?.direction||"none"),e("overlay",["merged","split"],ye?"merged":"split"),e("op",["above","below"],Ee()?.op||"above"),de(i("smooth"),[["0",l("off")],["0.6","0.6"],["0.9","0.9"]],F?.smooth||"0")}async function $e(e,t){let n=await fetch(e,{signal:t,cache:"no-store",redirect:"error"});if(!n.ok)throw Object.assign(new Error("Unavailable"),{status:n.status});return n.json()}function Nt(e){if(!Number.isFinite(e))return"";let[t,n]=e<60?["seconds",1]:e<3600?["minutes",60]:e<86400?["hours",3600]:["days",86400];return Math.floor(e/n)+l(t)}function ve(){let e=!!(T&&!he);document.body.classList.toggle("live",!P),M("source",l(P?"demo":"readonly"));for(let r of["adjust","compare","export","alerts"])i(r).disabled=!e;for(let r of["refresh","pause","freshness"])H(r,!P);fe(i("overview"),!C.length),fe(i("compare"),C.length),M("pause",l(se?"resume":"pause"));let t=x?.age_seconds!=null?l("latestWrite")+" "+Nt(x.age_seconds):"";M("freshness",se?l("paused"):t),i("freshness").classList.toggle("old",x?.freshness==="stale"),M("runstep",x?.latest_step!=null?D(x.latest_step):"");let n=(x?.runs||[]).map(r=>[r.id,r.id]);de(i("run"),n.length?n:[["","TensorBoard"]],x?.selected||""),i("run").title=x?.selected||"",i("run").disabled=!n.length,M("foot",l(P?"sampleFoot":"liveFoot")),M("switchSource",l(Re?"openLogs":P?"back":"useSample"));let o=pe||(!We&&!P?l("memory"):"");if(H("status",!!o),M("status",o),H("empty",!e),H("dashboard",e),H("try",!P&&!e),!e){let r=he;M("emptyTitle",l(r?"unavailable":x?x.runs.length?"noTags":"waiting":"loading")),M("emptyHelp",!x&&!r?"":l(r?"retry":x.runs.length?"noTagsHelp":"emptyHelp"))}H("badge",e&&Fe().length),M("badge",Fe().length)}function Ct(){xt?.abort(),clearTimeout(St)}async function K(){ce?.abort(),Ct();let e=ce=new AbortController,t=e.signal,n=setTimeout(()=>e.abort("timeout"),25e3);qe=!0;try{let o=P?ct(oe):await $e("/api/catalog"+(oe?"?"+new URLSearchParams({run:oe}):""),t);if(ce!==e)return;let r=ke(o.root,o.selected);r!==me&&(me=r,F=bt.get(me)??nt(ue,o.root,o.selected),$=null,We=!!ue);let s=Object.keys(o.series).filter(d=>o.series[d].count),a=rt(F,s),c=C.filter(d=>o.runs.some(g=>g.id===d)&&d!==o.selected),u=c.length!==C.length;C=c;let m={run:o.selected,metric:a.primary,secondary:a.secondary,baselines:C,span:G},y=s.length?P?ut(m):await $e("/api/focus?"+ze(m),t):null;if(ce!==e)return;(Ve!==o.selected||N?.primary!==a.primary)&&($=null),x=o,oe=Ve=o.selected,T=y,N=a,J=m,he=!1,pe=u?l("missingRun"):"",Xe()}catch(o){if(ce!==e)return;o.status===404?(oe=null,C=[],pe=l("missingRun")):pe=l("unavailable"),he=!0,T=null;for(let r of document.querySelectorAll("dialog[open]"))r.close();ve(),!o.status&&o.name!=="AbortError"&&o.message!=="Failed to fetch"&&console.error(o)}finally{clearTimeout(n),ce===e&&(qe=!1)}}function At(e,t){let n=C.length?t:j(e.tag).evaluation?1:0;return{...e,index:t,color:n,display:C.length?e.run:wt(e.tag)}}function Pt(e,t){i(e).replaceChildren(...t.map(n=>{let o=w("div","series color"+n.color),r=w("label","",n.display);return r.prepend(w("i")),o.title=n.run+" \xB7 "+n.tag,o.append(r,w("b","",A(n.latest?.[1])),w("small","",n.latest?D(n.latest[0],n):l(n.missing?"missing":"noPoints"))),o}))}function Je(){if(!T)return;let e=T.lines.map(At),t=e[0],n=st(T)&&(ye||C.length),o=n?[]:e.slice(1),r=n?e:e.slice(0,1);n&&!C.length&&r.sort((g,f)=>g.color-f.color);let s=t.display,a=Q(t.tag),c=C.length?t.tag:r.length===1?s:a==="loss"?l("lossPair"):a.includes("reward")?l("rewardPair"):t.tag;M("title",c),i("title").title=t.tag;let u=_e(t.tag,N.direction),m=t[u]?{point:t[u],label:l(u==="minimum"?"low":"high")+" "+A(t[u][1]),color:t.color}:null,y=(g,f,v,k,p)=>(Pt(v,k),M(f,l("hover")),{plot:Te(i(g),{lines:k,alpha:Number(F.smooth),mark:p,caption:k.map(L=>L.tag).join(" / "),t:l,onStep:Oe}),hintId:f,group:k,lines:k,alpha:Number(F.smooth),mark:p,caption:k.map(L=>L.tag).join(" / ")});H("other",o.length),ie=[y("chart","hint","legend",r,m)],H("third",o.length>1),o.length&&ie.push(y("otherChart","otherHint","otherLegend",[o[0]],null)),o.length>1&&ie.push(y("thirdChart","thirdHint","thirdLegend",[o[1]],null));let d=[];o.length&&d.push(l("separate")),e.some(g=>g.downsampled)&&d.push(l("sampled")),Number(F.smooth)&&d.push(l("smoothed")),M("plotnote",d.join(" \xB7 ")||(r.length===2&&!C.length?l("unit"):l("raw"))),$!=null&&Oe($)}function Oe(e){if(!Number.isSafeInteger(e)||!T)return;$=e,Ct();let t=T.lines.map(s=>s.points.find(a=>a[0]===e)),n=T.lines.some((s,a)=>s.downsampled&&!t[a]),o=s=>{for(let{plot:a,group:c,hintId:u}of ie){a.move(e,s);let m=c.map(y=>{let d=s[y.index],g=d?d[1]==null?"NaN / \u221E":A(d[1],6):l("gap"),f=w("span","",y.display+" ");return f.append(w("b","",g)),f});i(u).replaceChildren(w("b","",D(e,c[0])),...m)}};if(!n){o(t);return}let r=xt=new AbortController;for(let{hintId:s}of ie)M(s,D(e)+" \u2026");St=setTimeout(async()=>{try{let s=await $e("/api/focus?"+ze(J,e),r.signal);r.signal.aborted||o(s.lines.map(a=>a.point))}catch{if(!r.signal.aborted)for(let{hintId:s}of ie)M(s,l("pointError"))}},70)}function zt(){let e=T.lines.map(At),t=e[0],n=_e(t.tag,N.direction),o=n==="minimum",r=t[n],s=t[o?"after_min":"after_max"],c=!X().some(g=>j(g).evaluation)&&!!Q(t.tag)&&!C.length,u=i("summary");u.replaceChildren();let m=(g,f,v)=>{let k=w("div","srow color"+v);k.append(w("span","",g),w("strong","",f)),u.append(k)},y=g=>u.append(w("h3","",g));i("big").classList.toggle("message",!r),M("kicker",t.display+" \xB7 "+l(o?"low":"high")),M("big",r?A(r[1]):l(t.missing?"missing":t.count?"noValue":"noPoints")),M("context",r?D(r[0])+"  /  "+t.count+" "+l("records"):t.tag),H("locate",r),r&&(M("locate",l("locate")+" "+D(r[0])+"  \u2192"),i("locate").onclick=()=>{i("chart").focus({preventScroll:!0}),i("step").value=r[0],Oe(r[0]),i("chart").scrollIntoView({behavior:"smooth",block:"nearest"})});let d=ee(T,0,C.length?"first":n);if(!r)y(t.tag),M("note",l(t.missing?"missing":"noValue"));else if(c)y(l("missingEval")),u.append(w("p","",l("checkEval"))),M("note",l("extremeOnly"));else if(C.length){y(l("difference"));for(let[g,f]of e.slice(1).entries()){let v=ee(T,g,"first");m(f.run+(v?" \xB7 "+D(v.end[0]):""),v?Ae(v.difference):"\u2014",f.color)}M("note",l("exact"))}else if(d?.changes){y(D(d.start[0])+"  \u2192  "+ne(d.end[0]));for(let g of[...e].sort((f,v)=>f.color-v.color))m(g.display,Ae(d.changes[g.index]),g.color);M("note",(s?l(o?"firstHigher":"firstLower")+" "+D(s[0])+" \xB7 ":"")+l("exact"))}else y(l("change")),m(t.display,Ae(le(t.latest?.[1],t.first?.[1])),t.color),s&&m(l(o?"firstHigher":"firstLower"),D(s[0]),1),d&&m(l("lastShared"),D(d.end[0]),0),M("note",e[1]&&te(t.tag,e[1].tag)&&!d?l("noShared"):l("extremeOnly"))}function _t(){if(H("comparisons",C.length),i("comparisons").replaceChildren(),!!C.length){i("comparisons").append(w("h3","",l("comparison")+" \xB7 "+N.primary));for(let[e,t]of T.lines.slice(1).entries()){let n=ee(T,e,"first"),o=w("div","pair");o.append(w("b","",t.run),w("span","",n?l("lastShared")+" \xB7 "+D(n.end[0]):l(t.missing?"missing":T.pairs[e]?"noShared":"axisMismatch"))),n&&o.append(w("span","",A(n.end[1])+" \u2212 "+A(n.end[2])+" = "+A(n.difference))),i("comparisons").append(o)}}}function It(e){let t=X().find(n=>e!==n&&te(e,n));U({primary:e,secondary:t||e})}function Dt(){let e=N.pins.map((t,n)=>{let o=Object.hasOwn(x.series,t)?x.series[t]:null,r=j(t).evaluation?1:Q(t)?0:2+n%2,s=w("button","panel metric");s.title=t,fe(s,t===N.primary),s.append(w("div","name",wt(t)));let a=w("div","row");return a.append(w("strong","",A(o?.latest?.[1]))),o&&a.append(pt(o.points,r)),s.append(a,w("small","",o?.latest?t+" \xB7 "+D(o.latest[0]):l("missing"))),o?.latest_wall!=null&&s.append(w("small","age",Nt(Math.max(0,x.generated_at-o.latest_wall)))),s.onclick=()=>It(t),s});i("cards").replaceChildren(...e),e.length||i("cards").append(w("small","",l("noPins")))}function Tt(e){let t=T.lines[e.index];return(C.length?t.run+" \xB7 ":"")+t.tag+" \xB7 "+(e.value!=null?A(e.value)+" ":"")+l(e.code)+(e.count?" \xD7 "+e.count:"")+(e.limit!=null?" "+A(e.limit,6):"")}function Ht(){let e=i("metadata");e.replaceChildren();let t=(o,r)=>e.append(w("p","",o+"  \xB7  "+r));t(l("library"),X().length+" \xB7 "+l("eval")+" "+X().filter(o=>j(o).evaluation).length),P||t(l("root"),x.root),x.target&&t(l("target"),x.target),x.latest_wall!=null&&t(l("latestWrite"),new Date(x.latest_wall*1e3).toLocaleString());for(let[o,r]of Object.entries(x.config||{}))t(o,r);for(let o of T.lines)t(o.run+" \xB7 "+o.tag,[o.count+" "+l("records"),l("low")+" "+A(o.minimum?.[1]),l("high")+" "+A(o.best?.[1]),l("latest")+" "+A(o.latest?.[1]),l("prev")+" "+A(o.previous_finite?.[1])].join(" \xB7 "));let n=Fe().map(Tt);x.warnings?.length&&n.push(l("config")),X().some(o=>j(o).evaluation)||n.push(l("noEval")),H("warnings",n.length),i("warnings").replaceChildren(...n.map(o=>w("p","",o)))}function Xe(){if(ve(),!T)return;let e=i("range").lastElementChild;e.value=F.recentSteps,e.textContent=F.recentSteps===4e3?l("recent"):l("windowStart")+ne(F.recentSteps)+l("windowEnd");for(let t of i("range").children)fe(t,Number(t.value)===G);Je(),zt(),_t(),Dt(),Ht(),i("settings").open&&Lt(),i("alertDialog").open&&Ke(!1)}function Ge(){let e=N.pins;M("libraryTitle",l("library")+" \xB7 "+e.length+"/"+6);let t=tt(new Set([...X(),...e]),i("search").value,i("group").value),n=document.activeElement,o=t.slice(0,Le).map(r=>{let s=w("div","item"),a=w("span","",r),c=Object.hasOwn(x.series,r)?x.series[r]:null;a.append(w("small","",c?.latest?[A(c.latest[1],6),D(c.latest[0]),c.count+" "+l("records"),l("low")+" "+A(c.minimum?.[1]),l("high")+" "+A(c.best?.[1])].join(" \xB7 "):l("missing"))),s.append(a);let u=(y,d,g,f=!1)=>{let v=w("button","",l(y));v.dataset.action=r+"/"+y,v.setAttribute("aria-label",l(y)+" \xB7 "+r),fe(v,d),v.onclick=g,v.disabled=f,s.append(v)};u("primary",N.primary===r,()=>U({primary:r,secondary:null})),u("secondary",N.secondary===r,()=>U({secondary:r}),N.primary===r||C.length>0);let m=e.includes(r);return u(m?"pinned":"pin",m,()=>U({pins:m?e.filter(y=>y!==r):[...e,r]}),!m&&e.length>=6),s});if(i("library").replaceChildren(...o),o.length||i("library").append(w("p","",l("noMatches"))),n?.dataset.action)for(let r of i("library").querySelectorAll("button"))r.dataset.action.replace(/\\/pinned$/,"/pin")===n.dataset.action.replace(/\\/pinned$/,"/pin")&&r.focus({preventScroll:!0});H("more",t.length>Le)}function Lt(){i("windowSize").value=F.recentSteps,i("scene").value=F.scene,i("smooth").value=F.smooth,i("direction").value=N.direction,i("overlay").value=ye?"merged":"split";let e=X(),t=[...new Set([N.primary,N.secondary,...e].filter(Boolean))].map(n=>[n,n+(e.includes(n)?"":" \xB7 "+l("missing"))]);de(i("primary"),t,N.primary),de(i("secondary"),[["",l("off")],...t.filter(([n])=>n!==N.primary)],N.secondary||""),i("secondary").disabled=!!C.length,Ge()}function Bt(){let e=x.runs.filter(o=>o.id!==x.selected);M("base",x.selected),de(i("compareTag"),X().map(o=>[o,o]),Object.hasOwn(x.series,N.primary)?N.primary:X()[0]);let t=e.map(o=>{let r=w("label"),s=w("input");return s.type="checkbox",s.value=o.id,s.checked=C.includes(o.id),s.onchange=n,r.append(s,w("span","",o.id)),r});i("runList").replaceChildren(...t);function n(){let o=[...i("runList").querySelectorAll("input")],r=o.filter(s=>s.checked);for(let s of o)s.disabled=r.length>=2&&!s.checked;i("applyCompare").disabled=!r.length,M("compareNote",e.length?r.length+" / 2":l("singleRun"))}n(),i("compareDialog").showModal()}function Ut(){C=[],$=null,i("compareDialog").close(),K()}function Ke(e=!0){let t=Fe().map(o=>w("p","",Tt(o)));i("events").replaceChildren(...t.length?t:[w("p","calm",l("calm"))]);let n=Ee();M("ruleName",N.primary+" \xB7 "+(n?l(n.op)+" "+n.limit:l("disabled"))),e&&(i("limit").value=n?.limit??"",i("op").value=n?.op||"above",i("clearRule").disabled=!n)}function Ft(e){let t=F.rules.filter(n=>n.tag!==N.primary);e&&t.push(e),kt({rules:t}),Xe(),Ke()}function Vt(){re=it(T,{sample:P,rule:Ee(),generatedAt:new Date(x.generated_at*1e3).toISOString()}),M("reportText",De(re,q));let e={action:"analyze",run:J.run,metric:J.metric,windowSteps:G||0},n=(C.length?C.map(o=>({...e,baseline:o})):J.secondary?te(J.metric,J.secondary)?[{...e,secondary:J.secondary}]:[e,{...e,metric:J.secondary}]:[e]).map(o=>JSON.stringify(o)).join(`\n`);i("prompt").value=P?l("sampleAsk"):q==="zh"?`\u8BF7\u8C03\u7528 training_lens \u7684 analyze\uFF0C\u6309\u4EE5\u4E0B\u6570\u636E\u9009\u62E9\u8FD0\u884C\u548C\u6307\u6807\u3002\u5BF9\u7167\u8FD0\u884C\u8BF7\u9010\u4E2A\u6BD4\u8F83\u3002\u8BF4\u660E\u6781\u503C\u540E\u7684\u9996\u6B21\u53D8\u5316\uFF0C\u5E76\u7ED9\u51FA\u76F8\u540C\u6B65\u6570\u7684\u8BB0\u5F55\u3002\u7F3A\u5C11\u6570\u636E\u65F6\u8BF7\u660E\u786E\u6307\u51FA\u3002${n}`:`Use training_lens analyze for this selection. Compare baselines one at a time. Explain the first change after the extreme and cite shared steps. Identify missing data. ${n}`,H("reportNotice",!1),i("reportDialog").showModal()}async function qt(e){if(e==="png"){i("png").disabled=!0;try{let o=i("title").textContent,r=[i("kicker").textContent,i("big").textContent,i("context").textContent].join("   \xB7   "),s=[i("plotnote").textContent,i("foot").textContent].filter(Boolean).join("   \xB7   "),a=await ft({groups:ie,report:re,title:o,summary:r,note:s,t:l});Ue(a,re,e),M("reportNotice",l("savedImage"))}catch{M("reportNotice",l("exportFailed"))}finally{i("png").disabled=!1,H("reportNotice",!0)}return}let t=e==="md",n=t?De(re,q):JSON.stringify(re,null,2);Ue(new Blob([n],{type:t?"text/markdown;charset=utf-8":"application/json"}),re,e)}function $t(){if(Re){i("helpDialog").showModal();return}P=!P,se=!1,G=0,oe=null,Ve=null,me=null,$=null,T=null,x=null,C=[],he=!1,pe="",ve(),K()}for(let e of document.querySelectorAll(".close"))e.onclick=()=>e.closest("dialog").close();for(let e of i("range").children)e.onclick=()=>{G=Number(e.value),$=null,K()};i("try").onclick=i("switchSource").onclick=$t;i("lang").onclick=()=>{q=q==="zh"?"en":"zh",ge("lang",q),Mt(),Xe()};i("seek").onsubmit=e=>{e.preventDefault(),Oe(i("step").valueAsNumber)};i("run").onchange=()=>{oe=i("run").value,G=0,$=null,C=[],K()};i("pause").onclick=()=>{se=!se,ve(),se||K()};i("refresh").onclick=()=>void K();i("adjust").onclick=()=>{Lt(),i("settings").showModal()};i("windowForm").onsubmit=e=>{e.preventDefault(),G=i("windowSize").valueAsNumber,i("settings").close(),U({recentSteps:G})};i("scene").onchange=()=>{let e=i("scene").value;U(e==="custom"?{scene:e,primary:N.primary,secondary:N.secondary||N.primary,pins:N.pins}:{scene:e,primary:null,secondary:null,pins:null})};i("primary").onchange=()=>U({primary:i("primary").value,secondary:null});i("secondary").onchange=()=>U({secondary:i("secondary").value||N.primary});i("direction").onchange=()=>U({objectives:{...F.objectives,[N.primary]:i("direction").value}});i("smooth").onchange=()=>U({smooth:i("smooth").value});i("overlay").onchange=()=>{ye=i("overlay").value==="merged",ge("overlay",i("overlay").value),Je()};i("reset").onclick=()=>{G=0,ye=!0,ge("overlay","merged"),U({...Y({}),rules:F.rules})};i("search").oninput=i("group").onchange=()=>{Le=60,Ge()};i("more").onclick=()=>{Le+=60,Ge()};i("overview").onclick=i("clearCompare").onclick=Ut;i("compare").onclick=Bt;i("applyCompare").onclick=()=>{C=[...i("runList").querySelectorAll("input:checked")].map(e=>e.value),i("compareDialog").close(),U({primary:i("compareTag").value,secondary:null})};i("alerts").onclick=()=>{Ke(),i("alertDialog").showModal()};i("rules").onsubmit=e=>{e.preventDefault();let t=i("limit").valueAsNumber;Number.isFinite(t)&&Ft({tag:N.primary,op:i("op").value,limit:t})};i("clearRule").onclick=()=>Ft(null);i("export").onclick=Vt;i("prompt").onclick=()=>i("prompt").select();for(let e of["md","json","png"])i(e).onclick=()=>qt(e);var yt;window.addEventListener("resize",()=>{cancelAnimationFrame(yt),yt=requestAnimationFrame(Je)});Mt();ve();K();setInterval(()=>{!se&&!P&&!qe&&!document.hidden&&!document.querySelector("dialog[open]")&&K()},5e3);})();\n<\/script>\n  </body>\n</html>\n';
var copy = {
  title: ["\u8BAD\u7EC3\u89C6\u7A97", "Training Lens"],
  welcome: [
    "\u8BAD\u7EC3 loss \u8FD8\u5728\u964D\uFF0C\u9A8C\u8BC1 loss \u5462\uFF1F",
    "Training loss is falling. Is validation loss following?"
  ],
  example: ["\u770B\u793A\u4F8B", "Try the demo"],
  myLogs: ["\u6253\u5F00\u6211\u7684\u65E5\u5FD7", "Open my logs"],
  sampleNote: [
    "\u65E0\u9700\u8BAD\u7EC3\u73AF\u5883\uFF0C\u53EF\u76F4\u63A5\u67E5\u770B\u5408\u6210\u6570\u636E\u3001\u5BF9\u6BD4\u5B9E\u9A8C\u548C\u5BFC\u51FA\u62A5\u544A\u3002",
    "No training environment needed. Explore synthetic curves, compare runs and export a report."
  ],
  check: ["\u68C0\u67E5\u73AF\u5883", "Check environment"],
  checking: [
    "\u68C0\u67E5 Python\u3001TensorBoard \u548C\u4E8B\u4EF6\u76EE\u5F55\u2026",
    "Checking Python, TensorBoard and event files\u2026"
  ],
  pythonMissing: [
    "\u672A\u627E\u5230 Python\uFF0C\u8BF7\u586B\u5165\u8BAD\u7EC3\u73AF\u5883\u89E3\u91CA\u5668\u7684\u7EDD\u5BF9\u8DEF\u5F84\u3002",
    "Python was not found. Use the absolute path to your training interpreter."
  ],
  pythonFailed: [
    "\u65E0\u6CD5\u8FD0\u884C Python\u3002\u8BF7\u786E\u8BA4\u89E3\u91CA\u5668\u8DEF\u5F84\u548C\u7248\u672C\u3002",
    "Cannot run Python. Verify the path and version."
  ],
  timeout: [
    "\u68C0\u67E5\u8D85\u65F6\uFF0C\u8BF7\u786E\u8BA4\u89E3\u91CA\u5668\u548C\u76EE\u5F55\u53EF\u8BBF\u95EE\u3002",
    "Check timed out. Verify access to Python and the directory."
  ],
  lowVersion: ["\u9700 Python 3.10 \u6216\u66F4\u9AD8\u7248\u672C\u3002", "Use Python 3.10 or newer."],
  tbMissing: [
    "TensorBoard \u5BFC\u5165\u5931\u8D25\uFF0C\u8BF7\u9009\u62E9\u5DF2\u5B89\u88C5 TensorBoard \u7684 Python\u3002",
    "Cannot import TensorBoard. Select a Python environment with TensorBoard."
  ],
  unset: ["\u8BF7\u586B\u5199\u65E5\u5FD7\u76EE\u5F55\u3002", "Enter the log directory."],
  missing: [
    "\u76EE\u5F55\u8FD8\u4E0D\u5B58\u5728\u3002\u53EF\u9009\u62E9\u68C0\u6D4B\u5199\u5165\u65F6\u542F\u52A8\u3002",
    "Directory not found. Activity mode can wait for it."
  ],
  file: [
    "\u8BF7\u9009\u62E9\u76EE\u5F55\uFF0C\u4E0D\u80FD\u76F4\u63A5\u586B\u4E8B\u4EF6\u6587\u4EF6\u3002",
    "Select a directory instead of an event file."
  ],
  unreadable: [
    "\u65E0\u6CD5\u8BFB\u53D6\u76EE\u5F55\u6216\u4E8B\u4EF6\u6587\u4EF6\uFF0C\u8BF7\u68C0\u67E5\u6743\u9650\u3002",
    "Directory or event file unreadable. Check access."
  ],
  empty: [
    "\u672A\u53D1\u73B0\u4E8B\u4EF6\u6587\u4EF6\uFF0C\u542F\u52A8\u540E\u4F1A\u7B49\u5F85\u5199\u5165\u3002",
    "No event files found. The dashboard can wait for writes."
  ],
  events: [
    "\u4E2A\u4E8B\u4EF6\u6587\u4EF6\uFF0C\u6807\u91CF\u5C06\u5728\u542F\u52A8\u540E\u8BFB\u53D6\u3002",
    "event files found. Scalars will be read on startup."
  ],
  limited: ["\u4EC5\u68C0\u67E5\u4E86\u90E8\u5206\u76EE\u5F55\u3002", "Directory scan was limited."],
  back: ["\u8FD4\u56DE\u770B\u677F", "Back to dashboard"],
  close: ["\u5173\u95ED\u9762\u677F", "Close panel"],
  connection: ["\u8FDE\u63A5\u4E0E\u542F\u52A8\u8BBE\u7F6E", "Connection and startup settings"],
  intro: [
    "\u9009\u597D\u65E5\u5FD7\u76EE\u5F55\u540E\uFF0C\u4E00\u952E\u542F\u52A8\u548C\u67E5\u770B\uFF0C\u4E0D\u7528\u8BB0\u7AEF\u53E3\u3002",
    "Choose your log directory, then start and view without remembering a port."
  ],
  logdir: [
    "TensorBoard \u65E5\u5FD7\u76EE\u5F55\uFF08\u7EDD\u5BF9\u8DEF\u5F84\uFF09",
    "TensorBoard log directory (absolute path)"
  ],
  python: ["Python \u89E3\u91CA\u5668\u7EDD\u5BF9\u8DEF\u5F84", "Absolute Python interpreter path"],
  pythonHint: [
    "\u8BF7\u8F93\u5165\u8BAD\u7EC3\u73AF\u5883\u4E2D\u53EF\u4FE1\u7684 Python \u53EF\u6267\u884C\u6587\u4EF6\u5B8C\u6574\u8DEF\u5F84\u3002\u786E\u8BA4\u5E76\u4FDD\u5B58\u540E\u624D\u80FD\u68C0\u67E5\u6216\u542F\u52A8\u3002",
    "Enter the full path to a trusted Python executable. Confirm and save it before checking or starting."
  ],
  confirmTitle: ["\u4F7F\u7528\u8FD9\u4E2A Python \u89E3\u91CA\u5668\uFF1F", "Use this Python interpreter?"],
  previous: ["\u5F53\u524D\u89E3\u91CA\u5668", "Current interpreter"],
  proposed: ["\u5C06\u4F7F\u7528\u7684\u89E3\u91CA\u5668", "New interpreter"],
  confirmNote: [
    "\u4FDD\u5B58\u540E\uFF0C\u73AF\u5883\u68C0\u67E5\u548C\u770B\u677F\u4F1A\u5728 DSH \u4E3B\u673A\u4E0A\u8FD0\u884C\u6B64\u6587\u4EF6\u3002\u8BF7\u6838\u5BF9\u5B8C\u6574\u8DEF\u5F84\uFF0C\u53EA\u4F7F\u7528\u4F60\u4FE1\u4EFB\u7684\u73AF\u5883\u3002",
    "Checks and the dashboard will run this file on the DSH host. Review the full path and use only an environment you trust."
  ],
  immediate: [
    "\u4FDD\u5B58\u540E\u5C06\u7ACB\u5373\u542F\u52A8\u770B\u677F\u3002",
    "Saving will start the dashboard immediately."
  ],
  confirm: ["\u786E\u8BA4\u5E76\u4FDD\u5B58", "Confirm and save"],
  cancel: ["\u53D6\u6D88", "Cancel"],
  mode: ["\u81EA\u52A8\u542F\u52A8", "Automatic startup"],
  manual: ["\u624B\u52A8\u542F\u52A8", "Manual"],
  startup: ["\u968F DSH \u542F\u52A8", "When DSH starts"],
  activity: ["\u68C0\u6D4B\u5230\u65E5\u5FD7\u5199\u5165\u65F6\u542F\u52A8", "When TensorBoard logs change"],
  activityHint: [
    "\u6BCF 5 \u79D2\u68C0\u67E5\u6307\u5B9A\u76EE\u5F55\u3002\u68C0\u6D4B\u7684\u662F\u65E5\u5FD7\u5199\u5165\uFF0C\u4E0D\u4EE3\u8868\u8BAD\u7EC3\u8FDB\u7A0B\u5065\u5EB7\u3002\u76EE\u5F55\u53EF\u4EE5\u7A0D\u540E\u7531\u8BAD\u7EC3\u5668\u521B\u5EFA\u3002",
    "Checks the selected directory every 5 seconds. Log writes do not certify trainer health. Your trainer may create the directory later."
  ],
  save: ["\u4FDD\u5B58\u8BBE\u7F6E", "Save settings"],
  saved: ["\u8BBE\u7F6E\u5DF2\u4FDD\u5B58", "Settings saved"],
  start: ["\u542F\u52A8\u5E76\u67E5\u770B", "Start and view"],
  stop: ["\u505C\u6B62\u76D1\u63A7", "Stop dashboard"],
  open: ["\u5728\u65B0\u6807\u7B7E\u9875\u6253\u5F00", "Open in new tab"],
  loading: ["\u5904\u7406\u4E2D\u2026", "Working\u2026"],
  running: ["\u76D1\u63A7\u8FD0\u884C\u4E2D", "Dashboard running"],
  stopped: ["\u76D1\u63A7\u672A\u542F\u52A8", "Dashboard stopped"],
  watching: ["\u7B49\u5F85\u65E5\u5FD7\u5199\u5165", "Waiting for log writes"],
  unreachable: ["\u76D1\u63A7\u6682\u65F6\u65E0\u6CD5\u8FDE\u63A5", "Dashboard is unreachable"],
  pause: [
    "\u672C\u6B21\u4F1A\u8BDD\u7684\u81EA\u52A8\u542F\u52A8\u5DF2\u6682\u505C\uFF1B\u4FDD\u5B58\u8BBE\u7F6E\u53EF\u6062\u590D\u3002",
    "Automatic startup is paused for this session; save settings to resume."
  ],
  persist: [
    "\u5F53\u524D\u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u4FDD\u5B58\u4F4D\u7F6E\uFF0C\u8BBE\u7F6E\u4EC5\u5728\u672C\u6B21\u4F1A\u8BDD\u751F\u6548\u3002",
    "This host has no settings location; changes last for this session only."
  ],
  training: [
    "\u505C\u6B62\u53EA\u5173\u95ED\u76D1\u63A7\uFF0C\u4E0D\u5F71\u54CD\u8BAD\u7EC3\u3002\u7AEF\u53E3\u7531\u63D2\u4EF6\u81EA\u52A8\u9009\u62E9\u3002",
    "Stopping closes only the dashboard. The plugin chooses an available port."
  ],
  remote: [
    "DSH \u8FD0\u884C\u5728\u8FDC\u7A0B\u4E3B\u673A\uFF1A\u8BF7\u5148\u8F6C\u53D1\u4E0B\u65B9\u5730\u5740\u7684\u7AEF\u53E3\uFF0C\u518D\u5728\u672C\u673A\u6D4F\u89C8\u5668\u6253\u5F00\u3002",
    "DSH is on a remote host: forward the port below before opening it in your browser."
  ],
  error: ["\u64CD\u4F5C\u5931\u8D25", "Operation failed"],
  preview: ["\u8BAD\u7EC3\u76D1\u63A7", "Training dashboard"]
};
var dictionaries = Object.fromEntries(
  ["zh", "en"].map((lang, i) => [
    lang,
    Object.fromEntries(
      Object.entries(copy).map(([key, values]) => [key, values[i]])
    )
  ])
);
var buttonStyle = {
  padding: "8px 12px",
  borderRadius: 8,
  border: "1px solid #7f8b9b55",
  background: "transparent",
  color: "inherit",
  cursor: "pointer",
  font: "inherit"
};
var inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 10px",
  borderRadius: 8,
  border: "1px solid #7f8b9b66",
  background: "transparent",
  color: "inherit",
  font: "inherit"
};
var defaults = { python: "", logdir: "", port: 0, startMode: "manual" };
function dashboardUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" && url.hostname === "127.0.0.1" && url.port && !url.username && !url.password ? url.origin : null;
  } catch {
    return null;
  }
}
function PythonConfirmation({ pending, t, confirm, cancel, accent }) {
  const dialog = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  const { previous, settings } = pending;
  const pathStyle = {
    display: "block",
    padding: 10,
    marginTop: 5,
    borderRadius: 8,
    background: "#789a9a1f",
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    direction: "ltr",
    unicodeBidi: "isolate"
  };
  return h(
    "dialog",
    {
      ref: dialog,
      "aria-label": t("confirmTitle"),
      onCancel: (event) => {
        event.preventDefault();
        cancel();
      },
      onKeyDown: (event) => event.stopPropagation(),
      style: {
        maxWidth: "min(490px, 84vw)",
        padding: 22,
        borderRadius: 16,
        boxSizing: "border-box",
        color: "inherit",
        background: "var(--bg-primary, Canvas)",
        border: "1px solid #7f8b9b66",
        boxShadow: "0 15px 60px #0005",
        lineHeight: 1.55
      }
    },
    h("h3", { style: { marginTop: 0 } }, t("confirmTitle")),
    previous && h("p", null, t("previous"), h("code", { style: pathStyle }, previous)),
    h(
      "p",
      null,
      t("proposed"),
      h("code", { style: pathStyle }, settings.python)
    ),
    h("p", null, t("confirmNote")),
    settings.startMode !== "manual" && h(
      "p",
      null,
      t(settings.startMode === "startup" ? "immediate" : "activityHint")
    ),
    h(
      "div",
      {
        style: {
          display: "flex",
          gap: 10,
          justifyContent: "flex-end",
          flexWrap: "wrap"
        }
      },
      h(
        "button",
        { type: "button", style: buttonStyle, onClick: cancel },
        t("cancel")
      ),
      h(
        "button",
        { type: "button", style: accent, onClick: confirm },
        t("confirm")
      )
    )
  );
}
function LensPanel({ t, api, close }) {
  const [data, setData] = (0, import_react.useState)(null), [settings, setSettings] = (0, import_react.useState)(defaults);
  const [error, setError] = (0, import_react.useState)(""), [notice, setNotice] = (0, import_react.useState)("");
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [page, setPage] = (0, import_react.useState)("home"), [checks, setChecks] = (0, import_react.useState)(null), [checking, setChecking] = (0, import_react.useState)(false);
  const [pending, setPending] = (0, import_react.useState)(null);
  const needsPython = !settings.python.trim() || settings.python.trim() !== data?.settings.python;
  const [expanded, setExpanded] = (0, import_react.useState)(false);
  const sample = page === "example";
  const live = (0, import_react.useRef)(true), busyRef = (0, import_react.useRef)(false), loaded = (0, import_react.useRef)(false), closeButton = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    live.current = true;
    const previousFocus = document.activeElement;
    closeButton.current?.focus();
    async function poll() {
      if (busyRef.current) return;
      try {
        const value = await api("status");
        if (!live.current || busyRef.current) return;
        setData(value);
        if (!loaded.current) {
          loaded.current = true;
          setSettings(value.settings);
        }
      } catch (err) {
        if (live.current) setError(err.message);
      }
    }
    void poll();
    const timer = setInterval(poll, 5e3);
    return () => {
      live.current = false;
      clearInterval(timer);
      previousFocus?.focus?.();
    };
  }, [api]);
  async function act(action) {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      let result;
      if (action === "save" && needsPython) {
        const proposal = await api("preparePython", settings);
        if (live.current) setPending(proposal);
        return;
      }
      if (action === "confirmPython") {
        setPending(null);
        result = await api("confirmPython", void 0, pending.ticket);
      } else if (action === "check" || action === "start" || action === "save" && settings.startMode === "startup" && !active) {
        setChecking(true);
        const report2 = await api("check", { ...settings, startMode: "manual" });
        if (!live.current) return;
        setChecks(report2);
        setChecking(false);
        if (action === "check" || !report2.ready) return;
      }
      if (action === "save" || action === "start")
        result = await api("save", settings);
      if (action !== "save" && action !== "confirmPython")
        result = await api(action);
      if (live.current) {
        setData(result);
        if (result.state === "running") {
          setPage("home");
          setChecks(null);
          setExpanded(false);
        }
        setSettings(result.settings);
        if (action === "save" || action === "confirmPython")
          setNotice(t("saved"));
      }
    } catch (err) {
      if (live.current) setError(err.message);
    } finally {
      busyRef.current = false;
      if (live.current) {
        setBusy(false);
        setChecking(false);
      }
    }
  }
  const active = data && data.state !== "stopped", url = dashboardUrl(data?.url);
  const local = api.isLocal();
  const label = data?.state === "running" ? "running" : data?.state === "unreachable" ? "unreachable" : data?.watching ? "watching" : "stopped";
  const field = (key, text, control) => h(
    "label",
    { style: { display: "grid", gap: 5 } },
    h("span", null, t(text)),
    control || h("input", {
      "aria-label": t(text),
      value: settings[key],
      disabled: busy || active,
      style: inputStyle,
      onChange: (event) => {
        setChecks(null);
        setSettings((old) => ({ ...old, [key]: event.target.value }));
      }
    })
  );
  const welcome = !active && !sample && page === "home" && !settings.logdir && !data?.watching;
  const inline = Boolean(url && local && data?.state === "running");
  const compact = inline && !expanded;
  const frame = {
    width: "100%",
    boxSizing: "border-box",
    height: "min(calc(92vh - 116px), 820px)",
    minHeight: 320,
    border: "1px solid #7f8b9b55",
    borderRadius: 12,
    display: "block",
    background: "#f4f7f5"
  };
  const controlBar = {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 9
  };
  const accent = {
    ...buttonStyle,
    background: "#007967",
    color: "white",
    fontWeight: 600
  };
  const report = checks && h(
    "div",
    {
      role: checks.ready ? "status" : "alert",
      style: {
        margin: "12px 0",
        padding: "11px 14px",
        borderRadius: 10,
        background: checks.ready ? "#2e996513" : "#d779131a",
        lineHeight: 1.75
      }
    },
    checks.error ? t(checks.error) : h(
      import_react.default.Fragment,
      null,
      h(
        "div",
        null,
        "Python ",
        checks.python,
        " \xB7 ",
        checks.supported ? "\u2713" : t("lowVersion")
      ),
      h(
        "div",
        null,
        checks.tensorboard ? "TensorBoard " + checks.tensorboard + " \xB7 \u2713" : t("tbMissing")
      ),
      h(
        "div",
        null,
        checks.events ? checks.events + " " : "",
        t(checks.directory),
        checks.limited ? " " + t("limited") : ""
      )
    )
  );
  const stopButton = h(
    "button",
    {
      style: buttonStyle,
      title: t("training"),
      disabled: busy || !data || !active && !data?.watching,
      onClick: () => act("stop")
    },
    t("stop")
  );
  const openButton = url && local && h(
    "a",
    {
      style: buttonStyle,
      href: url,
      target: "_blank",
      rel: "noopener noreferrer"
    },
    t("open")
  );
  const demoButton = h(
    "button",
    { style: buttonStyle, disabled: busy, onClick: () => setPage("example") },
    t("example")
  );
  return h(
    "div",
    {
      style: {
        position: "fixed",
        inset: 0,
        zIndex: 1e3,
        background: "#0007",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        placeItems: "center",
        padding: 16
      },
      onClick: (event) => {
        if (event.target === event.currentTarget) close();
      }
    },
    h(
      "section",
      {
        role: "dialog",
        "aria-modal": true,
        "aria-label": t("title"),
        onKeyDown: (event) => {
          if (event.key === "Escape") {
            event.stopPropagation();
            close();
          }
          if (event.key === "Tab") {
            const controls = [
              ...event.currentTarget.querySelectorAll(
                "button:not(:disabled),input:not(:disabled),select:not(:disabled),a[href],iframe"
              )
            ];
            const first = controls[0], last = controls.at(-1);
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }
        },
        style: {
          width: welcome ? "min(530px,100%)" : "min(1240px, 100%)",
          maxHeight: "92vh",
          minWidth: 0,
          overflow: "auto",
          boxSizing: "border-box",
          borderRadius: 16,
          padding: "clamp(12px,2vw,20px)",
          background: "var(--bg-primary, Canvas)",
          color: "var(--text-primary, CanvasText)",
          boxShadow: "0 18px 70px #0006",
          fontSize: 14
        }
      },
      pending && h(PythonConfirmation, {
        pending,
        t,
        accent,
        confirm: () => act("confirmPython"),
        cancel: () => {
          setPending(null);
          void api("cancelPython", void 0, pending.ticket).catch(() => {
          });
        }
      }),
      h(
        "header",
        {
          style: {
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12
          }
        },
        h(
          "div",
          { style: controlBar },
          h("img", { src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%0A%20%20%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22%23103e39%22%20rx%3D%2223%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2244%22%20cy%3D%2243%22%20r%3D%2226.5%22%20fill%3D%22none%22%20stroke%3D%22%23eafff4%22%20stroke-width%3D%227%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M64%2063l14%2014%22%20fill%3D%22none%22%20stroke%3D%22%23eafff4%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%229%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M11%2053h16l9-17%2012%2017%2011-21%22%20stroke%3D%22%23103e39%22%20stroke-width%3D%2213%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M11%2053h16l9-17%2012%2017%2011-21%22%20stroke%3D%22%2363e9b1%22%20stroke-width%3D%226.5%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2259%22%20cy%3D%2232%22%20r%3D%226.4%22%20fill%3D%22%23ffbd72%22%20stroke%3D%22%23103e39%22%20stroke-width%3D%222%22%2F%3E%0A%3C%2Fsvg%3E%0A", width: 28, height: 28, alt: "" }),
          h("h2", { style: { margin: 0, fontSize: 18 } }, t("title")),
          sample ? h(
            "button",
            { style: accent, onClick: () => setPage("logs") },
            t(active ? "back" : "myLogs")
          ) : !welcome && demoButton,
          inline && !sample && h(
            "button",
            {
              style: buttonStyle,
              "aria-expanded": expanded,
              onClick: () => setExpanded((v) => !v)
            },
            t("connection")
          ),
          compact && !sample && openButton,
          compact && !sample && stopButton,
          compact && !sample && h(
            "span",
            {
              role: "status",
              style: { color: "var(--text-secondary,inherit)", fontSize: 13 }
            },
            busy ? t("loading") : t(label)
          )
        ),
        h(
          "button",
          {
            ref: closeButton,
            style: { ...buttonStyle, flexShrink: 0 },
            onClick: close
          },
          t("close")
        )
      ),
      sample ? h("iframe", {
        key: "demo",
        title: t("example"),
        sandbox: "allow-scripts allow-downloads allow-forms",
        srcDoc: t("title") === "Training Lens" ? demoDocument.replace('lang="zh-CN"', 'lang="en"') : demoDocument,
        style: { ...frame, marginTop: 12 }
      }) : welcome ? h(
        "div",
        { style: { padding: "22px 4px 8px" } },
        h(
          "h2",
          { style: { margin: "0 0 8px", fontSize: 22 } },
          t("welcome")
        ),
        h(
          "p",
          { style: { opacity: 0.78, lineHeight: 1.6, marginBottom: 22 } },
          t("sampleNote")
        ),
        h(
          "div",
          { style: controlBar },
          demoButton,
          h(
            "button",
            { style: accent, onClick: () => setPage("logs") },
            t("myLogs")
          )
        ),
        error && h("p", { role: "alert" }, error)
      ) : h(
        import_react.default.Fragment,
        null,
        !compact && h(
          import_react.default.Fragment,
          null,
          !active && h("p", null, t("intro")),
          h(
            "details",
            { open: !active || expanded, style: { margin: "12px 0" } },
            h(
              "summary",
              { style: { cursor: "pointer", marginBottom: 12 } },
              t("connection")
            ),
            h(
              "div",
              {
                style: {
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))",
                  gap: 12
                }
              },
              field("logdir", "logdir"),
              field("python", "python"),
              field(
                "startMode",
                "mode",
                h(
                  "select",
                  {
                    style: inputStyle,
                    value: settings.startMode,
                    disabled: busy,
                    "aria-label": t("mode"),
                    onChange: (event) => setSettings((old) => ({
                      ...old,
                      startMode: event.target.value
                    }))
                  },
                  ...["manual", "startup", "activity"].map(
                    (mode) => h("option", { key: mode, value: mode }, t(mode))
                  )
                )
              )
            )
          ),
          !active && needsPython && h("p", { role: "status" }, t("pythonHint")),
          report,
          !active && settings.startMode === "activity" && h("p", null, t("activityHint")),
          h(
            "div",
            {
              style: {
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 10,
                marginTop: 16
              }
            },
            !active && h(
              "button",
              {
                style: buttonStyle,
                disabled: busy || !data || needsPython,
                onClick: () => act("check")
              },
              t("check")
            ),
            h(
              "button",
              {
                style: buttonStyle,
                disabled: busy || !data || !settings.python.trim(),
                onClick: () => act("save")
              },
              t("save")
            ),
            !active && h(
              "button",
              {
                style: accent,
                disabled: busy || !data || active || needsPython,
                onClick: () => act("start")
              },
              t("start")
            ),
            stopButton,
            openButton,
            h(
              "span",
              { role: "status" },
              checking ? t("checking") : busy ? t("loading") : t(label)
            )
          )
        ),
        (error || data?.error) && h(
          "p",
          {
            role: "alert",
            style: { color: "#cf493b", overflowWrap: "anywhere" }
          },
          error || data.error
        ),
        !compact && notice && h("p", { role: "status" }, notice),
        !compact && data?.autoPaused && settings.startMode !== "manual" && h("p", null, t("pause")),
        !compact && data && !data.persistent && h("p", null, t("persist")),
        !compact && h("p", { style: { opacity: 0.75 } }, t("training")),
        url && !local && h("p", null, t("remote"), " ", h("code", null, url)),
        url && local && data?.state === "running" && h("iframe", {
          key: url,
          src: `${url}/?embedded=1&lang=${t("title") === "Training Lens" ? "en" : "zh"}`,
          title: t("preview"),
          style: { ...frame, marginTop: 12 }
        })
      )
    )
  );
}
var inject = ["slots", "locale", "remote"];
async function apply(ctx) {
  ctx.effect(() => ctx.locale.register("trainingLens", dictionaries));
  const unmount = await ctx.remote.$mount(TYPERT_REMOTE);
  ctx.effect(() => unmount);
  ctx.inject(["remote.trainingLens"], (scope) => {
    let opened = false;
    const listeners = /* @__PURE__ */ new Set();
    const open = () => {
      opened = true;
      for (const listener of listeners) listener(opened);
    };
    const close = () => {
      opened = false;
      for (const listener of listeners) listener(opened);
    };
    const api = async (action, settings, ticket) => {
      const response = await scope.remote.trainingLens.control(
        JSON.stringify({ action, settings, ticket })
      );
      if (!response.ok) throw response.error;
      const result = JSON.parse(response.value);
      if (!result.ok) throw new Error(result.message);
      return result.value;
    };
    api.isLocal = () => scope.remote.$host?.isLoopback === true;
    const Button = ({ t, subject }) => {
      if (subject && subject.pkg?.name !== "dsh-training-lens") return null;
      return h(
        "button",
        {
          type: "button",
          style: buttonStyle,
          onClick: open,
          "aria-label": t("title")
        },
        h("img", {
          src: "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2096%2096%22%20width%3D%2296%22%20height%3D%2296%22%3E%0A%20%20%3Crect%20width%3D%2296%22%20height%3D%2296%22%20fill%3D%22%23103e39%22%20rx%3D%2223%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2244%22%20cy%3D%2243%22%20r%3D%2226.5%22%20fill%3D%22none%22%20stroke%3D%22%23eafff4%22%20stroke-width%3D%227%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M64%2063l14%2014%22%20fill%3D%22none%22%20stroke%3D%22%23eafff4%22%20stroke-linecap%3D%22round%22%20stroke-width%3D%229%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M11%2053h16l9-17%2012%2017%2011-21%22%20stroke%3D%22%23103e39%22%20stroke-width%3D%2213%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Cpath%20d%3D%22M11%2053h16l9-17%2012%2017%2011-21%22%20stroke%3D%22%2363e9b1%22%20stroke-width%3D%226.5%22%20fill%3D%22none%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%2F%3E%0A%20%20%3Ccircle%20cx%3D%2259%22%20cy%3D%2232%22%20r%3D%226.4%22%20fill%3D%22%23ffbd72%22%20stroke%3D%22%23103e39%22%20stroke-width%3D%222%22%2F%3E%0A%3C%2Fsvg%3E%0A",
          width: 18,
          height: 18,
          alt: "",
          style: { verticalAlign: "middle", marginRight: 6 }
        }),
        t("title")
      );
    };
    const Overlay = ({ t }) => {
      const [visible, setVisible] = (0, import_react.useState)(opened);
      (0, import_react.useEffect)(() => {
        listeners.add(setVisible);
        return () => listeners.delete(setVisible);
      }, []);
      return visible ? h(LensPanel, { t, api, close }) : null;
    };
    for (const slot of ["sidebar.footer.action", "plugins.detail.actions"]) {
      scope.slots.inject(
        slot,
        () => scope.slots.register(
          {
            name: slot,
            id: "training-lens",
            locale: "trainingLens",
            order: 60
          },
          Button
        )
      );
    }
    scope.slots.inject(
      "shell.overlay",
      () => scope.slots.register(
        { name: "shell.overlay", id: "training-lens", locale: "trainingLens" },
        Overlay
      )
    );
  });
}
return module.exports; }});
