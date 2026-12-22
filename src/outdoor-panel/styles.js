// ── Styles ──
import { OP_ACCENT } from "./core.js";

export const OP_CSS = `
:host { display:block; min-height:100%; background:transparent; color:var(--primary-text-color); --op-accent:${OP_ACCENT};
  --op-card:var(--card-background-color, #fff); --op-muted:var(--secondary-text-color, #5b6470); --op-line:color-mix(in srgb, var(--primary-text-color) 12%, transparent);
  --op-tile:color-mix(in srgb, var(--primary-text-color) 5%, var(--op-card)); --op-shadow:0 1px 3px rgba(31,35,40,.10), 0 12px 30px rgba(60,100,80,.16);
  --op-good:#1f7a44; --op-warn:#a05a00; --op-bad:#c62f2f; --op-info:#1f62c4; --op-idle:var(--op-muted); --op-cold:#0b7285;
  font-family:var(--ha-font-family-body, Roboto, system-ui, sans-serif); }
:host(.dark) { --op-accent:#7ccf97; --op-good:#5fd39a; --op-warn:#f0ad4e; --op-bad:#ff8a8a; --op-info:#7db2ff; --op-cold:#5cc8dc;
  --op-card:color-mix(in srgb, #fff 10%, var(--primary-background-color, #111)); --op-shadow:inset 0 0 0 1px rgba(255,255,255,.08), 0 10px 26px rgba(0,0,0,.45); }
* { box-sizing:border-box; }
.t-good { color:var(--op-good); } .t-warn { color:var(--op-warn); } .t-bad { color:var(--op-bad); } .t-info { color:var(--op-info); } .t-idle { color:var(--op-idle); } .t-cold { color:var(--op-cold); }
/* Top bar: the illustrated header across the page, a ground strip at its foot */
.banner { --op-sky:#cfe7f7; --op-hill:#c6e0b4; --op-hill2:#a9d18e; --op-ground:#5fa53f; position:relative; height:90px; overflow:hidden; background:linear-gradient(var(--op-sky), #eff8fd); container:op-bar / inline-size; }
.banner.night { --op-sky:#14213d; --op-hill:#223a35; --op-hill2:#2b4a3b; --op-ground:#35573f; background:linear-gradient(var(--op-sky), #24385c); }
.hills { position:absolute; inset:0; width:100%; height:100%; }
.op-scene { position:absolute; right:64px; bottom:0; height:90px; width:760px; }
.htext { position:absolute; left:12px; top:0; bottom:8px; right:64px; display:flex; align-items:center; gap:12px; min-width:0; }
.htext ha-menu-button { flex:none; color:#1d2330; } .night .htext ha-menu-button { color:#fff; }
.hicon { flex:none; width:44px; height:44px; border-radius:50%; display:grid; place-items:center; color:var(--c); background:rgba(255,255,255,.94); box-shadow:0 2px 8px rgba(20,50,30,.2); }
.night .hicon { background:rgba(20,30,50,.86); }
.trow { display:flex; align-items:center; gap:9px; }
.tt { min-width:0; } .tt .n { font-size:20px; font-weight:700; color:#1d2330; white-space:nowrap; } .tt .sub { font-size:13px; color:#37424f; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; margin-top:2px; }
.night .tt .n { color:#fff; } .night .tt .sub { color:rgba(255,255,255,.82); }
.pill { display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:600; border-radius:999px; padding:4px 10px; background:rgba(255,255,255,.94); color:var(--c); white-space:nowrap; }
.pill::before { content:""; width:7px; height:7px; border-radius:50%; background:currentColor; }
.night .pill { background:rgba(20,30,50,.86); }
.hbtns { position:absolute; right:12px; top:0; bottom:8px; display:flex; align-items:center; }
.hbtn { all:unset; box-sizing:border-box; cursor:pointer; width:40px; height:40px; border-radius:50%; display:grid; place-items:center; color:#1d2330; background:rgba(255,255,255,.88); border:1px solid rgba(29,35,48,.18); }
.night .hbtn { color:#fff; background:rgba(20,30,50,.8); border-color:rgba(255,255,255,.25); }
.spin .i { animation:op-spin 1s linear infinite; } @keyframes op-spin { to { transform:rotate(360deg); } }
@container op-bar (max-width: 1050px) { .op-scene { opacity:0; } }
.tabs { display:flex; gap:4px; padding:0 12px; overflow-x:auto; scrollbar-width:none; background:var(--op-card); border-bottom:1px solid var(--op-line); position:sticky; top:0; z-index:2; }
.tabs::-webkit-scrollbar { display:none; }
.tab { all:unset; flex:none; cursor:pointer; padding:12px 10px 10px; font-size:14px; font-weight:500; color:var(--op-muted); border-bottom:2px solid transparent; white-space:nowrap; }
.tab.active { color:var(--primary-text-color); font-weight:700; border-bottom-color:var(--op-accent); }
.tab .cnt { font-size:11.5px; font-weight:700; color:var(--op-warn); margin-inline-start:5px; }
button:focus-visible, input:focus-visible { outline:2px solid var(--op-accent); outline-offset:2px; }
main { max-width:1200px; margin:0 auto; padding:18px 16px 32px; container:op-main / inline-size; }
main > .b, .col > .b, .grid > .b { min-width:0; }
.stack, .col { display:flex; flex-direction:column; gap:16px; min-width:0; }
.b:empty { display:none; }
.grid { display:grid; gap:16px; align-items:start; } .g2 { grid-template-columns:repeat(2, minmax(0,1fr)); } .g3 { grid-template-columns:repeat(3, minmax(0,1fr)); }
@container op-main (max-width: 940px) { .g3 { grid-template-columns:repeat(2, minmax(0,1fr)); } }
@container op-main (max-width: 700px) { .g2, .g3 { grid-template-columns:minmax(0,1fr); } }
.card { background:var(--op-card); border-radius:16px; padding:16px; box-shadow:var(--op-shadow); min-width:0; }
.h { display:flex; justify-content:space-between; align-items:baseline; gap:10px; margin:0 0 10px; font-size:15px; } .h span { font-size:12px; font-weight:500; color:var(--op-muted); text-align:end; }
/* The plan and its labels, one per zone */
.planbox { border-radius:16px; overflow-x:auto; box-shadow:var(--op-shadow); scrollbar-width:thin; }
.planin { position:relative; min-width:900px; aspect-ratio:1152 / 430; } .plan { position:absolute; inset:0; width:100%; height:100%; display:block; }
.tag { position:absolute; transform:translate(-50%, 0); display:flex; align-items:center; gap:7px; padding:5px 12px 5px 6px; border-radius:999px; border:0; cursor:pointer; text-align:start; font-family:inherit; font-size:12.5px; font-weight:600; line-height:1.25; color:#1d2330; background:rgba(255,255,255,.95); box-shadow:0 2px 8px rgba(20,40,30,.24); white-space:nowrap; }
.tag small { display:block; font-size:11.5px; font-weight:500; color:var(--c); } .tag .ico { width:28px; height:28px; }
.tag.look { outline:2.5px solid var(--c); }
:host(.dark) .tag { background:rgba(22,30,46,.94); color:#e8eaef; }
.ico { flex:none; border-radius:50%; display:inline-flex; align-items:center; justify-content:center; background:color-mix(in srgb, currentColor 15%, transparent); }
.i { flex:none; display:block; }
/* Lines, tiles, figures */
.rows { display:flex; flex-direction:column; } .row { display:flex; align-items:center; gap:10px; padding:9px 0; min-width:0; } .row + .row { border-top:1px solid var(--op-line); }
.g { flex:1; min-width:0; } .row .n, .task .n { font-size:13.5px; font-weight:600; overflow-wrap:anywhere; } .row .s, .task .s { font-size:12.5px; margin-top:1px; } .row > b { font-size:13.5px; white-space:nowrap; }
.tasks { display:flex; flex-direction:column; gap:8px; } .task { display:flex; align-items:center; flex-wrap:wrap; gap:10px; padding:10px; border-radius:10px; background:var(--op-tile); } .task .g { flex:1 1 170px; } .task .acts { margin:0; }
.acts { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }
.figs { display:grid; grid-template-columns:repeat(auto-fit, minmax(110px, 1fr)); gap:8px; } .fig { background:var(--op-tile); border-radius:10px; padding:10px 12px; min-width:0; } .fig span { font-size:12px; color:var(--op-muted); } .fig b { display:block; font-size:18px; margin-top:2px; overflow-wrap:anywhere; }
.figs + .rows, .acts + .rows, .figs + .acts { margin-top:10px; }
.range b { font-size:16px; } .scale { position:relative; height:8px; border-radius:4px; background:color-mix(in srgb, var(--primary-text-color) 13%, transparent); margin:10px 0 7px; } .scale i { position:absolute; height:8px; border-radius:4px; background:color-mix(in srgb, var(--op-good) 50%, transparent); } .scale u { position:absolute; top:-3px; width:14px; height:14px; margin-left:-7px; border-radius:50%; background:var(--op-card); border:3px solid currentColor; }
.track { display:block; min-width:70px; height:8px; border-radius:4px; overflow:hidden; background:color-mix(in srgb, var(--primary-text-color) 13%, transparent); } .track i { display:block; height:8px; border-radius:4px; background:currentColor; } .row .track { width:110px; }
/* Buttons: outlined, never filled */
.btn { font:inherit; font-size:13px; font-weight:500; min-height:36px; padding:0 13px; border-radius:18px; cursor:pointer; display:inline-flex; align-items:center; gap:6px; white-space:nowrap; background:transparent; color:var(--primary-text-color); border:1px solid color-mix(in srgb, var(--primary-text-color) 18%, transparent); }
.btn:not([disabled]):hover { background:color-mix(in srgb, var(--op-accent) 8%, transparent); border-color:color-mix(in srgb, var(--op-accent) 45%, transparent); }
.btn.on { border-color:var(--op-accent); color:var(--op-accent); font-weight:600; } .btn.arm { border-color:var(--op-bad); color:var(--op-bad); font-weight:600; } .btn.round { width:40px; height:40px; padding:0; justify-content:center; border-radius:50%; } .btn[disabled] { opacity:.5; cursor:default; }
.step { display:inline-flex; align-items:center; gap:6px; } .step b { min-width:62px; text-align:center; font-size:13.5px; }
.sw { all:unset; box-sizing:border-box; flex:none; cursor:pointer; width:44px; height:40px; display:grid; place-items:center; } .sw i { position:relative; width:40px; height:22px; border-radius:11px; background:color-mix(in srgb, var(--primary-text-color) 32%, transparent); } .sw i::after { content:""; position:absolute; top:2px; left:2px; width:18px; height:18px; border-radius:50%; background:#fff; transition:left .15s; } .sw.on i { background:var(--op-info); } .sw.on i::after { left:20px; } .sw:focus-visible { outline:2px solid var(--op-accent); }
/* A zone's card: its picture, then what it says */
.zone { padding:0; overflow:hidden; } .zone .pic { position:relative; height:150px; } .zone-pic { width:100%; height:100%; display:block; } .zone .pic .pill { position:absolute; left:14px; top:14px; } :host(.dark) .zone .pic .pill { background:rgba(20,30,50,.86); } .zone .in { padding:14px 16px 16px; } .zone .top { display:flex; align-items:center; flex-wrap:wrap; gap:8px 10px; margin-bottom:12px; } .zone .top b { font-size:16px; } .zone .top .acts { margin:0; }
.curve { display:block; width:100%; height:auto; } .curve text { font-size:11.5px; fill:var(--op-muted); } .gl { stroke:var(--op-line); }
@container op-main (max-width: 700px) { .curve text { font-size:18px; } }
.legend { display:inline-flex; flex-wrap:wrap; gap:4px 12px; justify-content:flex-end; } .legend i { display:inline-block; width:9px; height:9px; border-radius:50%; margin-inline-end:5px; }
/* The day outside */
.day { display:grid; grid-template-columns:minmax(90px, 150px) minmax(0,1fr); gap:8px 12px; align-items:center; font-size:13px; } .day .n { display:flex; align-items:center; gap:7px; font-weight:600; min-width:0; } .day .n span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.lane { position:relative; height:16px; border-radius:8px; background:var(--op-tile); overflow:hidden; } .lane i { position:absolute; top:0; bottom:0; min-width:4px; border-radius:8px; background:currentColor; } .lane i.next { opacity:.3; } .lane u { position:absolute; top:0; bottom:0; width:2px; background:var(--primary-text-color); }
.hours { display:flex; justify-content:space-between; font-size:11.5px; color:var(--op-muted); }
.bars { display:flex; gap:8px; align-items:flex-end; } .bars div { flex:1; text-align:center; font-size:12px; color:var(--op-muted); min-width:0; } .bars b { display:block; color:var(--primary-text-color); } .bars i { display:block; border-radius:5px 5px 2px 2px; background:color-mix(in srgb, #c7822b 55%, transparent); margin:3px 0 5px; } .bars div:last-child i { background:#c7822b; }
.cal { display:grid; grid-template-columns:minmax(76px, auto) repeat(12, minmax(0,1fr)); gap:5px 3px; align-items:center; font-size:12px; } .cal .m { text-align:center; color:var(--op-muted); } .cal .m.now { color:var(--primary-text-color); font-weight:700; } .cal i { height:13px; border-radius:4px; background:color-mix(in srgb, var(--primary-text-color) 8%, transparent); } .cal i.now { outline:2px solid var(--primary-text-color); } .c-s { background:#7aa7e6 !important; } .c-g { background:#86bf6a !important; } .c-h { background:#e0a03c !important; }
.phases { display:grid; grid-template-columns:15fr 35fr 25fr 25fr; gap:4px; margin-top:12px; font-size:11.5px; color:var(--op-muted); } .phases i { display:block; height:9px; border-radius:4px; margin-bottom:4px; background:color-mix(in srgb, var(--primary-text-color) 12%, transparent); } .phases .on i { background:var(--op-warn); } .phases .now { color:var(--primary-text-color); font-weight:700; }
.plants { display:grid; grid-template-columns:repeat(auto-fill, minmax(190px, 1fr)); gap:8px; } .plantt { display:flex; gap:10px; padding:10px; border-radius:10px; background:var(--op-tile); min-width:0; } .plantt svg.pa { width:58px; height:68px; flex:none; }
.nights { display:grid; grid-template-columns:repeat(5, minmax(0,1fr)); gap:6px; }
.chips { display:flex; flex-wrap:wrap; gap:8px; }
.addf { display:flex; gap:8px; align-items:center; margin-top:12px; } .addf input { width:92px; min-height:36px; padding:0 10px; font:inherit; font-size:14px; color:inherit; background:transparent; border:1px solid var(--op-line); border-radius:10px; }
.chk { all:unset; box-sizing:border-box; cursor:pointer; flex:none; width:40px; height:40px; margin:-8px; display:grid; place-items:center; } .chk::before { content:""; width:20px; height:20px; border-radius:5px; border:1.5px solid var(--op-muted); box-sizing:border-box; } .chk:focus-visible { outline:2px solid var(--op-accent); }
.empty { font-size:13.5px; color:var(--op-muted); margin:4px 0; }
.toast { position:sticky; bottom:16px; z-index:5; margin:16px auto 0; width:fit-content; max-width:100%; padding:10px 16px; border-radius:10px; font-size:13.5px; color:var(--op-bad); background:var(--op-card); box-shadow:var(--op-shadow); }
.op-spin-fan { transform-box:fill-box; transform-origin:center; animation:op-spin 1.2s linear infinite; }
.planin .spin, .zone-pic .spin, .op-scene .spin { transform-box:fill-box; transform-origin:center; animation:op-spin .8s linear infinite; }
@media (prefers-reduced-motion: reduce) { * { animation:none !important; transition:none !important; } }
`;
