const clientErrorStats = new Map();
let clientErrorTotal = 0;
function noteClientError(op, error) {
    try {
        clientErrorTotal += 1;
        const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
        const prev = clientErrorStats.get(op);
        clientErrorStats.set(op, { count: (prev?.count ?? 0) + 1, lastMessage: message, lastAt: Date.now() });
    } catch { void error; }
}
function clientErrorReport() {
    return { total: clientErrorTotal, ops: [...clientErrorStats.entries()].map(([op, v]) => ({ op, ...v })) };
}
window.__ModuleLoader__.load({
    id: '@hanpu5838/dsh-memory',
    factory: (require) => {
        var module = { exports: {} };
        var exports = module.exports;
        Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
        const React = require('react');
        const h = React.createElement;
        const createPortal = (() => {
            try {
                const dom = require('react-dom');
                return dom && typeof dom.createPortal === 'function' ? dom.createPortal : null;
            }
            catch {
                return null;
            }
        })();
        const API = '/memory/api';
        const CSS = [
            '.memp{display:flex;flex-direction:column;gap:14px;padding:2px 0;font-size:13px;color:var(--dsw-alias-label-primary)}',
            '.memp .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
            '.memp .toolbar input[type=text]{flex:1;min-width:170px;max-width:320px}',
            '.memp .linkbtn{background:none;border:none;padding:2px 4px;color:var(--dsw-alias-label-secondary);font-size:12px}',
            '.memp .linkbtn:hover{color:var(--dsw-alias-brand-primary);border:none}',
            '.memp .stats{display:flex;gap:10px;flex-wrap:wrap}',
            '.memp .stat{min-width:104px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:8px 14px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .stat b{display:block;font-size:17px;font-weight:600;line-height:1.35}',
            '.memp .stat span{font-size:11px;color:var(--dsw-alias-label-secondary)}',
            '.memp .muted{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .mono{font-family:var(--ds-font-family-code, ui-monospace, monospace);font-size:11px;color:var(--dsw-alias-label-secondary)}',
            '.memp .server{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px 12px;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:8px}',
            '.memp .server-head{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
            '.memp .server-spacer{flex:1}',
            '.memp .dot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--dsw-alias-border-l1)}',
            '.memp .dot.on{background:var(--dsw-alias-brand-primary)}',
            '.memp .dot.off{background:var(--dsw-alias-label-danger, #e05555)}',
            '.memp .pill{font-size:11px;line-height:1.7;padding:0 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);flex:none}',
            '.memp .hint{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.6}',
            '.memp .selfcheck{border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px;display:flex;flex-direction:column;gap:6px}',
            '.memp .selfcheck-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
            '.memp .selfcheck-row{font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}',
            '.memp .selfcheck-row b{font-weight:600;color:var(--dsw-alias-label-primary)}',
            '.memp .provider-pick{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}',
            '.memp .hint code,.memp .mono code{background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:5px;padding:0 4px}',
            '.memp input[type=text],.memp input[type=search],.memp select,.memp input[type=number]{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:6px 10px;font-size:13px;outline:none}',
            '.memp input[type=text]:focus,.memp input[type=search]:focus,.memp select:focus,.memp textarea:focus{border-color:var(--dsw-alias-brand-primary)}',
            '.memp textarea{width:100%;box-sizing:border-box;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:6px 10px;font-size:13px;outline:none;resize:vertical;font-family:inherit}',
            '.memp button{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:5px 12px;font-size:13px;cursor:pointer;transition:border-color .12s ease,color .12s ease}',
            '.memp button:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
            '.memp button:focus{outline:none}',
            '.memp button:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
            '.memp input:focus-visible,.memp select:focus-visible,.memp textarea:focus-visible,.memp summary:focus-visible,.memp a:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}',
            '.memp button:disabled{opacity:.5;cursor:default;border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary)}',
            '.memp .toggle{display:inline-flex;align-items:center;gap:8px;padding:4px 12px 4px 5px}',
            '.memp .toggle-track{width:34px;height:18px;border-radius:999px;background:var(--dsw-alias-border-l3);position:relative;transition:background .15s ease;flex:none;display:inline-block}',
            '.memp .toggle.on .toggle-track{background:var(--dsw-alias-brand-primary)}',
            '.memp .toggle-knob{position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-switch-thumb);box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s ease,background .15s ease}',
            '.memp .toggle.on .toggle-knob{transform:translateX(16px);background:var(--dsw-alias-label-primary-foreground)}',
            '.memp .list{display:flex;flex-direction:column;gap:8px}',
            '.memp .rec{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:9px 12px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .rec:hover{border-color:var(--dsw-alias-brand-primary)}',
            '.memp .rec-head{display:flex;flex-wrap:wrap;gap:7px;row-gap:5px;align-items:center;font-size:11.5px;color:var(--dsw-alias-label-secondary);cursor:pointer;user-select:none}',
            '.memp .rec-head:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px;border-radius:6px}',
            '.memp .chev{font-size:9px;opacity:.6;width:9px;flex:none;transition:transform .12s ease}',
            '.memp .chev.open{transform:rotate(90deg)}',
            '.memp .badge{border:1px solid var(--dsw-alias-border-l1);border-radius:5px;padding:0 6px;line-height:1.7;color:var(--dsw-alias-label-secondary);flex:none}',
            '.memp .badge.scope{color:var(--dsw-alias-brand-primary);max-width:min(100%,260px);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto;min-width:0}',
            '.memp .badge.corrected{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}',
            '.memp .badge.expired{color:#C0563B;border-color:color-mix(in srgb,#C0563B 55%,transparent)}',
            '.memp .tags{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}',
            '.memp .tag{font-size:11px;line-height:1.7;padding:0 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2)}',
            '.memp .meta{display:flex;align-items:center;gap:8px;margin-top:8px;font-size:12px;color:var(--dsw-alias-label-secondary)}',
            '.memp .meta-id{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.5px;padding:1px 6px;border-radius:5px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);cursor:pointer;user-select:all}',
            '.memp .meta-id:hover{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary)}',
            '.memp .meta-done{color:var(--dsw-alias-brand-primary);font-size:11.5px}',
            '.memp .footer{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px;margin-top:18px;padding-top:12px;border-top:1px solid var(--dsw-alias-border-l1);font-size:12px;color:var(--dsw-alias-label-secondary);text-align:center}',
            '.memp .footer a{color:var(--dsw-alias-brand-primary);text-decoration:none}',
            '.memp .footer a:hover{text-decoration:underline}',
            '.memp .pending{flex:none}',
            '.memp .time{margin-left:auto;flex:none;white-space:nowrap}',
            '.memp .preview{margin-top:7px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;color:var(--dsw-alias-label-secondary);line-height:1.5;word-break:break-word}',
            '.memp .content{margin-top:7px;white-space:pre-wrap;word-break:break-word;line-height:1.55}',
            '.memp .rec-body{margin-top:6px}',
            '.memp .acts{display:flex;gap:6px;margin-top:8px}',
            '.memp .acts button{padding:3px 10px;font-size:12px}',
            '.memp .editrow{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}',
            '.memp .editrow input[type=text]{padding:4px 8px}',
            '.memp .editrow input[type=number]{width:64px;padding:4px 8px}',
            '.memp .err{color:var(--dsw-alias-label-danger, #e05555);font-size:12px}',
            '.memp .empty{color:var(--dsw-alias-label-secondary);font-size:12.5px;padding:16px 2px;text-align:center}',
            '.memp .toolbar .semantic{flex:none;padding:4px 10px 4px 5px}',
            '.memp .toolbar .semantic-label{font-size:12px;line-height:1.6}',
            '.memp .toolbar .semantic-state{font-size:11px;color:var(--dsw-alias-label-secondary)}',
            '.memp .toolbar .semantic.on .semantic-state{color:var(--dsw-alias-brand-primary)}',
            '.memp .search-note{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}',
            '.memp .search-note b{font-weight:600;color:var(--dsw-alias-label-primary)}',
            '.memp .search-note .muted{font-size:11.5px}',
            '.memp .badge.score{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent)}',
            '.memp .maint{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:8px}',
            '.memp .maint-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12.5px}',
            '.memp .maint-row .grow{flex:1;min-width:160px}',
            '.memp .path{max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .danger{color:var(--dsw-alias-label-danger, #e05555);border-color:var(--dsw-alias-label-danger, #e05555)}',
            '.memp .adv{border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px}',
            '.memp .adv summary{cursor:pointer;font-size:12px;color:var(--dsw-alias-label-secondary);outline:none;list-style:none}',
            '.memp .adv summary::-webkit-details-marker{display:none}',
            '.memp .adv summary:hover{color:var(--dsw-alias-brand-primary)}',
            '.memp .advsum{display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
            '.memp .advcaret{font-size:9px;opacity:.7;flex:none}',
            '.memp .advsum .spacer{flex:1}',
            '.memp .spacer{flex:1}',
            '.memp .advbody{display:flex;flex-direction:column;gap:8px;padding-top:8px}',
            '.memp .vec{display:flex;flex-direction:column;gap:8px}',
            '.memp .chipline{display:flex;gap:8px;align-items:center;min-width:0}',
            '.memp .chiptitle{flex:none;font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .chips{display:flex;gap:6px;align-items:center;flex:1;min-width:0;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-ms-overflow-style:none}',
            '.memp .chips .chip{flex:none}',
            '.memp .chips::-webkit-scrollbar{display:none;width:0;height:0}',
            '.memp .chip{font-size:11px;line-height:1.75;padding:0 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);white-space:nowrap}',
            '.memp .chip.rec{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
            '.memp .chip.on{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
            '.memp .drop{position:relative;display:inline-flex;flex-direction:column;align-items:flex-start}',
            '.memp .dropbtn{display:inline-flex;align-items:center;gap:6px;max-width:100%}',
            '.memp .dropname{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .drop.modeldrop .dropbtn{max-width:360px}',
            '.memp .caret{margin-left:6px;opacity:.6;font-size:10px}',
            '.memp .droplist{position:absolute;z-index:10;top:100%;left:0;margin-top:4px;max-height:264px;overflow:auto;max-width:min(90vw,460px);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);box-shadow:0 8px 24px rgba(0,0,0,.20);padding:4px}',
            '.memp .dropitem{display:flex;align-items:center;gap:6px;padding:5px 8px;border-radius:6px;cursor:pointer;white-space:nowrap;border:1px solid transparent;transition:border-color .12s ease,color .12s ease,background .12s ease}',
            '.memp .dropitem:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2)}',
            '.memp .dropitem.on{background:var(--dsw-alias-bg-layer-2)}',
            '.memp .dropitem.on .dropname{font-weight:600;color:var(--dsw-alias-brand-primary)}',
            '.memp .warn{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .tabs{display:inline-flex;gap:2px;padding:2px;border-radius:9px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);margin-bottom:14px;max-width:100%;overflow-x:auto;white-space:nowrap;scrollbar-width:none}', '.memp .tabs::-webkit-scrollbar{display:none}',
            '.memp .tab{background:none;border:0;border-radius:7px;padding:4px 14px;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:13px;line-height:1.6;transition:background .12s ease,color .12s ease}',
            '.memp .tab:hover{color:var(--dsw-alias-label-primary)}',
            '.memp .tab.on{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-brand-primary);font-weight:600;box-shadow:0 1px 2px rgba(0,0,0,.10)}',
            '.memp .subtabs{display:inline-flex;gap:2px;padding:2px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1)}',
            '.memp .subtab{background:none;border:0;border-radius:6px;padding:2px 12px;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:12px;line-height:1.7;transition:background .12s ease,color .12s ease}',
            '.memp .subtab:hover{color:var(--dsw-alias-label-primary)}',
            '.memp .subtab.on{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-brand-primary);font-weight:600}',
            '.memp .scope-row{display:flex;flex-direction:column;gap:5px;padding:9px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .scope-row:hover{border-color:var(--dsw-alias-brand-primary)}',
            '.memp .scope-row-head{display:flex;align-items:center;gap:7px;flex-wrap:wrap;font-size:11.5px;color:var(--dsw-alias-label-secondary);min-width:0}',
            '.memp .scope-row-name{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary);max-width:320px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .scope-row-desc{font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}',
            '.memp .scope-row-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .scope-row-key{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .scope-edit{display:flex;flex-direction:column;gap:5px;padding:2px 0 4px}',
            '.memp .scope-edit label{font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .scope-edit textarea{width:100%;min-height:46px;resize:vertical;font-size:12px;line-height:1.5}',
            '.memp .scope-edit input[type=text]{width:100%;font-size:12px}',
            '.memp .scope-edit-actions{display:flex;gap:6px;padding-top:2px}',
            '.memp .scope-edit-actions button{padding:3px 12px;font-size:11.5px}',
            '.memp .memp-body > * + *{margin-top:14px}',
            '.memp .stats{margin-bottom:0}',
            '.memp .setrow{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;padding:11px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}',
            '.memp .setrow .set-title{min-width:112px;font-weight:600;font-size:13px}',
            '.memp .setrow .set-desc{flex:1 1 100%;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.memp .setrow .set-field{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--dsw-alias-label-secondary)}',
            '.memp .setrow input[type=number]{width:78px}',
            '.memp .switch{position:relative;width:34px;height:20px;padding:0;border:0;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer;transition:background .12s ease}',
            '.memp .switch.on{background:var(--dsw-alias-brand-primary)}',
            '.memp .switch .knob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-switch-thumb);transition:left .12s ease,background .12s ease;box-shadow:0 1px 2px rgba(0,0,0,.25)}',
            '.memp .switch.on .knob{left:16px;background:var(--dsw-alias-label-primary-foreground)}',
            '.memp .setfoot{display:flex;align-items:center;gap:10px;padding-top:12px}',
            '.memp .setp{display:flex;flex-direction:column;gap:10px}',
            '.memp .sethead{display:flex;align-items:flex-end;gap:12px;padding:0 2px 2px}',
            '.memp .sethead-text{flex:1;min-width:0}',
            '.memp .sethead-title{font-size:14px;font-weight:600;line-height:1.35}',
            '.memp .sethead-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.5;margin-top:2px}',
            '.memp .sethead-saved{flex:none;font-size:11.5px;color:var(--dsw-alias-brand-primary);padding-bottom:2px}',
            '.memp .setcards{display:flex;flex-direction:column;gap:9px}',
            '.memp .setcard{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}',
            '.memp .setcard-head{display:flex;align-items:flex-start;gap:14px;padding:11px 13px;background:linear-gradient(120deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1) 62%)}',
            '.memp .setcard-heading{flex:1;min-width:0}',
            '.memp .setcard-title{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;line-height:1.4}',
            '.memp .setcard-desc{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.55;margin-top:3px}',
            '.memp .setcard-pill{font-size:10px;font-weight:400;line-height:1.7;padding:0 7px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);white-space:nowrap}',
            '.memp .setcard-enable{display:flex;align-items:center;gap:6px;flex:none;padding-top:1px}',
            '.memp .setcard-enable-label{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .setcard-enable-state{font-size:10px;color:var(--dsw-alias-label-secondary);min-width:42px;text-align:right}',
            '.memp .setcard-body{display:grid;grid-template-columns:repeat(auto-fit,minmax(245px,1fr));gap:8px;padding:11px 13px;border-top:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}',
            '.memp .setcard-body.data-body{display:block}',
            '.memp .setcard-note{padding:0 13px 11px;font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.5}',
            '.memp .setfield{display:flex;align-items:center;gap:10px;min-width:0;padding:7px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2)}',
            '.memp .setfield-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}',
            '.memp .setfield-label{font-size:12px;font-weight:500;line-height:1.45;color:var(--dsw-alias-label-primary)}',
            '.memp .setfield-hint{font-size:10.5px;line-height:1.45;color:var(--dsw-alias-label-secondary)}',
            '.memp .setfield-control{display:flex;align-items:center;gap:5px;flex:none}',
            '.memp .setfield-state{font-size:10px;color:var(--dsw-alias-label-secondary);min-width:38px;text-align:right}',
            '.memp .setfield input[type=number]{width:82px;padding:4px 7px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .setcard-body .autorecall{grid-column:1/-1}',
            '.memp .setcard-body .autorecall textarea{min-height:132px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .setcard.datacard .setcard-head{background:var(--dsw-alias-bg-layer-1)}',
            '@media (max-width:560px){.memp .setcard-head{flex-wrap:wrap}.memp .setcard-enable{margin-left:auto}.memp .setcard-body{grid-template-columns:1fr}}',
            '.memp .autorecall{flex:1 1 100%;display:flex;flex-direction:column;gap:6px;margin-top:6px}',
            '.memp .autorecall textarea{min-height:150px;font-family:var(--ds-font-family-code, ui-monospace, monospace);font-size:11px;line-height:1.5}',
            '.memp .autorecall .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
            '.memp .create{padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;margin:8px 0;background:var(--dsw-alias-bg-layer-2)}',
            '.memp .create .row{display:flex;gap:8px;align-items:center;margin:6px 0;flex-wrap:wrap}',
            '.memp .create textarea{width:100%;min-height:64px}',
            '.memp .data{padding-top:4px}',
            '.memp .data .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px}',
            '.memp .scroll{max-height:min(52vh,460px);overflow-y:auto;overscroll-behavior:auto;padding:2px 8px 2px 2px;margin-right:-2px}',
            '.memp .scroll.is-empty{max-height:none;overflow:visible;padding-right:0}',
            '.memp .scroll{scrollbar-width:thin;scrollbar-color:color-mix(in srgb, var(--dsw-alias-label-secondary) 30%, transparent) transparent}',
            '.memp .scroll::-webkit-scrollbar{width:8px;height:8px}',
            '.memp .scroll::-webkit-scrollbar-track{background:transparent}',
            '.memp .scroll::-webkit-scrollbar-thumb{background:rgba(127,127,127,.28);background:color-mix(in srgb, var(--dsw-alias-label-secondary) 30%, transparent);border-radius:999px;border:2px solid transparent;background-clip:padding-box}',
            '.memp .scroll::-webkit-scrollbar-thumb:hover{background:rgba(127,127,127,.5);background:color-mix(in srgb, var(--dsw-alias-label-secondary) 55%, transparent);border:2px solid transparent;background-clip:padding-box}',
            '.memp .scroll::-webkit-scrollbar-corner{background:transparent}',
            '.memp .list{display:flex;flex-direction:column;gap:8px;padding-bottom:4px}',
            '.mem-page{height:100%;overflow:auto;padding:16px 20px 40px}',
            '.mem-page .memp .scroll{max-height:calc(100vh - 340px)}',
            '.mem-page-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}',
            '.mem-page-head h2{font-size:15px;font-weight:600;margin:0}',
            '.memp .tree-tab{display:flex;flex-direction:column;gap:10px}',
            '.memp .viz-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
            '.memp .tree-stats{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-left:auto}',
            '.memp .tree-stats .stat{position:relative;display:inline-flex;align-items:baseline;gap:5px;padding:3px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:linear-gradient(150deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1) 78%)}',
            '.memp .tree-stats .stat b{font-size:13px;font-weight:650;font-variant-numeric:tabular-nums}',
            '.memp .tree-stats .stat span{font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .tree-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
            '.memp .tree-toolbar input[type=text]{flex:1 1 190px;min-width:150px;max-width:300px}',
            '.memp .tree-toolbar .spacer{flex:1}',
            '.memp .tree-toolbar button{padding:5px 10px;font-size:12px}',
            '.memp .tree-toolbar .kchip{padding:1px 9px 1px 7px;line-height:1.8;border-radius:999px;font-size:11.5px}',
            '.memp .tree-toolbar .linkbtn{padding:2px 4px;border:0;background:none}',
            '.memp .kindbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0}',
            '.memp .kindbar-label{font-size:11.5px;color:var(--dsw-alias-label-secondary);flex:none}',
            '.memp .kchip{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:999px;padding:1px 9px 1px 7px;font-size:11.5px;line-height:1.8;cursor:pointer;transition:opacity .12s ease,border-color .12s ease,color .12s ease,background .12s ease}',
            '.memp .kchip .tdot{width:7px;height:7px;border-radius:50%;background:var(--k);box-shadow:0 0 0 3px color-mix(in srgb,var(--k) 15%,transparent)}',
            '.memp .kchip b{font-weight:600;color:var(--dsw-alias-label-primary)}',
            '.memp .kchip.off{opacity:.42;background:transparent}',
            '.memp .kchip.on{color:var(--dsw-alias-label-primary);border-color:color-mix(in srgb,#D9A441 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,#D9A441 8%,var(--dsw-alias-bg-layer-1))}',
            '.memp .kchip:hover{border-color:var(--k);color:var(--dsw-alias-label-primary)}',
            '.memp .kchip .corr-swatch{width:14px;border-top:1.5px dashed #D9A441}',
            '.memp .tree-matchinfo{font-size:11px;color:var(--dsw-alias-label-secondary);flex:none}',
            '.memp .tree-wrap{position:relative;height:clamp(280px,46vh,520px);min-height:280px;border:1px solid var(--dsw-alias-border-l1);border-radius:14px;overflow:hidden;background:radial-gradient(circle at 16% 8%,color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent),transparent 44%),radial-gradient(circle at 1px 1px,color-mix(in srgb,var(--dsw-alias-label-secondary) 15%,transparent) 1px,transparent 0) 0 0/22px 22px,var(--dsw-alias-bg-layer-1)}',
            '.mem-page .memp .tree-wrap{height:calc(100vh - 420px);height:calc(100dvh - 440px);min-height:240px;max-height:560px}',
            '.memp .tree-scroll{height:100%;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-secondary) 30%,transparent) transparent}',
            '.memp .tree-scroll::-webkit-scrollbar{width:9px;height:9px}',
            '.memp .tree-scroll::-webkit-scrollbar-track{background:transparent}',
            '.memp .tree-scroll::-webkit-scrollbar-thumb{background:rgba(127,127,127,.28);background:color-mix(in srgb,var(--dsw-alias-label-secondary) 30%,transparent);border-radius:999px;border:2px solid transparent;background-clip:padding-box}',
            '.memp .tree-scroll::-webkit-scrollbar-thumb:hover{background:rgba(127,127,127,.5);background:color-mix(in srgb,var(--dsw-alias-label-secondary) 55%,transparent);border:2px solid transparent;background-clip:padding-box}',
            '.memp .tree-scroll::-webkit-scrollbar-corner{background:transparent}',
            '.memp .tree-canvas{position:relative;transform-origin:0 0;transition:transform .16s ease}',
            '.memp .tree-edges{position:absolute;inset:0;overflow:visible;pointer-events:none}',
            '.memp .edge{fill:none;stroke:color-mix(in srgb,var(--dsw-alias-label-secondary) 40%,transparent);stroke-width:1.2;transition:opacity .15s ease,stroke .15s ease,stroke-width .15s ease}',
            '.memp .edge.active{stroke:var(--dsw-alias-brand-primary);stroke-width:1.8;opacity:.95}',
            '.memp .tree-canvas.focused .edge:not(.active){opacity:.28}',
            '.memp .corr-edge{fill:none;stroke:#D9A441;stroke-width:1.25;stroke-dasharray:4 3;opacity:.5;transition:opacity .15s ease,stroke-width .15s ease}',
            '.memp .corr-edge.active{opacity:1;stroke-width:2;stroke-dasharray:none}',
            '.memp .tree-canvas.focused .corr-edge:not(.active){opacity:.14}',
            '.memp .corr-dot{fill:#D9A441;opacity:.6;transition:opacity .15s ease}',
            '.memp .corr-dot.active{opacity:1}',
            '.memp .tree-node{position:absolute;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);cursor:pointer;user-select:none;transition:border-color .14s ease,box-shadow .14s ease,opacity .14s ease,background .14s ease;animation:memNodeIn .2s ease both}',
            '@keyframes memNodeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}',
            '.memp .tree-node.root{display:flex;align-items:center;gap:7px;padding:0 10px;border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));background:linear-gradient(145deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,var(--dsw-alias-bg-layer-1)),var(--dsw-alias-bg-layer-1) 72%);box-shadow:0 6px 18px color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent);cursor:default}',
            '.memp .tree-node.root .root-icon{display:inline-flex;color:var(--dsw-alias-brand-primary);flex:none}',
            '.memp .tree-node.root b{display:block;font-size:13px;line-height:1.2}',
            '.memp .tree-node.root span{display:block;font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}',
            '.memp .tree-node.scope{display:flex;align-items:center;gap:7px;padding:0 10px;background:linear-gradient(120deg,var(--dsw-alias-bg-layer-1),color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--dsw-alias-bg-layer-1)))}',
            '.memp .tree-node.scope:hover,.memp .tree-node.kind:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 60%,var(--dsw-alias-border-l1))}',
            '.memp .tn-ico{flex:none;width:20px;height:20px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:600;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,var(--dsw-alias-bg-layer-2));color:var(--dsw-alias-brand-primary)}',
            '.memp .tn-scope{flex:1;min-width:0;font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.memp .tn-count{flex:none;font-size:10.5px;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);border-radius:999px;padding:0 6px;line-height:1.6;background:var(--dsw-alias-bg-layer-2)}',
            '.memp .tn-caret{flex:none;font-size:9px;color:var(--dsw-alias-label-secondary);opacity:.8}',
            '.memp .tree-node.collapsed{border-style:dashed}',
            '.memp .tree-node.kind{display:flex;align-items:center;gap:6px;padding:0 9px;border-radius:9px;border-left:3px solid var(--k)}',
            '.memp .tree-node.kind .tn-name{flex:1;min-width:0;font-size:11.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.memp .tree-node.kind .tdot{width:6px;height:6px;border-radius:50%;background:var(--k);flex:none}',
            '.memp .tree-node.record{padding:6px 9px 6px 12px;display:flex;flex-direction:column;gap:4px;box-shadow:0 1px 2px rgba(0,0,0,.04)}',
            '.memp .tree-node.record::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:999px;background:var(--k);opacity:.85}',
            '.memp .tree-node.record:hover{border-color:var(--k);box-shadow:0 6px 16px color-mix(in srgb,var(--k) 16%,transparent)}',
            '.memp .tree-node.record.selected{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent),0 8px 20px rgba(0,0,0,.10)}',
            '.memp .tree-node.record.related{border-color:color-mix(in srgb,var(--k) 70%,var(--dsw-alias-border-l1))}',
            '.memp .tree-node.record.miss{opacity:.28}',
            '.memp .tree-node.record.match{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 32%,transparent)}',
            '.memp .tree-canvas.focused .tree-node.record:not(.related){opacity:.55}',
            '.memp .tree-node.record.st-tombstoned{border-style:dashed;opacity:.62;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 72%,transparent)}',
            '.memp .tree-node.record.st-invalid{box-shadow:0 0 0 1px #d97706 inset,0 1px 2px rgba(0,0,0,.04);border-color:#d97706}',
            '.memp .tree-node.record.st-dormant{opacity:.74}',
            '.memp .tree-node.record.st-conflict{border-color:#dc2626;box-shadow:0 0 0 1px rgba(220,38,38,.38),0 6px 16px rgba(220,38,38,.12)}',
            '.memp .tree-node.record.st-quarantined{border-color:#7c3aed;box-shadow:0 0 0 1px rgba(124,58,237,.35) inset}',
            '.memp .tn-badge.st-quarantined{background:color-mix(in srgb,#7c3aed 15%,transparent);color:#6d28d9}',
            '.memp .tn-badge.st-tomb{background:color-mix(in srgb,#6b7280 18%,transparent);color:#6b7280}',
            '.memp .tn-badge.st-invalid{background:color-mix(in srgb,#d97706 16%,transparent);color:#b45309}',
            '.memp .tn-badge.st-dormant{background:color-mix(in srgb,#3b82f6 14%,transparent);color:#2563eb}',
            '.memp .tn-badge.st-conflict{background:color-mix(in srgb,#dc2626 15%,transparent);color:#b91c1c}',
            '.memp .tn-strength{display:inline-flex;align-items:flex-end;gap:2px;height:9px;flex:none;margin-left:auto;color:var(--dsw-alias-label-secondary)}',
            '.memp .tn-strength i{display:block;width:3px;border-radius:1px;background:currentColor;opacity:.28}',
            '.memp .tn-strength i.on{opacity:.95;background:var(--k,var(--dsw-alias-brand-primary))}',
            '.memp .tree-status-legend{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:10.5px;color:var(--dsw-alias-label-secondary);padding:4px 2px 0}',
            '.memp .tree-status-legend i{width:8px;height:8px;border-radius:2px;display:inline-block;margin-right:3px;vertical-align:-1px}',
            '.memp .tn-head{display:flex;align-items:center;gap:5px;min-width:0;font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .tn-head .tdot{width:6px;height:6px;border-radius:50%;background:var(--k);flex:none}',
            '.memp .tn-kind{font-weight:600;color:var(--dsw-alias-label-primary);letter-spacing:.02em;flex:none}',
            '.memp .tn-badge{border-radius:999px;padding:0 5px;line-height:1.55;font-size:9.5px;border:1px solid transparent;flex:none}',
            '.memp .tn-badge.corr{color:color-mix(in srgb,#D9A441 62%,var(--dsw-alias-label-primary));background:color-mix(in srgb,#D9A441 14%,transparent);border-color:color-mix(in srgb,#D9A441 35%,transparent)}',
            '.memp .tn-badge.old{color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l1)}',
            '.memp .tn-badge.expired{color:color-mix(in srgb,#C0563B 70%,var(--dsw-alias-label-primary));background:color-mix(in srgb,#C0563B 12%,transparent);border-color:color-mix(in srgb,#C0563B 30%,transparent)}',
            '.memp .tn-time{margin-left:auto;flex:none;font-size:9.5px;opacity:.75}',
            '.memp .tn-content{font-size:11.5px;line-height:1.45;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}',
            '.memp .tree-empty{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;color:var(--dsw-alias-label-secondary);font-size:12.5px;line-height:1.6;text-align:center;padding:24px;z-index:1}',
            '.memp .tree-empty .big{font-size:22px;opacity:.65}',
            '.memp .tree-empty button{padding:4px 12px;font-size:12px}',
            '@keyframes memFadeIn{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:translateY(0)}}',
            '.memp .tabs .tab{transition:background .16s ease,color .16s ease}',
            '.memp .ana{display:flex;flex-direction:column;gap:12px;padding:2px}',
            '.memp .ana-overview{display:grid;grid-template-columns:repeat(auto-fit,minmax(96px,1fr));gap:8px}',
            '.memp .ana-card{display:flex;flex-direction:column;gap:2px;padding:10px 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .ana-card b{font-size:19px;line-height:1.1;color:var(--dsw-alias-label-primary)}',
            '.memp .ana-card span{font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-meta{display:flex;flex-wrap:wrap;gap:4px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-msg{color:var(--dsw-alias-brand-primary)}',
            '.memp .ana-console{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .ana-console-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
            '.memp .ana-console-row button,.memp .ana-relation-actions button,.memp .ana-paths button{padding:4px 9px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:11px;color:var(--dsw-alias-label-primary)}',
            '.memp .ana-primary{color:var(--dsw-alias-brand-primary)!important;border-color:var(--dsw-alias-brand-primary)!important}',
            '.memp .ana-progress{position:relative;height:22px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}',
            '.memp .ana-progress-bar{position:absolute;left:0;top:0;bottom:0;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,transparent);transition:width .3s ease}',
            '.memp .ana-progress span{position:relative;display:block;line-height:22px;text-align:center;font-size:10.5px;color:var(--dsw-alias-label-primary)}',
            '.memp .ana-history summary{cursor:pointer;font-size:11px;color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-history-row{display:flex;gap:8px;flex-wrap:wrap;font-size:10.5px;padding:3px 0}',
            '.memp .ana-views{display:flex;gap:4px;flex-wrap:wrap}',
            '.memp .ana-viewtab{padding:5px 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-viewtab.on{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent)}',
            '.memp .ana-section{display:flex;flex-direction:column;gap:8px}',
            '.memp .ana-chips{display:flex;gap:5px;flex-wrap:wrap;align-items:center}',
            '.memp .ana-empty{padding:18px;text-align:center;font-size:11.5px;color:var(--dsw-alias-label-secondary);border:1px dashed var(--dsw-alias-border-l1);border-radius:10px}',
            '.memp .ana-relation{display:flex;gap:8px;align-items:flex-start;padding:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .ana-relation-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}',
            '.memp .ana-relation-title{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:11.5px}',
            '.memp .ana-arrow{color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-badge{font-size:9.5px;padding:1px 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-badge.strong{color:#059669;background:color-mix(in srgb,#059669 12%,transparent)}',
            '.memp .ana-badge.update{color:#2563eb;background:color-mix(in srgb,#2563eb 12%,transparent)}',
            '.memp .ana-badge.contradiction{color:#dc2626;background:color-mix(in srgb,#dc2626 12%,transparent)}',
            '.memp .ana-status{font-size:9.5px;padding:1px 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2)}',
            '.memp .ana-status.confirmed{color:#059669}.memp .ana-status.rejected,.memp .ana-status.ignored{color:#6b7280}.memp .ana-status.pending_review{color:#d97706}',
            '.memp .ana-evidence{font-size:10px;display:flex;flex-direction:column;gap:1px}',
            '.memp .ana-detail{font-size:10.5px;display:flex;flex-direction:column;gap:2px;border-top:1px dashed var(--dsw-alias-border-l1);padding-top:4px}',
            '.memp .ana-memory-row{display:flex;gap:6px;font-size:10.5px;padding:2px 0;align-items:flex-start}',
            '.memp .ana-memory-text{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
            '.memp .ana-relation-actions{display:flex;flex-direction:column;gap:4px;flex:none}',
            '.memp .ana-conflict{display:flex;flex-direction:column;gap:5px;padding:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .ana-conflict-head{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:11px}',
            '.memp .ana-conflict-pair{display:flex;flex-direction:column;gap:3px;font-size:10.5px}',
            '.memp .ana-network{overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .ana-svg{display:block}',
            '.memp .ana-edge.confirmed{stroke:#059669}.memp .ana-edge.suggested{stroke:#d97706}.memp .ana-edge.other{stroke:#9ca3af;opacity:.4}',
            '.memp .ana-legend{display:flex;gap:10px;padding:6px 10px;font-size:10px;color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-key::before{content:"";display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:3px;vertical-align:-1px}',
            '.memp .ana-key.confirmed::before{background:#059669}.memp .ana-key.suggested::before{background:#d97706}.memp .ana-key.other::before{background:#9ca3af}',
            '.memp .ana-node-label{font-size:9.5px;fill:var(--dsw-alias-label-secondary);paint-order:stroke;stroke:var(--dsw-alias-bg-layer-1);stroke-width:2px}',
            '.memp .ana-net{display:flex;flex-direction:column;gap:8px}',
            '.memp .ana-net-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
            '.memp .ana-net-tools .spacer{flex:1}',
            '.memp .ana-net-check{display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-net-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
            '.memp .ana-net-back:disabled{opacity:.4}',
            '.memp .ana-net-card{filter:drop-shadow(0 1px 2px rgba(0,0,0,.10))}',
            '.memp .ana-net-card.is-center{fill:var(--dsw-alias-bg-layer-2);stroke:var(--dsw-alias-label-secondary);stroke-width:1.8}',
            '.memp .ana-net-card-label{font-size:11px;fill:var(--dsw-alias-label-primary)}',
            '.memp .ana-net-card-label.is-center{font-weight:600;font-size:12px}',
            '.memp .ana-net-card-count{font-size:9.5px;fill:var(--dsw-alias-label-secondary)}',
            '.memp .ana-net-scroll{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);overflow:auto;max-height:62vh}',
            '.memp .ana-net-svg{display:block;width:100%;height:auto;cursor:grab;touch-action:none}',
            '.memp .ana-net-svg:active{cursor:grabbing}',
            '.memp .ana-net-edge{stroke:#b3bac6;stroke-linecap:round;opacity:.45}',
            '.memp .ana-net-edge.confirmed{stroke:#94a3b8;opacity:.65}',
            '.memp .ana-net-edge.suggested{stroke:#c4cad4;opacity:.4}',
            '.memp .ana-net-edge.other{stroke:#cbd2dc;opacity:.35}',
            '.memp .ana-net-edge.dim{opacity:.08}',
            '.memp .ana-net-edge.hot{stroke:#2563eb;opacity:.9;stroke-width:1.8}',
            '.memp .ana-net-edge.group-edge{stroke:#c3cbd6;opacity:.6}',
            '.memp .ana-net-group{cursor:pointer}',
            '.memp .ana-net-group-bg{fill:var(--dsw-alias-bg-layer-2);stroke:var(--dsw-alias-border-l1)}',
            '.memp .ana-net-group-label{font-size:11px;fill:var(--dsw-alias-label-secondary)}',
            '.memp .ana-net-group-toggle{font-size:10px;fill:var(--dsw-alias-label-secondary)}',
            '.memp .ana-net-more{cursor:pointer}',
            '.memp .ana-net-more-label{font-size:10.5px;fill:#2563eb}',
            '.memp .ana-net-chip{cursor:pointer}',
            '.memp .ana-net-chip-bg{fill:var(--dsw-alias-bg-layer-2);stroke:var(--dsw-alias-border-l1)}',
            '.memp .ana-net-chip-label{font-size:10px;fill:var(--dsw-alias-label-secondary)}',
            '.memp .ana-net-edge.chip-edge{stroke:#d3d9e2;opacity:.5}',
            '.memp .ana-net-select{max-width:180px;font-size:11px;padding:3px 6px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}',
            '.memp .ana-net-type{max-width:130px}',
            '.memp .ana-net-node{cursor:pointer;transition:opacity .15s}',
            '.memp .ana-net-node.dim{opacity:.22}',
            '.memp .ana-net-edge.dim{opacity:.10}',
            '.memp .ana-net-node.dim{opacity:.28}',
            '.memp .ana-net-card-label{font-size:11px;fill:var(--dsw-alias-label-primary)}',
            '.memp .ana-net-card-count{font-size:9.5px;fill:var(--dsw-alias-label-secondary)}',
            '.memp .ana-net-card{fill:var(--dsw-alias-bg-layer-1);stroke:var(--dsw-alias-border-l1);stroke-width:1}',
            '.memp .ana-net-info{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:12px;padding:6px 2px}',
            '.memp .ana-net-links{display:flex;flex-wrap:wrap;gap:6px;width:100%}',
            '.memp .ana-net-link{display:inline-flex;gap:5px;align-items:center;padding:2px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);font-size:11px;cursor:pointer}',
            '.memp .ana-net-link em{font-style:normal;color:var(--dsw-alias-label-secondary);font-size:10px}',
            '.memp .ana-clusters{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:8px}',
            '.memp .ana-cluster{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}',
            '.memp .ana-cluster-head{display:flex;gap:6px;align-items:center;padding:8px 10px;cursor:pointer;font-size:11.5px}',
            '.memp .ana-cluster-body{border-top:1px dashed var(--dsw-alias-border-l1);padding:6px 10px;display:flex;flex-direction:column;gap:3px}',
            '.memp .ana-chip{font-size:10px;padding:1px 7px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary)}',
            '.memp .ana-timeline{display:flex;flex-direction:column;gap:10px}',
            '.memp .ana-track h4{margin:0 0 4px;font-size:12px}',
            '.memp .ana-events{display:flex;flex-direction:column;gap:4px;border-left:2px solid var(--dsw-alias-border-l1);padding-left:10px}',
            '.memp .ana-event{display:flex;gap:6px;align-items:flex-start;font-size:10.5px}',
            '.memp .ana-event-dot{width:8px;height:8px;border-radius:50%;background:var(--dsw-alias-brand-primary);margin-top:4px;flex:none}',
            '.memp .ana-event-dot.superseded,.memp .ana-event-dot.invalidated{background:#9ca3af}.memp .ana-event-dot.decision{background:#d97706}',
            '.memp .ana-event-date{color:var(--dsw-alias-label-secondary);flex:none;font-size:9.5px}',
            '.memp .ana-event-kind{font-size:9.5px;padding:0 5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2)}',
            '.memp .ana-paths{display:flex;flex-direction:column;gap:8px}',
            '.memp .ana-path{padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);display:flex;flex-direction:column;gap:4px}',
            '.memp .ana-path-hops{font-size:11px}',
            '.memp .ana-overview-detail{font-size:11px;line-height:1.6}',
            '.memp .tree-tab,.memp .memp-body{animation:memFadeIn .18s ease-out both}',
            '.memp .tree-canvas{transition:transform .1s ease-out}',
            '.memp .kchip,.memp .tree-toolbar button{transition:background .15s ease,color .15s ease,border-color .15s ease,transform .1s ease}',
            '.memp .kchip:active,.memp .tree-toolbar button:active{transform:scale(.96)}',
            '@media (prefers-reduced-motion: reduce){.memp .tree-tab,.memp .tree-canvas,.memp .tabs .tab{animation:none!important;transition:none!important}}',
            '.memp .tree-wrap{cursor:grab}', '.memp .tree-wrap:focus-visible{outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent);outline-offset:2px}',
            '.memp .tree-wrap:active{cursor:grabbing}',
            '.memp .tree-legend{position:absolute;left:10px;bottom:10px;display:flex;gap:10px;align-items:center;font-size:10.5px;color:var(--dsw-alias-label-secondary);padding:3px 9px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 88%,transparent);border:1px solid var(--dsw-alias-border-l1);backdrop-filter:blur(6px);z-index:2;pointer-events:none}',
            '.memp .tree-legend .line{display:inline-block;width:18px;height:0;border-top:1.5px dashed #D9A441;margin-right:4px;vertical-align:middle}',
            '.memp .tree-detail{position:absolute;z-index:4;top:10px;left:10px;bottom:10px;width:min(322px,calc(100% - 20px));display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 96%,transparent);backdrop-filter:blur(10px);box-shadow:0 16px 42px rgba(0,0,0,.22);overflow:auto;font-size:11.5px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-secondary) 30%,transparent) transparent}',
            '.memp .tree-detail::-webkit-scrollbar{width:8px}',
            '.memp .tree-detail::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 30%,transparent);border-radius:999px;border:2px solid transparent;background-clip:padding-box}',
            '.memp .td-head{display:flex;align-items:center;gap:6px}',
            '.memp .td-head .td-title{font-weight:600;font-size:12px}',
            '.memp .td-close{margin-left:auto;background:none;border:0;font-size:15px;line-height:1;padding:2px 4px;color:var(--dsw-alias-label-secondary)}',
            '.memp .td-close:hover{color:var(--dsw-alias-brand-primary)}',
            '.memp .td-scope{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--dsw-alias-label-secondary);padding-bottom:8px;border-bottom:1px solid var(--dsw-alias-border-l1);min-width:0}',
            '.memp .td-scope .tn-scope{font-size:11px;font-weight:500}',
            '.memp .td-content{font-size:12.5px;line-height:1.62;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary)}',
            '.memp .td-tags{display:flex;flex-wrap:wrap;gap:4px}',
            '.memp .td-meta{display:flex;flex-direction:column;gap:5px;font-size:10.5px;color:var(--dsw-alias-label-secondary);padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}',
            '.memp .td-meta .rowline{display:flex;align-items:center;gap:6px;min-width:0}',
            '.memp .td-meta .rowline b{font-weight:500;color:var(--dsw-alias-label-primary);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .td-impbar{flex:1;height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}',
            '.memp .td-impbar i{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent),var(--dsw-alias-brand-primary))}',
            '.memp .td-id{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:9.5px;padding:1px 5px;border-radius:5px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);cursor:pointer;user-select:all;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .td-rel{display:flex;flex-direction:column;gap:5px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}',
            '.memp .td-rel-label{font-size:10px;color:var(--dsw-alias-label-secondary);letter-spacing:.04em}',
            '.memp .td-rel-btn{display:flex;align-items:flex-start;gap:6px;text-align:left;padding:6px 8px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);font-size:10.5px;line-height:1.45}',
            '.memp .td-rel-dir{flex:none;color:color-mix(in srgb,#D9A441 62%,var(--dsw-alias-label-primary));font-weight:600}',
            '.memp .td-rel-text{color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}',
            '@media (max-width:620px){.memp .tree-stats{width:100%;margin-left:0}.memp .tree-toolbar input[type=text]{max-width:none}}',
            '.memp .audit{display:flex;flex-direction:column;gap:10px;min-height:0;height:calc(100vh - 210px);max-height:calc(100vh - 210px);overflow:hidden}',
            '.memp .audit-head{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}',
            '.memp .audit-title{font-size:16px;font-weight:650;line-height:1.35}',
            '.memp .audit-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.55;margin-top:2px}',
            '.memp .audit-mode{margin-left:auto;display:flex;gap:6px;align-items:center;flex-wrap:wrap}',
            '.memp .audit-inline-note{font-size:10.5px;color:var(--dsw-alias-brand-primary);white-space:nowrap}',
            '.memp .audit-banner{border:1px solid color-mix(in srgb,#D9A441 42%,var(--dsw-alias-border-l1));background:color-mix(in srgb,#D9A441 9%,transparent);border-radius:9px;padding:7px 10px;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-banner.bad{border-color:color-mix(in srgb,var(--dsw-alias-label-danger, #e05555) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-label-danger, #e05555) 8%,transparent)}',
            '.memp .audit-stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}',
            '.memp .audit-stat{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);padding:7px 10px;min-width:0}',
            '.memp .audit-stat b{display:block;font-size:17px;line-height:1.3;font-weight:650;font-variant-numeric:tabular-nums}',
            '.memp .audit-stat span{display:block;font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.memp .audit-toolbar{display:flex;flex-direction:column;gap:7px;padding:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .audit-filter-row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;min-width:0}',
            '.memp .audit-filter-row .dropbtn{padding:4px 9px}',
            '.memp .audit-filter-row .spacer{flex:1;min-width:8px}',
            '.memp .audit-filter-row input[type=text],.memp .audit-filter-row input[type=search]{min-width:150px;max-width:230px;padding:4px 8px}',
            '.memp .audit-filter-row input.audit-search{flex:1;min-width:180px;max-width:340px}',
            '.memp .audit-filter-row input.audit-trigger{max-width:240px}',
            '.memp .audit-filter-row input.audit-date{width:116px;min-width:0}',
            '.memp .audit-switch{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;padding:2px 4px;border-radius:7px}',
            '.memp .audit-switch .switch{width:30px;height:16px;padding:0;flex:none}',
            '.memp .audit-switch .switch .knob{width:12px;height:12px;top:2px;left:2px}',
            '.memp .audit-switch .switch.on .knob{left:16px}',
            '.memp .audit-filter-sub{padding-top:1px}',
            '.memp .audit-range-sep{color:var(--dsw-alias-label-secondary);font-size:11px;flex:none}',
            '.memp .audit-split{display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:10px;min-height:0;flex:1;overflow:hidden;align-items:stretch}',
            '.memp .audit-split.has-detail{grid-template-columns:minmax(0,1fr) minmax(300px,360px)}',
            '.memp .audit-list-wrap{display:flex;flex-direction:column;min-height:0;min-width:0;overflow:hidden}',
            '.memp .audit-table-head{display:grid;grid-template-columns:62px 140px minmax(150px,1.3fr) minmax(110px,0.8fr) 112px minmax(108px,0.9fr) 92px;gap:8px;align-items:center;position:sticky;top:0;z-index:2;box-sizing:border-box;padding:6px 9px;margin-bottom:2px;font-size:10px;letter-spacing:.03em;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);border:1px solid transparent;border-bottom-color:var(--dsw-alias-border-l1)}',
            '.memp .audit-table-head span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .audit-list{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:5px 4px 1px 1px;scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--dsw-alias-label-secondary) 30%,transparent) transparent}',
            '.memp .audit-list::-webkit-scrollbar{width:8px}',
            '.memp .audit-list::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 28%,transparent);border-radius:999px;border:2px solid transparent;background-clip:padding-box}',
            '.memp .audit-list::-webkit-scrollbar-track{background:transparent}',
            '.memp .audit-row{display:grid;grid-template-columns:62px 140px minmax(150px,1.3fr) minmax(110px,0.8fr) 112px minmax(108px,0.9fr) 92px;gap:8px;align-items:center;box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);padding:6px 9px;font-size:11.5px;cursor:pointer;text-align:left;color:inherit;width:100%}',
            '.memp .audit-row:hover{border-color:var(--dsw-alias-brand-primary)}',
            '.memp .audit-row.on{border-color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,var(--dsw-alias-bg-layer-1))}',
            '.memp .audit-row .m{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .audit-row .t{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-row .ch{font-weight:600}',
            '.memp .audit-row .trig{color:var(--dsw-alias-label-secondary);font-size:10.5px}',
            '.memp .audit-row .nums{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-row .del{font-size:10.5px}',
            '.memp .audit-pill{display:inline-flex;align-items:center;gap:4px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);padding:0 6px;line-height:1.65;font-size:10px;white-space:nowrap;max-width:100%}',
            '.memp .audit-pill.ok{color:color-mix(in srgb,#2E9B68 78%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#2E9B68 38%,var(--dsw-alias-border-l1))}',
            '.memp .audit-pill.warn{color:color-mix(in srgb,#D9A441 82%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#D9A441 42%,var(--dsw-alias-border-l1))}',
            '.memp .audit-pill.bad{color:var(--dsw-alias-label-danger, #e05555);border-color:color-mix(in srgb,var(--dsw-alias-label-danger, #e05555) 42%,var(--dsw-alias-border-l1))}',
            '.memp .audit-pill.mute{color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-empty{border:1px dashed var(--dsw-alias-border-l1);border-radius:10px;padding:26px 16px;text-align:center;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.65}',
            '.memp .audit-detail{border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1);padding:10px 11px 20px;box-sizing:border-box;display:flex;flex-direction:column;gap:9px;height:auto;max-height:calc(100vh - 340px);min-height:0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}',
            '.memp .audit-detail-head{display:flex;gap:7px;align-items:center}',
            '.memp .audit-detail-head b{font-size:12.5px}',
            '.memp .audit-detail-head .spacer{flex:1}',
            '.memp .audit-close{background:none;border:0;padding:0 4px;font-size:15px;line-height:1;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-kv{display:grid;grid-template-columns:74px minmax(0,1fr);gap:4px 8px;font-size:11px;line-height:1.5}',
            '.memp .audit-kv .k{color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-kv .v{min-width:0;overflow-wrap:anywhere}',
            '.memp .audit-sec{border-top:1px solid var(--dsw-alias-border-l1);padding-top:8px;display:flex;flex-direction:column;gap:5px}',
            '.memp .audit-sec-title{font-size:10.5px;letter-spacing:.04em;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-budget{display:grid;grid-template-columns:64px minmax(0,1fr) 92px;gap:7px;align-items:center;font-size:10.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-budget-compact{display:flex;align-items:center;gap:5px;min-width:0;font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}',
            '.memp .audit-budget-compact .bar{flex:1;min-width:18px;height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}',
            '.memp .audit-budget-compact .bar i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary)}',
            '.memp .audit-budget-compact .bar i.over{background:var(--dsw-alias-label-danger, #e05555)}',
            '.memp .audit-budget-compact .num{flex:none;white-space:nowrap}',
            '.memp .audit-budget .bar{height:5px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}',
            '.memp .audit-budget .bar i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary)}',
            '.memp .audit-budget .bar i.over{background:var(--dsw-alias-label-danger, #e05555)}',
            '.memp .audit-budget .num{text-align:right;font-variant-numeric:tabular-nums}',
            '.memp .audit-json{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10px;line-height:1.45;white-space:pre-wrap;word-break:break-word;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:7px;max-height:220px;overflow:auto}',
            '.memp .audit-pager{display:flex;gap:6px;align-items:center;justify-content:flex-end;font-size:11px;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-flat{display:flex;flex-wrap:wrap;gap:4px}',
            '.memp .audit-id{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10px;line-height:1.65;padding:1px 6px;border-radius:6px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);cursor:pointer;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.memp .audit-id:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
            '.memp .audit-id.omit{color:color-mix(in srgb,#D9A441 78%,var(--dsw-alias-label-primary));border-color:color-mix(in srgb,#D9A441 32%,var(--dsw-alias-border-l1))}',
            '.memp .audit-id.dedup{opacity:.75}',
            '.memp .audit-id-group{display:flex;flex-direction:column;gap:5px;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-2) 55%,transparent)}',
            '.memp .audit-id-group-title{display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--dsw-alias-label-secondary);letter-spacing:.02em}',
            '.memp .audit-id-group-title b{font-weight:600;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}',
            '.memp .audit-id-sub{font-size:9.5px;color:var(--dsw-alias-label-secondary);opacity:.85}',
            '.memp .audit-tip{position:fixed;z-index:120;max-width:min(380px,calc(100vw - 24px));max-height:min(300px,60vh);overflow:auto;padding:9px 10px;border:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 97%,black 3%);box-shadow:0 14px 36px rgba(0,0,0,.28);pointer-events:auto;cursor:pointer;color:var(--dsw-alias-label-primary)}',
            '.memp .audit-tip-head{display:flex;align-items:center;gap:6px;margin-bottom:5px;font-size:11px;color:var(--dsw-alias-label-secondary)}',
            '.memp .audit-tip-title{font-weight:600;color:var(--dsw-alias-label-primary);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}',
            '.memp .audit-tip-meta{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:5px}',
            '.memp .audit-tip-content{font-size:11px;line-height:1.55;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary);max-height:none;overflow:visible}',
            '.memp .audit-tip-foot{margin-top:6px;font-size:9.5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .rec.focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,transparent)}',
            '.memp .audit-jump{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;padding:2px 7px;font-size:10.5px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);cursor:pointer}',
            '.memp .audit-jump:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}',
            '.memp .audit-jump[disabled]{opacity:.55;cursor:default}',
            '.memp .audit-jump-note{font-size:10px;color:var(--dsw-alias-label-secondary)}',
            '.mem-view{display:flex;flex-direction:column;gap:10px;padding:12px 14px 6px;min-height:0;height:100%;box-sizing:border-box;overflow:hidden;color:var(--dsw-alias-label-primary)}',
            '.mem-view-head{display:flex;align-items:center;gap:9px;flex-wrap:wrap;flex:none}',
            '.mem-view-head b{font-size:14px}',
            '.mem-view-head .muted{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
            '.mem-view-head .spacer{flex:1}',
            '.mem-view{display:flex;flex-direction:column;gap:10px;padding:12px 14px calc(var(--dsh-composer-height,152px) + 14px);min-height:0;height:100%;box-sizing:border-box;overflow:hidden;color:var(--dsw-alias-label-primary)}',
            '.mem-view-body{min-height:0;flex:1;display:flex;flex-direction:column;overflow:hidden}',
            '.mem-view .audit{height:100%;max-height:none;min-height:0;flex:1;overflow:hidden}',
            '.mem-view .audit-split{min-height:0}',
            '.mem-view .audit-detail{max-height:100%}',
            '.mem-recs{display:flex;flex-direction:column;gap:8px;min-height:0;height:100%;overflow:hidden}',
            '.mem-recs-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:none}',
            '.mem-recs-toolbar .muted{font-size:11.5px;color:var(--dsw-alias-label-secondary)}',
            '.mem-recs-toolbar .spacer{flex:1}',
            '.mem-recs-scopes{display:flex;gap:5px;flex-wrap:wrap;flex:none;max-height:60px;overflow-y:auto}',
            '.mem-recs-scopes .badge.blocked{opacity:.72;text-decoration:line-through}',
            '.mem-recs-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:2px 8px 2px 2px;margin-right:-2px}',
            '.mem-recs-scroll.is-empty{overflow:visible}',
            '.mem-traj-audit-tab{position:fixed;z-index:71;box-sizing:border-box;display:flex;align-items:center;justify-content:center;height:26px;padding:0 8px;border:0;border-bottom:2px solid transparent;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-tertiary);font-size:13px;font-weight:500;line-height:16px;white-space:nowrap;cursor:pointer;pointer-events:auto}',
            '.mem-traj-audit-tab:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}',
            '.mem-traj-audit-tab.on{color:var(--dsw-alias-state-business-primary);border-bottom-color:var(--dsw-alias-state-business-primary)}',
            '.mem-traj-audit-pane{position:fixed;z-index:72;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;border-left:.5px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);pointer-events:auto}',
            '.mem-traj-audit-pane-head{display:flex;align-items:center;gap:8px;flex:none;padding:8px 10px;border-bottom:.5px solid var(--dsw-alias-border-l1)}',
            '.mem-traj-audit-pane-head b{font-size:12px}',
            '.mem-traj-audit-pane-head .spacer{flex:1}',
            '.mem-traj-audit-pane-body{flex:1;min-height:0;overflow:auto;padding:6px 10px 10px;display:flex;flex-direction:column;gap:6px}',
            '.mem-traj-audit-pane-foot{flex:none;display:flex;gap:6px;align-items:center;padding:8px 10px;border-top:.5px solid var(--dsw-alias-border-l1)}',
            '.mem-traj-audit-pane-foot .spacer{flex:1}',
            '.mem-traj-audit-row{display:flex;flex-direction:column;gap:4px;text-align:left;width:100%;box-sizing:border-box;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);cursor:pointer;color:inherit;font-size:11.5px}',
            '.mem-traj-audit-row:hover{border-color:var(--dsw-alias-brand-primary)}',
            '.mem-traj-audit-row-top{display:flex;align-items:center;gap:6px;min-width:0}',
            '.mem-traj-audit-row-top .t{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10px;color:var(--dsw-alias-label-secondary);flex:none}',
            '.mem-traj-audit-row-top .ch{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.mem-traj-audit-row-meta{font-size:10.5px;color:var(--dsw-alias-label-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.mem-traj-audit-row-ids{display:flex;flex-wrap:wrap;gap:3px;max-height:44px;overflow:hidden}',
            '.mem-traj-audit-empty{padding:16px 8px;color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.6}',
            '.mem-traj-chip{position:fixed;z-index:70;display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 7px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,var(--dsw-alias-border-l1));border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-brand-primary);font-size:10px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.18);white-space:nowrap}',
            '.mem-traj-chip:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-1))}',
            '.mem-traj-chip .dot{width:5px;height:5px;border-radius:50%;background:currentColor}',
            '.mem-traj-mark{position:fixed;z-index:69;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;padding:0;border:0;border-radius:4px;background:transparent;color:color-mix(in srgb,var(--dsw-alias-brand-primary) 74%,var(--dsw-alias-label-secondary));cursor:pointer;pointer-events:auto;opacity:.9}',
            '.mem-traj-mark:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-brand-primary);opacity:1}',
            '.mem-traj-mark:focus-visible{outline:1px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
            '@media (max-width:900px){.memp .audit-split.has-detail{grid-template-columns:minmax(0,1fr)}.memp .audit-row{grid-template-columns:54px 120px 120px minmax(100px,1fr) 96px 100px 80px}.memp .audit-table-head{grid-template-columns:54px 120px 120px minmax(100px,1fr) 96px 100px 80px}}',
            '@media (max-width:620px){.memp .audit-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.memp .audit-table-head{display:none}.memp .audit-row{display:flex;flex-wrap:wrap;gap:4px 8px}.memp .audit-row .col-trigger,.memp .audit-row .col-budget{display:none}.memp .audit-row .col-nums{margin-left:auto}.memp .audit-row .col-time{order:1}.memp .audit-row .col-channel{order:2}.memp .audit-row .col-delivery{order:3}.memp .audit-row .col-outcome{order:4;margin-left:auto}.memp .audit-filter-row input[type=text],.memp .audit-filter-row input[type=search]{max-width:none;flex:1}.memp .audit{height:calc(100vh - 150px);max-height:calc(100vh - 150px)}.memp .audit-detail{max-height:calc(100vh - 280px)}}',
            '.mem-scope-wrap{display:inline-flex;min-width:0}',
            '.mem-scope-btn{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,transparent);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1;cursor:pointer;flex:none;transition:border-color .12s ease,color .12s ease,background .12s ease}',
            '.mem-scope-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
            '.mem-scope-btn.is-absolute{border-color:var(--dsw-alias-state-warn-primary,#d9a23b);color:var(--dsw-alias-state-warn-primary,#d9a23b);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d9a23b) 10%,transparent)}',
            '.mem-scope-btn.is-normal{border-color:var(--dsw-alias-state-business-primary,#4176e6);color:var(--dsw-alias-state-business-primary,#4176e6);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 10%,transparent)}',
            '.mem-scope-btn.is-none{border:1px dashed color-mix(in srgb,var(--dsw-alias-label-secondary) 55%,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,transparent)}',
            '.mem-scope-btn.is-absolute:hover,.mem-scope-btn.is-normal:hover,.mem-scope-btn.is-none:hover{background:var(--dsw-alias-interactive-bg-hover)}',
            '.mem-scope-btn svg{flex:none}',
            '.mem-scope-pop{position:fixed;z-index:900;width:340px;max-height:min(520px,72vh);display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid color-mix(in srgb,var(--dsw-alias-border-l2,var(--dsw-alias-border-l1)) 60%,transparent);border-radius:14px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 78%,transparent);-webkit-backdrop-filter:blur(20px) saturate(1.35);backdrop-filter:blur(20px) saturate(1.35);box-shadow:0 10px 28px rgba(0,0,0,.18);color:var(--dsw-alias-label-primary);font-size:13px;overflow:hidden}',
            '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.mem-scope-pop{background:var(--dsw-specific-menu,var(--dsw-alias-bg-layer-1))}}',
            '.mem-scope-head{display:flex;align-items:center;gap:8px}',
            '.mem-scope-head h4{margin:0;font-size:13px;font-weight:600;line-height:1.4}',
            '.mem-scope-head .spacer{flex:1}',
            '.mem-scope-count{flex:none;padding:1px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:10.5px;line-height:1.7}',
            '.mem-scope-pop .hint{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.55}',
            '.mem-scope-level{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}',
            '.mem-scope-level-btn{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;text-align:left;cursor:pointer;transition:border-color .12s ease,background .12s ease}',
            '.mem-scope-level-btn b{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}',
            '.mem-scope-level-btn span{font-size:9.5px;line-height:1.4;color:var(--dsw-alias-label-secondary)}',
            '.mem-scope-level-btn:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,var(--dsw-alias-border-l1))}',
            '.mem-scope-level-btn.on{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 60%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent)}',
            '.mem-scope-level-btn.on b,.mem-scope-level-btn.on span{color:var(--dsw-alias-state-business-primary)}',
            '.mem-scope-note{padding:5px 8px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d9a23b) 10%,transparent);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1.5}',
            '.mem-scope-search{display:flex;align-items:center;gap:6px}',
            '.mem-scope-search input[type=search]{flex:1;min-width:0;padding:5px 9px;font-size:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 78%,transparent);color:var(--dsw-alias-label-primary);outline:none}',
            '.mem-scope-search input[type=search]:focus{border-color:var(--dsw-alias-brand-primary)}',
            '.mem-scope-search .linkbtn{white-space:nowrap;padding:2px 3px;border:none;background:none;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer}',
            '.mem-scope-search .linkbtn:hover{color:var(--dsw-alias-brand-primary);border:none}',
            '.mem-scope-list{display:flex;flex-direction:column;gap:3px;overflow:auto;min-height:0;max-height:min(220px,32vh);padding:2px 2px 2px 0;scrollbar-width:thin}',
            '.mem-scope-list::-webkit-scrollbar{width:8px}',
            '.mem-scope-list::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 35%,transparent);border-radius:999px;border:2px solid transparent;background-clip:padding-box}',
            '.mem-scope-item{display:flex;flex-direction:column;gap:4px;padding:5px 6px;border:1px solid transparent;border-radius:10px;cursor:pointer;user-select:none}',
            '.mem-scope-item:hover{background:var(--dsw-alias-interactive-bg-hover)}',
            '.mem-scope-item.on{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 38%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 8%,transparent)}',
            '.mem-scope-item.ai{border-style:dashed;border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 32%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-label-primary) 3%,transparent)}',
            '.mem-scope-item.ai:hover{background:var(--dsw-alias-interactive-bg-hover)}',
            '.mem-scope-check.ai .box{background:transparent}',
            '.mem-scope-row{display:flex;align-items:center;gap:8px}',
            '.mem-scope-check{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;padding:0;border:none;background:transparent;flex:none;cursor:pointer}',
            '.mem-scope-check .box{display:flex;align-items:center;justify-content:center;width:16px;height:16px;border:1.5px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 52%,var(--dsw-alias-border-l1));border-radius:5px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);color:var(--dsw-alias-label-primary-foreground);transition:background .12s ease,border-color .12s ease}',
            '.mem-scope-check.on .box{background:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-label-primary-foreground)}',
            '.mem-scope-check.on.ai .box{background:transparent;border-style:dashed;border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 72%,var(--dsw-alias-border-l1));color:var(--dsw-alias-state-business-primary,#4176e6)}',
            '.mem-scope-check:focus-visible{outline:1px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
            '.mem-scope-label{flex:1;min-width:0;padding:0;border:none;background:transparent;color:var(--dsw-alias-label-primary);font-size:12.5px;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}',
            '.mem-scope-label:hover{color:var(--dsw-alias-brand-primary);border:none}',
            '.mem-scope-row .cnt{flex:none;color:var(--dsw-alias-label-secondary);font-size:10.5px}',
            '.mem-scope-key{min-width:0;padding:0 0 0 26px;font-family:var(--ds-font-family-code, ui-monospace, monospace);font-size:10px;line-height:1.45;color:color-mix(in srgb,var(--dsw-alias-label-secondary) 88%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.mem-scope-item:hover .mem-scope-key{color:var(--dsw-alias-label-secondary)}',
            '.mem-scope-state-row{display:flex;align-items:center;gap:4px;padding-left:26px}',
            '.mem-scope-state{padding:1px 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10.5px;line-height:1.65;cursor:pointer;transition:border-color .12s ease,background .12s ease,color .12s ease}',
            '.mem-scope-state:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--dsw-alias-border-l1));color:var(--dsw-alias-label-primary)}',
            '.mem-scope-state.on{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary) 58%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-business-primary) 14%,transparent);color:var(--dsw-alias-state-business-primary)}',
            '.mem-scope-state.bind.on{border-style:dashed}',
            '.mem-scope-state.bind.locked{opacity:.82;cursor:default}',
            '.mem-scope-state:disabled{opacity:.42;cursor:default}',
            '.mem-scope-state:focus-visible{outline:1px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
            '.mem-scope-sep{width:1px;height:12px;margin:0 1px;background:var(--dsw-alias-border-l1);flex:none}',
            '.mem-scope-ai{flex:none;font-size:9.5px;line-height:1.7;padding:0 6px;border-radius:999px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 12%,transparent);color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 78%,var(--dsw-alias-label-primary));white-space:nowrap;cursor:help}',
            '.mem-scope-ai.inherited{border-style:dashed;background:transparent;color:var(--dsw-alias-label-secondary)}',
            '.mem-scope-ai.pending{opacity:.62;border-style:dashed;text-decoration:line-through}',
            '.mem-scope-foot{display:flex;align-items:center;gap:8px}',
            '.mem-scope-foot .spacer{flex:1}',
            '.mem-scope-reset{padding:6px 13px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;cursor:pointer;transition:border-color .12s ease,color .12s ease}',
            '.mem-scope-reset:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));color:var(--dsw-alias-brand-primary)}',
            '.mem-scope-save{padding:6px 16px;border:1px solid var(--dsw-alias-state-business-primary);border-radius:9px;background:var(--dsw-alias-state-business-primary);color:var(--dsw-alias-label-primary-foreground);font-size:12px;font-weight:600;cursor:pointer;box-shadow:0 2px 8px color-mix(in srgb,var(--dsw-alias-state-business-primary) 26%,transparent);transition:filter .12s ease}',
            '.mem-scope-save:hover:not(:disabled){filter:brightness(1.06);color:var(--dsw-alias-label-primary-foreground);border-color:var(--dsw-alias-state-business-primary)}',
            '.mem-scope-reset:disabled,.mem-scope-save:disabled{opacity:.5;cursor:default;filter:none}',
            '.mem-scope-save:disabled{color:var(--dsw-alias-label-primary-foreground)}',
            '.mem-scope-err{padding:5px 8px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#d33) 10%,transparent);color:var(--dsw-alias-state-error-primary,#d33);font-size:12px;line-height:1.5}',
            '.mem-approval{box-sizing:border-box;width:100%;padding:8px calc(var(--dsh-composer-side-clearance,0px) + 16px) 12px;display:flex;flex-direction:column;align-items:center;font-size:13px;color:var(--dsw-alias-label-primary)}',
            '.mem-approval-card{box-sizing:border-box;width:100%;max-width:var(--dsh-chat-content-width,752px);border:1px solid var(--dsw-alias-state-warn-secondary,color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d9a23b) 55%,transparent));border-radius:var(--dsw-radius-xl,16px);background:var(--dsw-specific-input-major,var(--dsw-alias-bg-layer-1));box-shadow:var(--dsw-shadow-lv2,0 6px 20px rgba(0,0,0,.12));overflow:hidden}',
            '.mem-approval-strip{align-items:center;gap:8px;padding:10px 16px;font-size:13px;line-height:18px;display:flex;background:var(--dsw-alias-state-warn-tertiary,color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d9a23b) 14%,transparent));color:var(--dsw-alias-state-warn-primary,#d9a23b)}',
            '.mem-approval-dot{width:8px;height:8px;border-radius:50%;flex:none;background:currentColor;box-shadow:0 0 0 3px color-mix(in srgb,currentColor 18%,transparent)}',
            '.mem-approval-tool{font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Consolas,monospace);font-size:11.5px;opacity:.8;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.mem-approval .spacer{flex:1}',
            '.mem-approval .muted{color:var(--dsw-alias-label-secondary);font-size:11.5px}',
            '.mem-approval-body{box-sizing:border-box;max-height:var(--dsh-composer-text-max-height,320px);display:flex;flex-direction:column;gap:6px;padding:12px 16px 0;overflow-y:auto;--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2,color-mix(in srgb,var(--dsw-alias-label-secondary) 35%,transparent))}',
            '.mem-approval-headline{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:500;line-height:24px;flex:none}',
            '.mem-approval-hint{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.55;flex:none}',
            '.mem-approval-command{color:var(--dsw-alias-label-tertiary,var(--dsw-alias-label-secondary));font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Consolas,monospace);font-size:13px;line-height:20px;word-break:break-word;white-space:pre-wrap;max-height:72px;overflow:auto;flex:none}',
            '.mem-approval-list{display:flex;flex-direction:column;gap:6px;overflow:auto;min-height:0;padding-bottom:2px}',
            '.mem-approval-item{display:flex;align-items:flex-start;gap:8px;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 55%,transparent)}',
            '.mem-approval-item.is-clickable{cursor:pointer;transition:border-color .12s ease,background .12s ease}',
            '.mem-approval-item.is-clickable:hover{border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 42%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4176e6) 6%,transparent)}',
            '.mem-approval-item.is-off{opacity:.62}',
            '.mem-approval-toggle{padding:0 2px;border:none;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:18px;cursor:pointer;flex:none}',
            '.mem-approval-toggle:hover{color:var(--dsw-alias-label-primary);text-decoration:underline}',
            '.mem-approval-toggle:focus-visible{outline:1px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
            '.mem-approval-item-body{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}',
            '.mem-approval-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
            '.mem-approval-id{font-family:var(--ds-font-family-code,ui-monospace,SFMono-Regular,Consolas,monospace);font-size:11px;color:var(--dsw-alias-label-secondary);padding:0;border:none;background:transparent;text-align:left;line-height:1.4;cursor:pointer;border-radius:4px}',
            '.mem-approval-id:hover{color:var(--dsw-alias-state-business-primary,#4176e6);text-decoration:underline}',
            '.mem-approval-id:focus-visible{outline:1px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}',
            '.mem-approval-desc{color:var(--dsw-alias-label-primary);font-size:12.5px;line-height:1.55;word-break:break-word;white-space:pre-wrap;max-height:90px;overflow:auto;flex:none}',
            '.mem-approval-bulk{display:flex;align-items:center;gap:8px;font-size:11.5px;color:var(--dsw-alias-label-secondary);flex:none}',
            '.mem-approval-bulk button{padding:0;border:none;background:transparent;color:var(--dsw-alias-state-business-primary,#4176e6);font-size:11.5px;cursor:pointer}',
            '.mem-approval-bulk button:hover:not(:disabled){text-decoration:underline}',
            '.mem-approval-bulk button:disabled{color:var(--dsw-alias-label-secondary);opacity:.55;cursor:default;text-decoration:none}',
            '.mem-approval-summary{color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.5;word-break:break-word}',
            '.mem-approval-code{margin:0;padding:8px 10px;max-height:260px;overflow:auto;white-space:pre-wrap;word-break:break-word;border-radius:8px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-primary);font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:11px;line-height:1.55}',
            '.mem-approval-check{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-top:1px;padding:0;border:none;background:transparent;flex:none;cursor:pointer}',
            '.mem-approval-check .box{display:flex;align-items:center;justify-content:center;width:16px;height:16px;border:1.5px solid color-mix(in srgb,var(--dsw-alias-label-secondary) 52%,var(--dsw-alias-border-l1));border-radius:5px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent);color:var(--dsw-alias-label-primary-foreground);transition:background .12s ease,border-color .12s ease}',
            '.mem-approval-check.on .box{background:var(--dsw-alias-state-business-primary,#4176e6);border-color:var(--dsw-alias-state-business-primary,#4176e6);color:var(--dsw-alias-label-primary-foreground)}',
            '.mem-approval-check:focus-visible{outline:1px solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:1px}',
            '.mem-approval-check .tick{font-size:11px;line-height:1}',
            '.mem-approval-err{padding:5px 8px;border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#d33) 10%,transparent);color:var(--dsw-alias-state-error-primary,#d33);font-size:12px;line-height:1.5}',
            '.mem-approval-actionrow{justify-content:flex-end;gap:8px;padding:14px 16px;display:flex}',
            '.mem-approval-reject{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 16px;border:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1));border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;cursor:pointer;transition:background .12s ease,border-color .12s ease,color .12s ease}',
            '.mem-approval-reject:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover-danger,color-mix(in srgb,var(--dsw-alias-state-error-primary,#d33) 10%,transparent));color:var(--dsw-alias-state-error-primary,#d33);border-color:transparent}',
            '.mem-approval-allow{display:inline-flex;align-items:center;justify-content:center;height:32px;padding:0 18px;border:1px solid var(--dsw-alias-state-business-primary,#4176e6);border-radius:8px;background:var(--dsw-alias-state-business-primary,#4176e6);color:var(--dsw-alias-label-primary-foreground);font-size:13px;font-weight:600;cursor:pointer;transition:filter .12s ease}',
            '.mem-approval-allow:hover:not(:disabled){filter:brightness(1.06)}',
            '.mem-approval-reject:disabled,.mem-approval-allow:disabled{opacity:.5;cursor:default;filter:none}',
            '.mem-approval-allow:disabled{color:var(--dsw-alias-label-primary-foreground)}',
            '.memp .hooks{display:flex;flex-direction:column;gap:10px;padding:12px 14px 18px}',
            '.memp .hooks-head{display:flex;align-items:flex-start;gap:14px}',
            '.memp .hooks-head-text{flex:1;min-width:0}',
            '.memp .hooks-head-title{font-size:13px;font-weight:600;line-height:1.4}',
            '.memp .hooks-head-sub{font-size:11.5px;color:var(--dsw-alias-label-secondary);line-height:1.6;margin-top:3px}',
            '.memp .hooks-head-actions{display:flex;align-items:center;gap:8px;flex:none}',
            '.memp .hooks-settings{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:9px 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);font-size:12px}',
            '.memp .hook-list{display:flex;flex-direction:column;gap:10px}',
            '.memp .hook-card{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}',
            '.memp .hook-card.folded .hook-card-head{border-bottom:none}',
            '.memp .hook-caret{cursor:pointer;user-select:none;color:var(--dsw-alias-label-secondary);font-size:12px;width:14px;flex:none}',
            '.memp .hook-pill.ok{color:var(--dsw-alias-state-success-primary,#2a8);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2a8) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#2a8) 8%,transparent)}',
            '.memp .hook-filters{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:8px 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;font-size:12px}',
            '.memp .hook-filters label{display:flex;align-items:center;gap:5px;color:var(--dsw-alias-label-secondary)}',
            '.memp .hook-trial-raw{margin:5px 0 0;padding:6px 8px;border-radius:6px;background:var(--dsw-alias-bg-layer-2);font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:11px;white-space:pre-wrap;word-break:break-all}',
            '.memp .hook-trial-close{margin-left:auto}',
            '.memp .hook-card-head{display:flex;align-items:center;gap:10px;padding:10px 12px;border-bottom:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap}',
            '.memp .hook-card-title{display:flex;align-items:center;gap:7px;flex:1;min-width:0;flex-wrap:wrap}',
            '.memp .hook-name{font-size:12.5px;font-weight:600}',
            '.memp .hook-pill{font-size:10px;line-height:1.7;padding:0 7px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);white-space:nowrap}',
            '.memp .hook-pill.warn{color:var(--dsw-alias-state-warning-primary,#c80);border-color:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#c80) 45%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#c80) 8%,transparent)}',
            '.memp .hook-card-actions{display:flex;align-items:center;gap:4px;flex:none;flex-wrap:wrap}',
            '.memp .linkbtn.danger:hover{color:var(--dsw-alias-state-error-primary,#d33)}',
            '.memp .hook-card-meta{padding:7px 12px;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary);border-bottom:1px solid var(--dsw-alias-border-l1)}',
            '.memp .hook-code-preview{margin:0;padding:10px 12px;font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:11px;line-height:1.55;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1);max-height:190px;overflow:auto;white-space:pre}',
            '.memp .hook-edit{padding:10px 12px;display:flex;flex-direction:column;gap:8px}',
            '.memp .hook-edit-head{display:flex;align-items:baseline;gap:8px}',
            '.memp .hook-edit-title{font-size:12.5px;font-weight:600}',
            '.memp .hook-edit-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap}',
            '.memp .hook-edit-hint{font-size:11px;color:var(--dsw-alias-label-secondary);line-height:1.5}',
            '.memp .hook-edit-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
            '.memp .hook-code{width:100%;box-sizing:border-box;min-height:190px;resize:vertical;padding:10px 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-family:var(--ds-font-family-code,ui-monospace,monospace);font-size:11.5px;line-height:1.6;tab-size:2}',
            '.memp .hook-code:focus{border-color:var(--dsw-alias-state-business-primary,#4176e6);outline:none}',
            '.memp .hook-trial{padding:9px 12px;border-top:1px solid var(--dsw-alias-border-l1);display:flex;flex-direction:column;gap:6px;background:var(--dsw-alias-bg-layer-1)}',
            '.memp .hook-trial input[type=text]{width:100%;box-sizing:border-box}',
            '.memp .hook-trial-result{font-size:11.5px;line-height:1.55;padding:5px 8px;border-radius:8px;word-break:break-word}',
            '.memp .hook-trial-result.ok{background:color-mix(in srgb,var(--dsw-alias-state-success-primary,#1a7f37) 10%,transparent);color:var(--dsw-alias-state-success-primary,#1a7f37)}',
            '.memp .hook-trial-result.rej{background:color-mix(in srgb,var(--dsw-alias-state-warning-primary,#c80) 12%,transparent);color:var(--dsw-alias-state-warning-primary,#c80)}',
            '.memp .hook-trial-result.err{background:color-mix(in srgb,var(--dsw-alias-state-error-primary,#d33) 10%,transparent);color:var(--dsw-alias-state-error-primary,#d33)}',
        ].join('');
        async function api(method, body) {
            const res = await fetch(`${API}/${method}`, {
                method: body === undefined ? 'GET' : 'POST',
                headers: body === undefined ? undefined : { 'content-type': 'application/json' },
                body: body === undefined ? undefined : JSON.stringify(body),
            });
            let wire;
            try {
                wire = await res.json();
            }
            catch {
                throw new Error(`memory api: bad response (${res.status})`);
            }
            if (!wire || wire.ok !== true)
                throw new Error((wire && wire.error && wire.error.message) || `memory api: ${method} failed`);
            return wire.value;
        }
        function fmtTime(ts) {
            if (!ts)
                return '—';
            const d = new Date(ts);
            const pad = (n) => String(n).padStart(2, '0');
            return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
        }
        function grantPermissionText(permissions) {
            return (Array.isArray(permissions) ? permissions : [])
                .map((permission) => (permission === 'write' ? '可写' : '只读'))
                .join(' / ');
        }
        function expiryText(ts) {
            if (!ts)
                return '永不过期';
            const diff = Number(ts) - Date.now();
            const abs = Math.abs(diff);
            const days = Math.floor(abs / 86400000);
            const hours = Math.floor((abs % 86400000) / 3600000);
            const span = days > 0 ? `${days} 天${hours > 0 ? ` ${hours} 小时` : ''}` : `${Math.max(1, hours)} 小时`;
            return diff >= 0 ? `还剩 ${span}` : `已过期 ${span}`;
        }
        function isExpired(rec) {
            return rec && rec.expiredAt !== null && rec.expiredAt !== undefined && Number(rec.expiredAt) < Date.now();
        }
        const SESSION_SHORT_ID_CHARS = 16;
        function sessionShortId(sessionId) {
            return String(sessionId === null || sessionId === undefined ? '' : sessionId).slice(0, SESSION_SHORT_ID_CHARS);
        }
        function scopeTypePrefix(scope) {
            if (scope === 'global')
                return 'global:';
            const value = String(scope);
            if (value.startsWith('project:'))
                return 'project:';
            if (value.startsWith('session:'))
                return 'session:';
            return 'custom:';
        }
        function scopeDefaultName(scope) {
            if (scope === 'global')
                return '全局';
            const value = String(scope);
            if (value.startsWith('project:'))
                return value.slice('project:'.length);
            if (value.startsWith('session:'))
                return sessionShortId(value.slice('session:'.length));
            return value;
        }
        function scopeDisplayName(scope, humanName) {
            const name = typeof humanName === 'string' && humanName.length > 0 ? humanName : scopeDefaultName(scope);
            return `${scopeTypePrefix(scope)}${name}`;
        }
        function scopeLabel(scope, labels) {
            const mapped = labels && labels[scope];
            if (typeof mapped === 'string' && mapped.length > 0)
                return mapped;
            return scopeDisplayName(scope);
        }
        function scopeTitle(scope, label) {
            const key = String(scope === null || scope === undefined ? '' : scope);
            const name = typeof label === 'string' && label !== '' ? label : scopeDisplayName(scope);
            return key === '' || key === name ? key : `${name} → ${key}`;
        }
        function compactScopeLabel(label, max = 34) {
            const text = String(label === null || label === undefined ? '' : label);
            if (text.length <= max)
                return text;
            const sep = text.indexOf(':');
            const prefix = sep >= 0 ? text.slice(0, sep + 1) : '';
            const body = sep >= 0 ? text.slice(sep + 1) : text;
            const parts = body.split('/').filter((part) => part !== '');
            if (parts.length >= 2)
                return `${prefix}…/${parts.slice(-2).join('/')}`;
            const room = Math.max(1, max - prefix.length - 1);
            return `${prefix}${body.slice(0, room)}…`;
        }
        const KIND_ORDER = ['fact', 'decision', 'preference', 'procedure', 'note', 'rule', 'state', 'profile', 'reflection'];
        const KIND_META = {
            fact: { label: '事实', color: '#5B8DEF' },
            decision: { label: '决策', color: '#D99A2B' },
            preference: { label: '偏好', color: '#D868A8' },
            procedure: { label: '流程', color: '#3FAE7A' },
            note: { label: '笔记', color: '#7C8AA0' },
            rule: { label: '规则', color: '#9B6BE0' },
            state: { label: '状态', color: '#4AA3B8' },
        };
        function kindMeta(kind) {
            return KIND_META[kind] || { label: String(kind), color: '#8B93A7' };
        }
        function kindRank(kind) {
            const index = KIND_ORDER.indexOf(kind);
            return index < 0 ? KIND_ORDER.length : index;
        }
        function scopeRank(scope) {
            if (scope === 'global')
                return 0;
            if (scope.startsWith('project:'))
                return 1;
            if (scope.startsWith('session:'))
                return 2;
            return 3;
        }
        function scopeGlyph(scope) {
            if (scope === 'global')
                return '全';
            if (scope.startsWith('project:'))
                return '项';
            if (scope.startsWith('session:'))
                return '会';
            return '自';
        }
        function shortTime(ts) {
            if (!ts)
                return '';
            const date = new Date(ts);
            const pad = (n) => String(n).padStart(2, '0');
            const now = new Date();
            if (date.toDateString() === now.toDateString())
                return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
            return `${date.getMonth() + 1}/${date.getDate()}`;
        }
        function excerpt(text, limit = 64) {
            const flat = String(text ?? '').replace(/\s+/g, ' ').trim();
            return flat.length > limit ? `${flat.slice(0, limit)}…` : flat;
        }
        const TREE_METRICS = {
            rootW: 100, rootH: 48,
            scopeW: 202, scopeH: 42,
            kindW: 128, kindH: 30,
            recordW: 236, recordH: 56,
            padX: 26, padY: 24,
            colGap: 54, leafGap: 8, groupGap: 16,
            arcRoom: 104,
        };
        function buildMemoryTree(records, options = {}) {
            const M = TREE_METRICS;
            const labels = options.labels || {};
            const collapsed = options.collapsed instanceof Set ? options.collapsed : new Set(options.collapsed || []);
            const activeKinds = options.activeKinds instanceof Set ? options.activeKinds : new Set(KIND_ORDER);
            const scopeFilter = typeof options.scopeFilter === 'string' ? options.scopeFilter : '';
            const query = String(options.query ?? '').trim().toLowerCase();
            const byScope = new Map();
            for (const rec of records) {
                if (!activeKinds.has(rec.kind))
                    continue;
                if (scopeFilter !== '' && rec.scope !== scopeFilter)
                    continue;
                let kinds = byScope.get(rec.scope);
                if (kinds === undefined) {
                    kinds = new Map();
                    byScope.set(rec.scope, kinds);
                }
                let list = kinds.get(rec.kind);
                if (list === undefined) {
                    list = [];
                    kinds.set(rec.kind, list);
                }
                list.push(rec);
            }
            const scopeGroups = [];
            for (const [scope, kindMap] of byScope) {
                const kinds = [];
                for (const [kind, list] of kindMap) {
                    kinds.push({ kind, records: list.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)) });
                }
                kinds.sort((a, b) => kindRank(a.kind) - kindRank(b.kind) || String(a.kind).localeCompare(String(b.kind)));
                let count = 0;
                for (const entry of kinds)
                    count += entry.records.length;
                scopeGroups.push({ scope, label: scopeLabel(scope, labels), kinds, count });
            }
            scopeGroups.sort((a, b) => scopeRank(a.scope) - scopeRank(b.scope) || a.label.localeCompare(b.label, 'zh'));
            const scopeKey = (scope) => `scope:${scope}`;
            const kindKey = (scope, kind) => `kind:${scope}|${kind}`;
            const recordKey = (id) => `record:${id}`;
            const scopeBlocks = scopeGroups.map((group) => {
                const collapsedScope = collapsed.has(scopeKey(group.scope));
                const kindBlocks = collapsedScope ? [] : group.kinds.map((entry) => {
                    const collapsedKind = collapsed.has(kindKey(group.scope, entry.kind));
                    const recordsHeight = entry.records.length * M.recordH
                        + Math.max(0, entry.records.length - 1) * M.leafGap;
                    return {
                        ...entry,
                        collapsed: collapsedKind,
                        height: collapsedKind ? M.kindH : Math.max(M.kindH, recordsHeight),
                    };
                });
                let body = 0;
                for (const entry of kindBlocks)
                    body += entry.height;
                const height = collapsedScope
                    ? M.scopeH
                    : Math.max(M.scopeH, body + Math.max(0, kindBlocks.length - 1) * M.groupGap);
                return { ...group, collapsed: collapsedScope, kindBlocks, height };
            });
            let scopesHeight = 0;
            for (const block of scopeBlocks)
                scopesHeight += block.height;
            if (scopeBlocks.length > 1)
                scopesHeight += (scopeBlocks.length - 1) * M.groupGap;
            const contentHeight = Math.max(M.rootH, scopesHeight);
            const nodes = [];
            const nodeByKey = new Map();
            const recordNode = new Map();
            const edges = [];
            const corrections = [];
            const addNode = (node) => { nodes.push(node); nodeByKey.set(node.key, node); };
            const rootX = M.padX;
            const rootY = M.padY + (contentHeight - M.rootH) / 2;
            const scopeX = rootX + M.rootW + M.colGap;
            const kindX = scopeX + M.scopeW + M.colGap;
            const recordX = kindX + M.kindW + M.colGap;
            let visibleRecords = 0;
            addNode({
                key: 'root', type: 'root',
                x: rootX, y: rootY, w: M.rootW, h: M.rootH,
                count: scopeGroups.reduce((sum, group) => sum + group.count, 0),
            });
            let top = M.padY;
            for (const scope of scopeBlocks) {
                const sKey = scopeKey(scope.scope);
                addNode({
                    key: sKey, type: 'scope',
                    x: scopeX, y: top + (scope.height - M.scopeH) / 2, w: M.scopeW, h: M.scopeH,
                    scope: scope.scope, label: scope.label, count: scope.count, collapsed: scope.collapsed,
                });
                edges.push({ key: `root>${sKey}`, type: 'tree', fromKey: 'root', toKey: sKey, toType: 'scope', toId: scope.scope });
                let kindTop = top;
                for (const entry of scope.kindBlocks) {
                    const kKey = kindKey(scope.scope, entry.kind);
                    addNode({
                        key: kKey, type: 'kind',
                        x: kindX, y: kindTop + (entry.height - M.kindH) / 2, w: M.kindW, h: M.kindH,
                        scope: scope.scope, kind: entry.kind, count: entry.records.length, collapsed: entry.collapsed,
                    });
                    edges.push({
                        key: `${sKey}>${kKey}`, type: 'tree',
                        fromKey: sKey, toKey: kKey, toType: 'kind', toId: `${scope.scope}|${entry.kind}`,
                    });
                    if (!entry.collapsed) {
                        const recordsHeight = entry.records.length * M.recordH
                            + Math.max(0, entry.records.length - 1) * M.leafGap;
                        const recordTop = kindTop + (entry.height - recordsHeight) / 2;
                        entry.records.forEach((rec, index) => {
                            const rKey = recordKey(rec.id);
                            const y = recordTop + index * (M.recordH + M.leafGap);
                            addNode({
                                key: rKey, type: 'record',
                                x: recordX, y, w: M.recordW, h: M.recordH,
                                scope: rec.scope, kind: rec.kind, rec,
                            });
                            recordNode.set(rec.id, rKey);
                            edges.push({ key: `${kKey}>${rKey}`, type: 'tree', fromKey: kKey, toKey: rKey, toType: 'record', toId: rec.id });
                            visibleRecords += 1;
                        });
                    }
                    kindTop += entry.height + M.groupGap;
                }
                top += scope.height + M.groupGap;
            }
            for (const node of nodes) {
                if (node.type !== 'record')
                    continue;
                const rec = node.rec;
                const oldKey = rec.supersedes ? recordNode.get(rec.supersedes) : undefined;
                if (oldKey === undefined)
                    continue;
                corrections.push({
                    key: `corr:${rec.id}>${rec.supersedes}`,
                    fromKey: node.key, toKey: oldKey, fromId: rec.id, toId: rec.supersedes,
                });
            }
            const matches = new Set();
            if (query !== '') {
                for (const node of nodes) {
                    if (node.type !== 'record')
                        continue;
                    const rec = node.rec;
                    const haystack = [
                        rec.content, rec.kind, kindMeta(rec.kind).label,
                        (rec.tags || []).join(' '), node.scope, scopeLabel(node.scope, labels),
                    ].join(' ').toLowerCase();
                    if (haystack.includes(query))
                        matches.add(rec.id);
                }
            }
            const visibleKinds = new Set();
            for (const group of scopeGroups)
                for (const entry of group.kinds)
                    visibleKinds.add(entry.kind);
            const width = recordX + M.recordW + M.padX + M.arcRoom;
            const height = M.padY * 2 + contentHeight;
            return {
                nodes, edges, corrections, nodeByKey, recordNode, matches,
                width, height,
                counts: {
                    records: visibleRecords,
                    scopes: scopeGroups.length,
                    kinds: visibleKinds.size,
                    corrections: corrections.length,
                },
            };
        }
        function treeEdgePath(from, to) {
            const x1 = from.x + from.w;
            const y1 = from.y + from.h / 2;
            const x2 = to.x;
            const y2 = to.y + to.h / 2;
            const bend = Math.max(18, Math.abs(x2 - x1) * 0.48);
            return `M${x1},${y1} C${x1 + bend},${y1} ${x2 - bend},${y2} ${x2},${y2}`;
        }
        function treeCorrectionPath(from, to) {
            const x1 = from.x + from.w;
            const y1 = from.y + from.h / 2;
            const x2 = to.x + to.w;
            const y2 = to.y + to.h / 2;
            const bend = 34 + Math.min(66, Math.abs(y2 - y1) * 0.09);
            return `M${x1},${y1} C${x1 + bend},${y1} ${x2 + bend},${y2} ${x2},${y2}`;
        }
        function KindDot({ kind }) {
            return h('span', {
                className: 'tdot',
                style: { '--k': kindMeta(kind).color },
                'aria-hidden': 'true',
            });
        }
        function RecordCard({ rec, vectorOn, labels, onSaved, onDeleted, focus = false, score = null, onUnblock = null }) {
            const [expanded, setExpanded] = React.useState(false);
            const [editing, setEditing] = React.useState(false);
            const [content, setContent] = React.useState(rec.content);
            const [kind, setKind] = React.useState(rec.kind);
            const [tags, setTags] = React.useState(rec.tags.join(', '));
            const [triggers, setTriggers] = React.useState((rec.triggers ?? []).join(', '));
            const [importance, setImportance] = React.useState(rec.importance);
            const [ttlDays, setTtlDays] = React.useState(rec.expiredAt ? Math.max(1, Math.round((Number(rec.expiredAt) - Date.now()) / 86400000)) : 7);
            const [ttlTouched, setTtlTouched] = React.useState(false);
            const [busy, setBusy] = React.useState(false);
            const [error, setError] = React.useState('');
            const [copied, setCopied] = React.useState(false);
            const cardRef = React.useRef(null);
            React.useEffect(() => {
                if (!focus)
                    return undefined;
                setExpanded(true);
                const node = cardRef.current;
                if (node === null || typeof node.scrollIntoView !== 'function')
                    return undefined;
                const timer = setTimeout(() => {
                    try {
                        node.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    }
                    catch (error) { noteClientError('client', error); }
                }, 60);
                return () => clearTimeout(timer);
            }, [focus]);
            const copyId = () => {
                try {
                    if (navigator?.clipboard?.writeText)
                        void navigator.clipboard.writeText(rec.id);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1200);
                }
                catch (error) { noteClientError('client', error); }
            };
            const open = expanded || editing;
            const toggle = () => { if (!editing)
                setExpanded((v) => !v); };
            const save = async () => {
                setBusy(true);
                setError('');
                try {
                    await api('update', {
                        id: rec.id,
                        content,
                        kind,
                        importance: Number(importance) || 0,
                        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
                        ...(kind === 'procedure' ? { triggers: triggers.split(',').map((t) => t.trim()).filter(Boolean) } : {}),
                        ...(kind === 'state' && ttlTouched
                            ? { ttlMs: Math.max(1, Number(ttlDays) || 7) * 86400000 }
                            : (rec.expiredAt ? { expiresAt: Number(rec.expiredAt) } : {})),
                    });
                    setEditing(false);
                    onSaved();
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                finally {
                    setBusy(false);
                }
            };
            const del = async () => {
                if (!window.confirm('删除这条记忆？\n0.33.0 起删除是软删（墓碑），30 天内可在面板恢复；到期才物理清理。'))
                    return;
                setBusy(true);
                setError('');
                try {
                    await api('delete', { id: rec.id });
                    onDeleted();
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                finally {
                    setBusy(false);
                }
            };
            const restore = async () => {
                setBusy(true);
                setError('');
                try {
                    await api('restore', { id: rec.id });
                    onSaved && onSaved();
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                finally {
                    setBusy(false);
                }
            };
            const cancelEdit = () => {
                setEditing(false);
                setContent(rec.content);
                setKind(rec.kind);
                setTags(rec.tags.join(', '));
                setImportance(rec.importance);
                setTriggers((rec.triggers ?? []).join(', '));
                setTtlDays(rec.expiredAt ? Math.max(1, Math.round((Number(rec.expiredAt) - Date.now()) / 86400000)) : 7);
            };
            return h('div', { className: 'rec' + (focus ? ' focus' : ''), ref: cardRef }, h('div', {
                className: 'rec-head',
                role: 'button',
                tabIndex: 0,
                'aria-expanded': open,
                title: open ? '收起' : '展开查看完整内容',
                onClick: toggle,
                onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggle();
                    }
                },
            }, h('span', { className: open ? 'chev open' : 'chev' }, '▶'), h('span', {
                className: 'badge scope',
                title: scopeTitle(rec.scope, scopeLabel(rec.scope, labels)),
            }, compactScopeLabel(scopeLabel(rec.scope, labels))), h('span', { className: 'badge' }, rec.kind), score !== null && score !== undefined && Number.isFinite(Number(score))
                ? h('span', {
                    className: 'badge score',
                    title: '检索得分 = 向量/词法命中 × 重要度 × 时效 × 访问次数；只用于结果排序，可能大于 1',
                }, `得分 ${Number(score).toFixed(2)}`)
                : null, rec.supersedes
                ? h('span', {
                    className: 'badge corrected',
                    title: `修正版:它覆盖了旧记录 #${rec.supersedes}（旧记录仍可检索，只是排序降权）`,
                }, `修正自 ${rec.supersedes.slice(0, 8)}`)
                : null, rec.supersededBy
                ? h('span', {
                    className: 'badge',
                    title: `已被 #${rec.supersededBy} 修正（旧记录仍可检索，只是排序降权）`,
                }, '已被修正')
                : null, isExpired(rec)
                ? h('span', {
                    className: 'badge expired',
                    title: `过期于 ${fmtTime(rec.expiredAt)}；默认检索/摘要/召回会隐藏，memory_get 仍可取`,
                }, '已过期')
                : null, !rec.embedded && vectorOn ? h('span', { className: 'pending', title: '待嵌入:向量服务就绪后会自动补上' }, '待嵌入') : null, rec.blocked
                ? h('span', {
                    className: 'badge',
                    title: rec.blockedLevel === 'workspace'
                        ? '工作区级屏蔽：这个工作区的所有会话都不会检索 / 注入它；解除后立刻复原'
                        : '会话级屏蔽：只有本会话不会检索 / 注入它；解除后立刻复原',
                }, rec.blockedLevel === 'workspace' ? '已屏蔽 · 工作区级' : '已屏蔽 · 会话级')
                : null, h('span', { className: 'time', title: `更新于 ${fmtTime(rec.updatedAt)}` }, fmtTime(rec.updatedAt))), !open ? h('div', { className: 'preview' }, rec.content) : null, open
                ? h('div', { className: 'rec-body' }, editing
                    ? h('div', null, h('textarea', { rows: 4, value: content, onChange: (e) => setContent(e.target.value) }), h('div', { className: 'editrow' }, h(Dropdown, {
                        items: ['fact', 'decision', 'preference', 'procedure', 'note', 'rule', 'state'].map((k) => ({ value: k, label: k })),
                        value: kind,
                        disabled: busy,
                        onChange: (next) => setKind(next),
                    }), h('input', { type: 'text', style: { width: 170 }, value: tags, placeholder: '标签, 逗号分隔', onChange: (e) => setTags(e.target.value) }), kind === 'procedure'
                        ? h('input', { type: 'text', style: { width: 170 }, value: triggers, placeholder: '触发词(工具名/关键词)', onChange: (e) => setTriggers(e.target.value) })
                        : null, h('label', null, '重要度 ', h('input', { type: 'number', min: 0, max: 1, step: 0.1, value: importance, onChange: (e) => setImportance(e.target.value) })), kind === 'state'
                        ? h('label', null, '有效期(天) ', h('input', { type: 'number', min: 1, max: 365, step: 1, value: ttlDays, onChange: (e) => { setTtlTouched(true); setTtlDays(e.target.value); } }))
                        : null), h('div', { className: 'acts' }, h('button', { disabled: busy, onClick: save }, busy ? '保存中…' : '保存修正版'), h('button', { disabled: busy, onClick: cancelEdit }, '取消')), h('div', { className: 'hint' }, '保存会新建一条修正版（supersedes 当前记录），旧记录保留；记录页默认隐藏已被修正的旧版本。'))
                    : h('div', null, h('div', { className: 'content' }, rec.content), h('div', { className: 'meta' }, h('span', { className: 'meta-label' }, 'id'), h('code', { className: 'meta-id', title: '点击复制完整 id', onClick: copyId }, rec.id), copied ? h('span', { className: 'meta-done' }, '已复制') : null), h('div', { className: 'tags' }, rec.tombstoned ? h('span', { className: 'tag', key: 'tombstoned', title: rec.tombstoneExpiresAt ? `恢复截止 ${fmtTime(rec.tombstoneExpiresAt)}` : '可恢复' }, '已删除（可恢复）') : null, rec.invalidated ? h('span', { className: 'tag', key: 'invalidated', title: rec.validUntil ? `失效于 ${fmtTime(rec.validUntil)}` : '已失效' }, '已失效') : null, rec.dormant ? h('span', { className: 'tag', key: 'dormant' }, '休眠') : null, rec.conflictWith && rec.conflictWith.length > 0 ? h('span', { className: 'tag', key: 'conflict', title: `与 ${rec.conflictWith.length} 条记忆冲突（置信度 ${(Number(rec.conflictConfidence) || 0).toFixed(2)}）` }, '冲突') : null, rec.quarantined ? h('span', { className: 'tag', key: 'quarantined', title: `可疑写入已隔离${Array.isArray(rec.quarantineReasons) && rec.quarantineReasons.length > 0 ? '：' + rec.quarantineReasons.join(' / ') : ''}` }, '隔离待复核') : null, rec.generation > 1 ? h('span', { className: 'tag', key: 'gen' }, `第 ${rec.generation} 版`) : null), (rec.stability !== null && rec.stability !== undefined) || (rec.utility !== null && rec.utility !== undefined)
                        ? h('div', { className: 'meta' }, h('span', { className: 'meta-label' }, '强度'), h('span', null, `稳定 ${rec.stability !== null && rec.stability !== undefined ? Number(rec.stability).toFixed(1) : '-'} 天 · 效用 ${rec.utility !== null && rec.utility !== undefined ? Number(rec.utility).toFixed(2) : '-'} · 取用 ${rec.useCount ?? 0} 次`))
                        : null, rec.tags && rec.tags.length > 0
                        ? h('div', { className: 'tags' }, rec.tags.map((tag) => h('span', { className: 'tag', key: tag }, tag)))
                        : null, rec.triggers && rec.triggers.length > 0
                        ? h('div', { className: 'tags' }, h('span', { className: 'meta-label' }, '触发'), rec.triggers.map((trigger) => h('span', { className: 'tag', key: trigger }, trigger)))
                        : null, rec.expiredAt
                        ? h('div', { className: 'meta' }, h('span', { className: 'meta-label' }, '过期'), h('span', { className: isExpired(rec) ? 'meta-done' : '' }, `${fmtTime(rec.expiredAt)}（${expiryText(rec.expiredAt)}）`))
                        : null))
                : null, error ? h('div', { className: 'err' }, error) : null, open && !editing
                ? h('div', { className: 'acts' }, rec.tombstoned
                    ? h('button', { disabled: busy, onClick: restore }, busy ? '…' : '恢复这条记忆')
                    : h('button', { onClick: () => setEditing(true) }, '编辑'), typeof onUnblock === 'function' && rec.blocked
                    ? h('button', {
                        className: 'linkbtn',
                        disabled: busy,
                        title: '解除屏蔽：这条记忆立刻重新参与检索与注入（正文一字不改）',
                        onClick: async () => {
                            setBusy(true);
                            setError('');
                            try {
                                await onUnblock(rec);
                            }
                            catch (e) {
                                setError(String(e.message || e));
                            }
                            finally {
                                setBusy(false);
                            }
                        },
                    }, '解除屏蔽')
                    : null, rec.tombstoned
                    ? null
                    : h('button', { disabled: busy, onClick: del }, busy ? '…' : '删除'), rec.quarantined
                    ? h('button', {
                        disabled: busy,
                        onClick: async () => {
                            setBusy(true);
                            setError('');
                            try {
                                await api('quarantine/release', { id: rec.id });
                                onSaved && onSaved();
                            }
                            catch (e) {
                                setError(String(e.message || e));
                            }
                            finally {
                                setBusy(false);
                            }
                        },
                    }, '解除隔离')
                    : null)
                : null);
        }
        function TreeRecordNode({ node, selected, related, miss, match, onSelect, onHover }) {
            const rec = node.rec;
            const meta = kindMeta(rec.kind);
            const classes = ['tree-node', 'record'];
            if (selected)
                classes.push('selected');
            if (related)
                classes.push('related');
            if (miss)
                classes.push('miss');
            if (match)
                classes.push('match');
            if (rec.tombstoned)
                classes.push('st-tombstoned');
            if (rec.invalidated)
                classes.push('st-invalid');
            if (rec.dormant)
                classes.push('st-dormant');
            if (Array.isArray(rec.conflictWith) && rec.conflictWith.length > 0)
                classes.push('st-conflict');
            if (rec.quarantined)
                classes.push('st-quarantined');
            const pick = () => onSelect(rec.id);
            return h('div', {
                className: classes.join(' '),
                style: { left: node.x, top: node.y, width: node.w, height: node.h, '--k': meta.color },
                title: rec.content,
                role: 'button',
                tabIndex: 0,
                'aria-pressed': Boolean(selected),
                onClick: pick,
                onKeyDown: (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        pick();
                    }
                },
                onMouseEnter: () => onHover(rec.id),
                onMouseLeave: () => onHover(null),
                onFocus: () => onHover(rec.id),
                onBlur: () => onHover(null),
            }, h('div', { className: 'tn-head' }, h(KindDot, { kind: rec.kind }), h('span', { className: 'tn-kind' }, meta.label), rec.supersedes
                ? h('span', { className: 'tn-badge corr', title: `这条记录修正了旧记录 #${rec.supersedes}` }, '修正版')
                : null, rec.supersededBy
                ? h('span', { className: 'tn-badge old', title: `已被 #${rec.supersededBy} 修正` }, '已修正')
                : null, isExpired(rec)
                ? h('span', { className: 'tn-badge expired', title: `过期于 ${fmtTime(rec.expiredAt)}` }, '已过期')
                : null, rec.tombstoned
                ? h('span', { className: 'tn-badge st-tomb', title: rec.tombstoneExpiresAt ? `恢复截止 ${fmtTime(rec.tombstoneExpiresAt)}` : '可恢复' }, '已删除')
                : null, rec.invalidated
                ? h('span', { className: 'tn-badge st-invalid', title: rec.validUntil ? `失效于 ${fmtTime(rec.validUntil)}` : '已失效' }, '已失效')
                : null, rec.dormant
                ? h('span', { className: 'tn-badge st-dormant', title: '长期未访问，默认不进摘要/召回' }, '休眠')
                : null, Array.isArray(rec.conflictWith) && rec.conflictWith.length > 0
                ? h('span', { className: 'tn-badge st-conflict', title: `与 ${rec.conflictWith.length} 条记忆冲突，置信度 ${(Number(rec.conflictConfidence) || 0).toFixed(2)}` }, '冲突')
                : null, rec.quarantined
                ? h('span', { className: 'tn-badge st-quarantined', title: rec.quarantineReasons && rec.quarantineReasons.length > 0 ? rec.quarantineReasons.join(' / ') : '可疑写入，待人工复核' }, '隔离')
                : null, (() => {
                const level = strengthLevel(rec);
                if (level === 0 && !(Number(rec.utility) > 0))
                    return null;
                return h('span', {
                    className: 'tn-strength',
                    title: `稳定 ${Number.isFinite(Number(rec.stability)) ? Number(rec.stability).toFixed(1) : '-'} 天 · 效用 ${Number.isFinite(Number(rec.utility)) ? Number(rec.utility).toFixed(2) : '-'} · 取用 ${rec.useCount ?? 0} 次`,
                }, h('i', { className: level >= 1 ? 'on' : '' }), h('i', { className: level >= 2 ? 'on' : '' }), h('i', { className: level >= 3 ? 'on' : '' }), Number(rec.utility) > 0 ? h('i', { className: 'on', style: { background: '#059669', opacity: 1 } }) : null);
            })(), h('span', { className: 'tn-time' }, shortTime(rec.updatedAt))), h('div', { className: 'tn-content' }, rec.content));
        }
        function TreeScopeNode({ node, onToggle }) {
            return h('div', {
                className: 'tree-node scope' + (node.collapsed ? ' collapsed' : ''),
                style: { left: node.x, top: node.y, width: node.w, height: node.h },
                role: 'button',
                tabIndex: 0,
                'aria-expanded': !node.collapsed,
                title: `${scopeTitle(node.scope, node.label)} · 点击${node.collapsed ? '展开' : '折叠'}`,
                onClick: () => onToggle(node.scope),
                onKeyDown: (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onToggle(node.scope);
                    }
                },
            }, h('span', { className: 'tn-ico' }, scopeGlyph(node.scope)), h('span', { className: 'tn-scope' }, node.label), h('span', { className: 'tn-count' }, String(node.count)), h('span', { className: 'tn-caret' }, node.collapsed ? '▸' : '▾'));
        }
        function TreeKindNode({ node, onToggle }) {
            const meta = kindMeta(node.kind);
            return h('div', {
                className: 'tree-node kind' + (node.collapsed ? ' collapsed' : ''),
                style: { left: node.x, top: node.y, width: node.w, height: node.h, '--k': meta.color },
                role: 'button',
                tabIndex: 0,
                'aria-expanded': !node.collapsed,
                title: `${node.kind} · ${meta.label} · 点击${node.collapsed ? '展开' : '折叠'}`,
                onClick: () => onToggle(node.scope, node.kind),
                onKeyDown: (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onToggle(node.scope, node.kind);
                    }
                },
            }, h('span', { className: 'tdot' }), h('span', { className: 'tn-name' }, meta.label), h('span', { className: 'tn-count' }, String(node.count)), h('span', { className: 'tn-caret' }, node.collapsed ? '▸' : '▾'));
        }
        function TreeRootNode({ node }) {
            return h('div', {
                className: 'tree-node root',
                style: { left: node.x, top: node.y, width: node.w, height: node.h },
                title: '所有作用域的记忆',
            }, h('span', { className: 'root-icon' }, h(NavLineIcon, { size: 19 })), h('span', null, h('b', null, '记忆系统'), h('span', null, `${node.count} 条`)));
        }
        function TreeDetail({ rec, labels, byId, onClose, onJump }) {
            const [copied, setCopied] = React.useState(false);
            const meta = kindMeta(rec.kind);
            const older = rec.supersedes ? byId.get(rec.supersedes) : undefined;
            const newer = rec.supersededBy ? byId.get(rec.supersededBy) : undefined;
            const copyId = () => {
                try {
                    if (navigator?.clipboard?.writeText)
                        void navigator.clipboard.writeText(rec.id);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1200);
                }
                catch (error) { noteClientError('client', error); }
            };
            return h('aside', { className: 'tree-detail', 'aria-label': '记忆详情' }, h('div', { className: 'td-head' }, h(KindDot, { kind: rec.kind }), h('span', { className: 'td-title' }, meta.label), h('span', { className: 'tn-count' }, rec.kind), h('button', { className: 'td-close', title: '关闭详情', onClick: onClose }, '×')), h('div', { className: 'td-scope' }, h('span', { className: 'tn-ico' }, scopeGlyph(rec.scope)), h('span', { className: 'tn-scope' }, scopeLabel(rec.scope, labels))), h('div', { className: 'td-content' }, rec.content), rec.tags && rec.tags.length > 0
                ? h('div', { className: 'td-tags' }, rec.tags.map((tag) => h('span', { className: 'tag', key: tag }, tag)))
                : null, rec.triggers && rec.triggers.length > 0
                ? h('div', { className: 'td-tags' }, h('span', { className: 'meta-label' }, '触发'), rec.triggers.map((trigger) => h('span', { className: 'tag', key: trigger }, trigger)))
                : null, h('div', { className: 'td-meta' }, h('div', { className: 'rowline' }, h('span', null, '重要度'), h('span', { className: 'td-impbar' }, h('i', { style: { width: `${Math.round((Number(rec.importance) || 0) * 100)}%` } })), h('span', null, `${Math.round((Number(rec.importance) || 0) * 100)}%`)), h('div', { className: 'rowline' }, h('span', null, '创建'), h('b', null, fmtTime(rec.createdAt))), h('div', { className: 'rowline' }, h('span', null, '更新'), h('b', null, fmtTime(rec.updatedAt))), rec.expiredAt
                ? h('div', { className: 'rowline' }, h('span', null, '过期'), h('b', null, `${fmtTime(rec.expiredAt)}（${expiryText(rec.expiredAt)}）`), isExpired(rec) ? h('span', { className: 'tn-badge expired' }, '已过期') : null)
                : null, h('div', { className: 'rowline' }, h('span', null, 'id'), h('code', { className: 'td-id', title: '点击复制完整 id', onClick: copyId }, rec.id), copied ? h('span', { className: 'meta-done' }, '已复制') : null)), h('div', { className: 'td-rel' }, h('span', { className: 'td-rel-label' }, '修正关系'), older
                ? h('button', { className: 'td-rel-btn', title: `跳转到被修正的旧记录 #${older.id}`, onClick: () => onJump(older.id) }, h('span', { className: 'td-rel-dir' }, '修正自'), h('span', { className: 'td-rel-text' }, excerpt(older.content)))
                : null, newer
                ? h('button', { className: 'td-rel-btn', title: `跳转到修正它的新记录 #${newer.id}`, onClick: () => onJump(newer.id) }, h('span', { className: 'td-rel-dir' }, '已被修正为'), h('span', { className: 'td-rel-text' }, excerpt(newer.content)))
                : null, !older && !newer ? h('span', { className: 'muted' }, '这条记忆没有修正关系。') : null, older && newer
                ? h('span', { className: 'muted' }, '这条记录处在一条修正链的中间。')
                : null));
        }
        function isIssueRecord(rec) {
            return Boolean(rec && (rec.tombstoned || rec.invalidated || rec.dormant || rec.quarantined || (Array.isArray(rec.conflictWith) && rec.conflictWith.length > 0)));
        }
        function strengthLevel(rec) {
            const stability = Number(rec && rec.stability);
            if (!Number.isFinite(stability) || stability <= 0)
                return 0;
            if (stability >= 30)
                return 3;
            if (stability >= 7)
                return 2;
            return 1;
        }
        const TREE_ZOOM_KEY = 'dsh-memory:tree-zoom';
        const TREE_ZOOM_MIN = 0.05;
        const TREE_ZOOM_MAX = 10;
        function loadTreeZoom() {
            try {
                const value = Number(window.localStorage.getItem(TREE_ZOOM_KEY));
                return Number.isFinite(value) && value >= TREE_ZOOM_MIN && value <= TREE_ZOOM_MAX ? value : 1;
            }
            catch {
                return 1;
            }
        }
        function clampTreeZoom(value) {
            if (!Number.isFinite(value))
                return 1;
            return Math.max(TREE_ZOOM_MIN, Math.min(TREE_ZOOM_MAX, Math.round(value * 1000) / 1000));
        }
        const KG_TYPE_META = {
            path: { label: '路径', color: '#2563eb' },
            url: { label: '网址', color: '#0ea5e9' },
            port: { label: '端口', color: '#d97706' },
            ip: { label: 'IP', color: '#7c3aed' },
            version: { label: '版本', color: '#059669' },
            date: { label: '日期', color: '#db2777' },
            arch: { label: '架构', color: '#0891b2' },
            os: { label: '系统', color: '#4f46e5' },
            tool: { label: '工具', color: '#ea580c' },
            tag: { label: '标签', color: '#65a30d' },
            identifier: { label: '标识符', color: '#0f766e' },
        };
        const KG_FORCE_CACHE = new Map();
        function kgCacheKey(nodes, edges, width, height) {
            let key = `${width}x${height}`;
            for (const node of nodes)
                key += `|${node.id}:${node.type || ''}:${node.count || 0}:${String(node.label || '').length}`;
            for (const edge of edges)
                key += `#${edge.a}>${edge.b}:${edge.status || ''}:${edge.confidence || 0}`;
            return key;
        }
        function kgCharWidth(ch) {
            return /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 8.6 : 6.4;
        }
        function kgTextWidth(text) {
            let width = 0;
            for (const ch of String(text))
                width += kgCharWidth(ch);
            return width;
        }
        function kgEllipsis(text, maxWidth) {
            const value = String(text);
            if (kgTextWidth(value) <= maxWidth)
                return value;
            let out = '';
            let width = 0;
            for (const ch of value) {
                if (width + kgCharWidth(ch) + 8 > maxWidth)
                    break;
                out += ch;
                width += kgCharWidth(ch);
            }
            return `${out}…`;
        }
        const KG_MAX_PER_GROUP = 8;
        const KG_MAX_CHIPS = 3;
        function kgStructuredLayout(input) {
            const centerWidth = Math.max(180, Math.min(300, 64 + kgTextWidth(input.centerLabel)));
            const centerHeight = 40;
            const centerX = 26 + centerWidth / 2;
            const groupX = 26 + centerWidth + 64;
            const cardX = groupX + 200;
            const headerHeight = 26;
            const cardHeight = 34;
            const chipHeight = 24;
            const rowGap = 8;
            const groupGap = 26;
            const topPad = 34;
            const rows = [];
            for (const group of input.groups) {
                const visible = group.expanded ? group.nodes : group.nodes.slice(0, KG_MAX_PER_GROUP);
                const columns = visible.length > KG_MAX_PER_GROUP ? 2 : 1;
                const cardWidths = visible.map((node) => Math.max(150, Math.min(340, 46 + kgTextWidth(node.label))));
                const chipWidths = visible.map((node) => Math.min(KG_MAX_CHIPS, (node.children ?? []).length) * 94);
                const columnWidth = Math.max(150, ...cardWidths, ...chipWidths);
                const perColumn = Math.ceil(visible.length / Math.max(1, columns));
                let columnHeights = new Array(columns).fill(0);
                visible.forEach((node, index) => {
                    const column = Math.floor(index / perColumn);
                    const hasChips = (node.children ?? []).length > 0;
                    columnHeights[column] += cardHeight + rowGap + (hasChips ? chipHeight + 4 : 0);
                });
                const height = headerHeight + Math.max(...columnHeights);
                rows.push({ group, visible, columns, perColumn, cardWidths, columnWidth, headerHeight, cardHeight, chipHeight, rowGap, height });
            }
            const contentHeight = topPad + rows.reduce((sum, row) => sum + row.height + groupGap, 0) - groupGap + 30;
            let maxRight = 0;
            for (const row of rows)
                maxRight = Math.max(maxRight, cardX + row.columns * (row.columnWidth + 18));
            const width = Math.max(1180, maxRight + 30);
            const height = Math.max(600, contentHeight);
            let y = topPad;
            const groups = [];
            for (const row of rows) {
                const entry = {
                    type: row.group.type,
                    label: row.group.label,
                    color: row.group.color,
                    count: row.group.nodes.length,
                    hidden: row.group.nodes.length - row.visible.length,
                    expanded: row.group.expanded === true,
                    x: groupX,
                    headerY: y + headerHeight / 2,
                    cards: [],
                };
                const cursors = new Array(row.columns).fill(y + headerHeight + 10);
                row.visible.forEach((node, index) => {
                    const column = Math.floor(index / row.perColumn);
                    const cardW = row.cardWidths[index] ?? row.columnWidth;
                    const cardY = cursors[column] + row.cardHeight / 2;
                    const children = (node.children ?? []).slice(0, KG_MAX_CHIPS);
                    const chips = children.map((child, chipIndex) => ({
                        node: child,
                        x: cardX + column * (row.columnWidth + 18) - cardW / 2 + 6 + chipIndex * 96,
                        y: cursors[column] + row.cardHeight + 6 + row.chipHeight / 2,
                        w: 88,
                        h: 22,
                    }));
                    entry.cards.push({ node, x: cardX + column * (row.columnWidth + 18), y: cardY, w: cardW, h: row.cardHeight, chips, hiddenChildren: Math.max(0, (node.children ?? []).length - children.length) });
                    cursors[column] += row.cardHeight + row.rowGap + (chips.length > 0 ? row.chipHeight + 4 : 0);
                });
                groups.push(entry);
                y += row.height + groupGap;
            }
            return {
                width,
                height,
                center: { x: centerX, y: height / 2, w: centerWidth, h: centerHeight },
                groupX,
                groups,
            };
        }
        function NetworkGraph({ nodes, edges, meta }) {
            const typeList = [];
            const typeCounts = new Map();
            for (const node of nodes) {
                if (!typeCounts.has(node.type))
                    typeList.push(node.type);
                typeCounts.set(node.type, (typeCounts.get(node.type) || 0) + 1);
            }
            const degree = new Map();
            const adjacency = new Map();
            for (const edge of edges) {
                degree.set(edge.a, (degree.get(edge.a) || 0) + 1);
                degree.set(edge.b, (degree.get(edge.b) || 0) + 1);
                const left = adjacency.get(edge.a) ?? [];
                left.push({ other: edge.b, edge });
                adjacency.set(edge.a, left);
                const right = adjacency.get(edge.b) ?? [];
                right.push({ other: edge.a, edge });
                adjacency.set(edge.b, right);
            }
            const byId = new Map(nodes.map((node) => [node.id, node]));
            const deviceWords = ['本机', '设备', '手机', 'NX721J', 'NX741J', 'nubia', 'Termux', 'Android', '内核', '系统'];
            const deviceRank = (node) => {
                const label = String(node.label);
                for (let i = 0; i < deviceWords.length; i += 1) {
                    if (label.includes(deviceWords[i]))
                        return deviceWords.length - i;
                }
                return 0;
            };
            const connectedNodes = nodes.filter((node) => (degree.get(node.id) || 0) > 0);
            const rootPool = connectedNodes.length > 0 ? connectedNodes : nodes;
            const top = [...rootPool].sort((a, b) => deviceRank(b) - deviceRank(a) || (degree.get(b.id) || 0) - (degree.get(a.id) || 0) || String(a.label).localeCompare(String(b.label)))[0];
            const [focus, setFocus] = React.useState(top ? top.id : null);
            const [history, setHistory] = React.useState([]);
            const [typeFilter, setTypeFilter] = React.useState('');
            const [confirmedOnly, setConfirmedOnly] = React.useState(false);
            const [depth, setDepth] = React.useState(2);
            const [collapsed, setCollapsed] = React.useState(new Set());
            const [expanded, setExpanded] = React.useState(new Set());
            const [hovered, setHovered] = React.useState(null);
            const [view, setView] = React.useState({ x: 0, y: 0, k: 1 });
            const svgRef = React.useRef(null);
            const dragRef = React.useRef(null);
            const movedRef = React.useRef(false);
            const focusNode = focus === null ? undefined : byId.get(focus);
            const best = new Map();
            if (focus !== null) {
                for (const edge of edges) {
                    let other = null;
                    if (edge.a === focus)
                        other = edge.b;
                    else if (edge.b === focus)
                        other = edge.a;
                    if (other === null || !byId.has(other))
                        continue;
                    if (confirmedOnly && edge.status !== 'confirmed')
                        continue;
                    const previous = best.get(other);
                    const score = (edge.status === 'confirmed' ? 10 : 0) + (Number(edge.confidence) || 0);
                    if (previous === undefined || score > previous.score)
                        best.set(other, { edge, score });
                }
            }
            const childMap = new Map();
            if (depth >= 2) {
                for (const levelOneId of best.keys()) {
                    const children = new Map();
                    for (const item of adjacency.get(levelOneId) ?? []) {
                        if (item.other === focus || best.has(item.other) || !byId.has(item.other))
                            continue;
                        if (typeFilter !== '' && byId.get(item.other).type !== typeFilter)
                            continue;
                        if (confirmedOnly && item.edge.status !== 'confirmed')
                            continue;
                        const previous = children.get(item.other);
                        const score = (item.edge.status === 'confirmed' ? 10 : 0) + (Number(item.edge.confidence) || 0);
                        if (previous === undefined || score > previous.score)
                            children.set(item.other, { node: byId.get(item.other), score });
                    }
                    childMap.set(levelOneId, [...children.values()].sort((a, b) => b.score - a.score || String(a.node.label).localeCompare(String(b.node.label))).slice(0, 6).map((entry) => entry.node));
                }
            }
            const typeRank = new Map(typeList.map((type, i) => [type, i]));
            const grouped = new Map();
            for (const [id, entry] of best) {
                const node = byId.get(id);
                if (typeFilter !== '' && node.type !== typeFilter)
                    continue;
                const list = grouped.get(node.type) ?? [];
                list.push({ node: { ...node, children: childMap.get(node.id) ?? [] }, edge: entry.edge });
                grouped.set(node.type, list);
            }
            const groups = [...grouped.entries()]
                .map(([type, items]) => {
                    items.sort((a, b) => {
                        const sa = (a.edge.status === 'confirmed' ? 10 : 0) + (Number(a.edge.confidence) || 0);
                        const sb = (b.edge.status === 'confirmed' ? 10 : 0) + (Number(b.edge.confidence) || 0);
                        return sb - sa || String(a.node.label).localeCompare(String(b.node.label));
                    });
                    return {
                        type,
                        label: (meta[type] || {}).label || type,
                        color: (meta[type] || {}).color || '#6b7280',
                        nodes: items.map((item) => item.node),
                        expanded: expanded.has(type),
                    };
                })
                .sort((a, b) => (typeRank.get(a.type) ?? 99) - (typeRank.get(b.type) ?? 99));
            const layout = focusNode === undefined ? null : kgStructuredLayout({ centerLabel: String(focusNode.label), groups });
            const toggleCollapsed = (type) => {
                const next = new Set(collapsed);
                if (next.has(type))
                    next.delete(type);
                else
                    next.add(type);
                setCollapsed(next);
            };
            const toggleExpanded = (type) => {
                const next = new Set(expanded);
                if (next.has(type))
                    next.delete(type);
                else
                    next.add(type);
                setExpanded(next);
            };
            const go = (id) => {
                if (focus === id)
                    return;
                setHistory((previous) => [...previous, focus]);
                setFocus(id);
                setView({ x: 0, y: 0, k: 1 });
            };
            const back = () => {
                if (history.length === 0)
                    return;
                const previous = history[history.length - 1];
                setHistory(history.slice(0, -1));
                setFocus(previous);
                setView({ x: 0, y: 0, k: 1 });
            };
            const root = () => {
                setHistory([]);
                setFocus(top ? top.id : null);
                setView({ x: 0, y: 0, k: 1 });
            };
            const zoomBy = (factor) => setView((current) => ({ ...current, k: Math.max(0.3, Math.min(3, current.k * factor)) }));
            const scaleOf = () => {
                const el = svgRef.current;
                const rect = el !== null && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
                return rect !== null && rect.width > 0 ? (layout === null ? 1 : layout.width / rect.width) : 1;
            };
            const onPointerDown = (event) => {
                movedRef.current = false;
                dragRef.current = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y, moved: false };
            };
            const onPointerMove = (event) => {
                const drag = dragRef.current;
                if (drag === null)
                    return;
                const dx = (event.clientX - drag.x) * scaleOf();
                const dy = (event.clientY - drag.y) * scaleOf();
                if (Math.abs(dx) + Math.abs(dy) > 3) {
                    drag.moved = true;
                    movedRef.current = true;
                }
                setView({ x: drag.vx + dx, y: drag.vy + dy, k: view.k });
            };
            const onPointerUp = () => {
                dragRef.current = null;
            };
            const pick = (id) => {
                if (movedRef.current)
                    return;
                go(id);
            };
            const nodeCard = (node, x, y, w, height, isCenter) => {
                const labelText = kgEllipsis(node.label, w - 58);
                const typeMeta = meta[node.type] || { label: node.type, color: '#6b7280' };
                return h('g', {
                    key: node.id,
                    className: 'ana-net-node' + (isCenter ? ' center' : '') + (hovered === node.id ? ' hot' : ''),
                    transform: `translate(${x - w / 2},${y - height / 2})`,
                    onClick: () => {
                        if (!isCenter)
                            pick(node.id);
                    },
                    onPointerEnter: () => setHovered(node.id),
                    onPointerLeave: () => setHovered(null),
                }, h('title', null, `${typeMeta.label} · ${node.label}（${degree.get(node.id) || 0} 条关系）`), h('rect', { className: 'ana-net-card' + (isCenter ? ' is-center' : ''), width: w, height, rx: 10, ry: 10 }), h('rect', { width: 4, height, rx: 2, ry: 2, fill: typeMeta.color }), h('circle', { cx: 16, cy: height / 2, r: 3.4, fill: typeMeta.color }), h('text', { x: 27, y: height / 2, className: 'ana-net-card-label' + (isCenter ? ' is-center' : ''), dominantBaseline: 'central' }, labelText), Number(node.count) > 0 ? h('text', { x: w - 9, y: height / 2, className: 'ana-net-card-count', textAnchor: 'end', dominantBaseline: 'central' }, String(node.count)) : null);
            };
            const body = focusNode === undefined || layout === null ? h('div', { className: 'ana-empty' }, '还没有关系图谱，先运行分析。') : h('div', { className: 'ana-net-scroll' }, h('svg', {
                ref: svgRef,
                viewBox: `0 0 ${layout.width} ${layout.height}`,
                className: 'ana-net-svg',
                onPointerDown,
                onPointerMove,
                onPointerUp,
                onPointerLeave: onPointerUp,
                onWheel: (event) => {
                    if (typeof event.preventDefault === 'function')
                        event.preventDefault();
                    zoomBy(event.deltaY < 0 ? 1.12 : 0.89);
                },
            }, h('g', { transform: `translate(${view.x},${view.y}) scale(${view.k})` }, layout.groups.map((group) => {
                const header = h('g', { key: `g:${group.type}`, className: 'ana-net-group', onClick: () => toggleCollapsed(group.type) }, h('rect', { x: group.x - 8, y: group.headerY - 13, width: 176, height: 26, rx: 8, ry: 8, className: 'ana-net-group-bg' }), h('circle', { cx: group.x + 6, cy: group.headerY, r: 4, fill: group.color }), h('text', { x: group.x + 18, y: group.headerY, className: 'ana-net-group-label', dominantBaseline: 'central' }, `${group.label} ${group.count}`), h('text', { x: group.x + 160, y: group.headerY, className: 'ana-net-group-toggle', textAnchor: 'end', dominantBaseline: 'central' }, collapsed.has(group.type) ? '▸' : '▾'));
                const centreEdge = h('path', {
                    key: `ce:${group.type}`,
                    className: 'ana-net-edge group-edge',
                    d: `M ${layout.center.x + layout.center.w / 2} ${layout.center.y} Q ${group.x - 40} ${group.headerY} ${group.x - 6} ${group.headerY}`,
                    fill: 'none',
                });
                if (collapsed.has(group.type))
                    return h('g', { key: `cg:${group.type}` }, centreEdge, header);
                const children = [];
                for (const card of group.cards) {
                    children.push(h('g', { key: `c:${card.node.id}` }, h('path', {
                        className: 'ana-net-edge' + (hovered === card.node.id ? ' hot' : ''),
                        d: `M ${group.x + 168} ${group.headerY} C ${group.x + 200} ${group.headerY}, ${card.x - card.w / 2 - 34} ${card.y}, ${card.x - card.w / 2 - 2} ${card.y}`,
                        fill: 'none',
                    }), nodeCard(card.node, card.x, card.y, card.w, card.h, false)));
                    for (const chip of card.chips) {
                        const chipNode = chip.node;
                        const typeMeta = meta[chipNode.type] || { label: chipNode.type, color: '#6b7280' };
                        children.push(h('g', { key: `chip:${chipNode.id}:${card.node.id}`, className: 'ana-net-chip', onClick: (event) => { if (event !== undefined && typeof event.stopPropagation === 'function')
                                event.stopPropagation(); go(chipNode.id); } }, h('path', { className: 'ana-net-edge chip-edge', d: `M ${card.x + card.w / 2} ${card.y} Q ${chip.x - 12} ${chip.y} ${chip.x - 44} ${chip.y}`, fill: 'none' }), h('rect', { x: chip.x - 44, y: chip.y - chip.h / 2, width: chip.w, height: chip.h, rx: 11, ry: 11, className: 'ana-net-chip-bg' }), h('circle', { cx: chip.x - 34, cy: chip.y, r: 2.6, fill: typeMeta.color }), h('text', { x: chip.x - 26, y: chip.y, className: 'ana-net-chip-label', dominantBaseline: 'central' }, kgEllipsis(chipNode.label, 60))));
                    }
                    if (card.hiddenChildren > 0) {
                        children.push(h('text', { key: `more:${card.node.id}`, x: card.x + card.w / 2 - 2, y: card.chips[card.chips.length - 1].y + 14, textAnchor: 'end', className: 'ana-net-more-label' }, `+${card.hiddenChildren}`));
                    }
                }
                const lastCard = group.cards[group.cards.length - 1];
                const moreY = lastCard ? lastCard.y + lastCard.h / 2 + (lastCard.chips.length > 0 ? 34 : 14) : group.headerY + 22;
                const more = group.hidden > 0 ? h('g', { key: `more:${group.type}`, className: 'ana-net-more', onClick: () => toggleExpanded(group.type) }, h('text', { x: group.x + 18, y: moreY, dominantBaseline: 'central', className: 'ana-net-more-label' }, `+ ${group.hidden} 个，点击展开`)) : null;
                return h('g', { key: `grp:${group.type}` }, centreEdge, header, children, more);
            }), nodeCard(focusNode, layout.center.x, layout.center.y, layout.center.w, layout.center.h, true))));
            return h('div', { className: 'ana-net' }, h('div', { className: 'ana-net-tools' }, h('button', { className: 'ana-net-back', disabled: history.length === 0, onClick: back }, '← 返回'), h('select', {
                className: 'ana-net-select',
                value: focus ?? '',
                onChange: (event) => {
                    const id = event.target.value;
                    if (id === '')
                        return;
                    if (top !== undefined && id === top.id)
                        root();
                    else
                        go(id);
                },
            }, nodes.map((node) => h('option', { key: node.id, value: node.id }, `${String(node.label).slice(0, 30)}（${degree.get(node.id) || 0}）`))), h('select', {
                className: 'ana-net-select ana-net-type',
                value: typeFilter,
                onChange: (event) => setTypeFilter(event.target.value),
            }, h('option', { value: '' }, `全部类型（${nodes.length}）`), typeList.map((type) => h('option', { key: type, value: type }, `${(meta[type] || {}).label || type}（${typeCounts.get(type) || 0}）`))), h('label', { className: 'ana-net-check' }, h('input', { type: 'checkbox', checked: depth >= 2, onChange: () => setDepth(depth >= 2 ? 1 : 2) }), '展开两级'), h('label', { className: 'ana-net-check' }, h('input', { type: 'checkbox', checked: confirmedOnly, onChange: () => setConfirmedOnly(!confirmedOnly) }), '只看已确认'), h('span', { className: 'spacer' }), h('button', { onClick: () => zoomBy(1.2) }, '放大'), h('button', { onClick: () => zoomBy(0.83) }, '缩小'), h('button', { onClick: () => setView({ x: 0, y: 0, k: 1 }) }, '重置')), body, focusNode === undefined ? null : h('div', { className: 'ana-net-info muted' }, grouped.size === 0 ? '这个节点没有直接关系。换一个实体，或先跑一次「全量分析」。' : `核心：${String(focusNode.label)} · 一级关系 ${[...grouped.values()].reduce((sum, list) => sum + list.length, 0)} 个${depth >= 2 ? '，二级关系已展开（小胶囊，可点击）' : ''} · 点击卡片切换核心`));
        }
        function MemoryTreeTab({ records, scopes, loading, error, onRefresh }) {
            const [query, setQuery] = React.useState('');
            const [scopeFilter, setScopeFilter] = React.useState('');
            const [kindFilter, setKindFilter] = React.useState(null);
            const [collapsed, setCollapsed] = React.useState(new Set());
            const [selectedId, setSelectedId] = React.useState(null);
            const [hoverId, setHoverId] = React.useState(null);
            const [showCorrections, setShowCorrections] = React.useState(true);
            const [onlyIssues, setOnlyIssues] = React.useState(false);
            const [zoom, setZoom] = React.useState(loadTreeZoom());
            const zoomRef = React.useRef(zoom);
            zoomRef.current = zoom;
            const [autoFitDone, setAutoFitDone] = React.useState(false);
            const wrapRef = React.useRef(null);
            const labels = {};
            for (const entry of scopes) {
                if (entry && typeof entry.scope === 'string' && typeof entry.label === 'string')
                    labels[entry.scope] = entry.label;
            }
            const recordById = new Map();
            const kindCounts = new Map();
            const presentKinds = [];
            const presentScopes = [];
            for (const rec of records) {
                recordById.set(rec.id, rec);
                kindCounts.set(rec.kind, (kindCounts.get(rec.kind) || 0) + 1);
                if (!presentKinds.includes(rec.kind))
                    presentKinds.push(rec.kind);
                if (!presentScopes.includes(rec.scope))
                    presentScopes.push(rec.scope);
            }
            presentKinds.sort((a, b) => kindRank(a) - kindRank(b) || String(a).localeCompare(String(b)));
            presentScopes.sort((a, b) => scopeRank(a) - scopeRank(b) || scopeLabel(a, labels).localeCompare(scopeLabel(b, labels), 'zh'));
            const allKinds = new Set(presentKinds);
            const activeKinds = kindFilter === null
                ? allKinds
                : new Set(presentKinds.filter((kind) => kindFilter.has(kind)));
            const treeRecords = onlyIssues ? records.filter(isIssueRecord) : records;
            const issueTotal = records.filter(isIssueRecord).length;
            const layout = buildMemoryTree(treeRecords, {
                labels, collapsed, activeKinds, scopeFilter, query,
            });
            React.useEffect(() => {
                if (autoFitDone || layout.counts.records === 0)
                    return;
                const wrap = wrapRef.current;
                const scroll = wrap && typeof wrap.querySelector === 'function' ? wrap.querySelector('.tree-scroll') : null;
                if (!scroll || scroll.clientWidth <= 0 || layout.width <= 0)
                    return;
                const widthFit = (scroll.clientWidth - 28) / layout.width;
                if (widthFit < 0.99)
                    setZoom(Math.max(0.62, Math.round(widthFit * 100) / 100));
                setAutoFitDone(true);
            }, [autoFitDone, layout.counts.records, layout.width]);
            React.useEffect(() => {
                if (!autoFitDone)
                    return;
                const wrap = wrapRef.current;
                const scroll = wrap && typeof wrap.querySelector === 'function' ? wrap.querySelector('.tree-scroll') : null;
                const root = layout.nodeByKey.get('root');
                if (!scroll || !root)
                    return;
                const max = Math.max(0, scroll.scrollHeight - scroll.clientHeight);
                const target = (root.y + root.h / 2) * zoom - scroll.clientHeight / 2;
                scroll.scrollTop = Math.max(0, Math.min(target, max));
            }, [autoFitDone, zoom]);
            React.useEffect(() => {
                if (selectedId === null)
                    return;
                const wrap = wrapRef.current;
                const scroll = wrap && typeof wrap.querySelector === 'function' ? wrap.querySelector('.tree-scroll') : null;
                const node = scroll ? scroll.querySelector('.tree-node.record.selected') : null;
                if (!scroll || !node)
                    return;
                const top = node.offsetTop * zoom;
                const bottom = top + node.offsetHeight * zoom;
                const viewTop = scroll.scrollTop;
                const viewBottom = viewTop + scroll.clientHeight;
                if (top < viewTop + 12)
                    scroll.scrollTop = Math.max(0, top - 12);
                else if (bottom > viewBottom - 12)
                    scroll.scrollTop = bottom - scroll.clientHeight + 12;
            }, [selectedId]);
            const focusId = hoverId || selectedId;
            const related = new Set();
            if (focusId) {
                related.add(focusId);
                for (const correction of layout.corrections) {
                    if (correction.fromId === focusId)
                        related.add(correction.toId);
                    if (correction.toId === focusId)
                        related.add(correction.fromId);
                }
            }
            const pathKeys = new Set();
            for (const id of related) {
                const rec = recordById.get(id);
                if (rec) {
                    pathKeys.add(`scope:${rec.scope}`);
                    pathKeys.add(`kind:${rec.scope}|${rec.kind}`);
                }
            }
            const edgeActive = (edge) => {
                if (focusId === null)
                    return false;
                if (edge.type === 'correction')
                    return related.has(edge.fromId) || related.has(edge.toId);
                if (edge.toType === 'record')
                    return related.has(edge.toId);
                if (edge.toType === 'kind' || edge.toType === 'scope')
                    return pathKeys.has(edge.toKey);
                return false;
            };
            const toggleScope = (scope) => {
                const key = `scope:${scope}`;
                setCollapsed((previous) => {
                    const next = new Set(previous);
                    if (next.has(key))
                        next.delete(key);
                    else
                        next.add(key);
                    return next;
                });
            };
            const toggleKind = (scope, kind) => {
                const key = `kind:${scope}|${kind}`;
                setCollapsed((previous) => {
                    const next = new Set(previous);
                    if (next.has(key))
                        next.delete(key);
                    else
                        next.add(key);
                    return next;
                });
            };
            const toggleKindFilter = (kind) => {
                setKindFilter((previous) => {
                    const next = previous === null ? new Set(presentKinds) : new Set(previous);
                    if (next.has(kind))
                        next.delete(kind);
                    else
                        next.add(kind);
                    return next;
                });
            };
            const resetFilters = () => {
                setQuery('');
                setScopeFilter('');
                setKindFilter(null);
                setCollapsed(new Set());
            };
            const jumpTo = (id) => {
                setKindFilter(null);
                setScopeFilter('');
                setQuery('');
                setCollapsed(new Set());
                setSelectedId(id);
                setHoverId(null);
                setShowCorrections(true);
            };
            const fitViewRef = React.useRef(null);
            const stepZoom = (delta) => {
                setZoom((value) => Math.max(0.45, Math.min(1.6, Math.round((value + delta) * 100) / 100)));
            };
            const fitView = () => {
                try {
                    const wrap = wrapRef.current;
                    const scroll = wrap && typeof wrap.querySelector === 'function' ? wrap.querySelector('.tree-scroll') : null;
                    if (!scroll || layout.width <= 0 || layout.height <= 0) {
                        setZoom(1);
                        return;
                    }
                    const next = Math.min((scroll.clientWidth - 28) / layout.width, Math.max((scroll.clientHeight - 28) / layout.height, 0.72), 1.15);
                    setZoom(clampTreeZoom(next));
                }
                catch {
                    setZoom(1);
                }
            };
            fitViewRef.current = fitView;
            React.useEffect(() => {
                try {
                    window.localStorage.setItem(TREE_ZOOM_KEY, String(zoom));
                }
                catch (error) { noteClientError('client', error); }
            }, [zoom]);
            const selected = selectedId === null ? undefined : recordById.get(selectedId);
            const scopeItems = [{ value: '', label: '全部作用域' }];
            for (const scope of presentScopes)
                scopeItems.push({ value: scope, label: scopeLabel(scope, labels) });
            const correctionsTotal = records.reduce((sum, rec) => sum + (rec.supersedes ? 1 : 0), 0);
            const scopeTotal = new Set(records.map((rec) => rec.scope)).size;
            const shownCount = layout.counts.records;
            const emptyText = records.length === 0
                ? (loading ? '正在加载记忆…' : '还没有记忆。去「记录」里新建一条，或让 Agent 用 memory_save 写一条。')
                : shownCount === 0
                    ? '当前筛选下没有记忆。'
                    : '';
            const showEmpty = emptyText !== '' || (Boolean(error) && records.length === 0);
            React.useEffect(() => {
                const wrap = wrapRef.current;
                const scroll = wrap && typeof wrap.querySelector === 'function' ? wrap.querySelector('.tree-scroll') : null;
                if (!scroll || typeof scroll.addEventListener !== 'function')
                    return;
                const applyZoom = (nextRaw, localX, localY, event) => {
                    const old = zoomRef.current;
                    const next = clampTreeZoom(nextRaw);
                    if (event && typeof event.preventDefault === 'function' && event.cancelable !== false)
                        event.preventDefault();
                    if (next === old)
                        return false;
                    const ratio = next / old;
                    setZoom(next);
                    try {
                        scroll.scrollLeft = Math.max(0, (scroll.scrollLeft + localX) * ratio - localX);
                        scroll.scrollTop = Math.max(0, (scroll.scrollTop + localY) * ratio - localY);
                    }
                    catch (error) { noteClientError('client', error); }
                    return true;
                };
                const point = (event, touches) => {
                    const rect = typeof scroll.getBoundingClientRect === 'function' ? scroll.getBoundingClientRect() : { left: 0, top: 0 };
                    const list = touches ?? (event.touches && event.touches.length > 0 ? event.touches : null);
                    let clientX, clientY;
                    if (list !== null && list.length >= 2) {
                        clientX = (list[0].clientX + list[1].clientX) / 2;
                        clientY = (list[0].clientY + list[1].clientY) / 2;
                    }
                    else if (list !== null && list.length === 1) {
                        clientX = list[0].clientX;
                        clientY = list[0].clientY;
                    }
                    else {
                        clientX = event.clientX;
                        clientY = event.clientY;
                    }
                    const x = Number(clientX ?? 0) - rect.left;
                    const y = Number(clientY ?? 0) - rect.top;
                    return { x: Number.isFinite(x) ? x : 0, y: Number.isFinite(y) ? y : 0 };
                };
                const onWheel = (event) => {
                    const delta = Number(event.deltaY);
                    if (!Number.isFinite(delta) || delta === 0)
                        return;
                    const { x, y } = point(event);
                    applyZoom(zoomRef.current * Math.exp(-delta * 0.0015), x, y, event);
                };
                let pinch = null;
                const distance = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
                const onTouchStart = (event) => {
                    if (event.touches && event.touches.length === 2) {
                        pinch = { distance: distance(event.touches), zoom: zoomRef.current, center: point(event, event.touches) };
                    }
                    else {
                        pinch = null;
                    }
                };
                const onTouchMove = (event) => {
                    if (pinch === null || !event.touches || event.touches.length !== 2)
                        return;
                    if (typeof event.preventDefault === 'function' && event.cancelable !== false)
                        event.preventDefault();
                    const ratio = distance(event.touches) / Math.max(1, pinch.distance);
                    applyZoom(pinch.zoom * ratio, pinch.center.x, pinch.center.y, event);
                };
                const onTouchEnd = () => { pinch = null; };
                const onTouchCancel = () => { pinch = null; };
                const onDoubleClick = () => { if (typeof fitViewRef.current === 'function')
                    fitViewRef.current(); };
                scroll.addEventListener('wheel', onWheel, { passive: false });
                scroll.addEventListener('touchstart', onTouchStart, { passive: true });
                scroll.addEventListener('touchmove', onTouchMove, { passive: false });
                scroll.addEventListener('touchend', onTouchEnd, { passive: true });
                scroll.addEventListener('touchcancel', onTouchCancel, { passive: true });
                if (typeof scroll.addEventListener === 'function')
                    scroll.addEventListener('dblclick', onDoubleClick);
                return () => {
                    try {
                        scroll.removeEventListener('wheel', onWheel);
                        scroll.removeEventListener('touchstart', onTouchStart);
                        scroll.removeEventListener('touchmove', onTouchMove);
                        scroll.removeEventListener('touchend', onTouchEnd);
                        scroll.removeEventListener('touchcancel', onTouchCancel);
                        scroll.removeEventListener('dblclick', onDoubleClick);
                    }
                    catch (error) { noteClientError('client', error); }
                };
            }, [showEmpty, layout.width, layout.height]);
            const stats = h('div', { className: 'tree-stats' }, h('div', { className: 'stat' }, h('b', null, String(records.length)), h('span', null, '条记忆')), h('div', { className: 'stat' }, h('b', null, String(scopeTotal)), h('span', null, '个作用域')), h('div', { className: 'stat' }, h('b', null, String(presentKinds.length)), h('span', null, '种类型')), h('div', { className: 'stat' }, h('b', null, String(correctionsTotal)), h('span', null, '处修正')));
            const vizHead = h('div', { className: 'viz-head' }, stats);
            const toolbar = h('div', { className: 'tree-toolbar' }, h('input', {
                type: 'text',
                placeholder: '搜索内容、类型、标签或作用域',
                value: query,
                onChange: (event) => setQuery(event.target.value),
            }), h(Dropdown, {
                items: scopeItems,
                value: scopeFilter,
                disabled: loading,
                onChange: setScopeFilter,
            }), h('button', {
                className: 'kchip' + (showCorrections ? ' on' : ' off'),
                title: '显示 / 隐藏修正关系连线',
                onClick: () => setShowCorrections((value) => !value),
            }, h('span', { className: 'corr-swatch' }), '修正连线'), h('button', {
                className: 'kchip' + (onlyIssues ? ' on' : ' off'),
                title: '只看需要处理的记忆：已删除 / 已失效 / 休眠 / 冲突',
                onClick: () => setOnlyIssues((value) => !value),
            }, '只看问题', h('b', null, String(issueTotal))), query.trim() !== ''
                ? h('span', { className: 'tree-matchinfo' }, `匹配 ${layout.matches.size} 条`)
                : null, h('span', { className: 'spacer' }), h('button', { onClick: () => setCollapsed(new Set()) }, '全部展开'), h('button', { onClick: () => setCollapsed(new Set(presentScopes.map((scope) => `scope:${scope}`))) }, '只看作用域'), h('button', {
                disabled: loading,
                onClick: () => { if (typeof onRefresh === 'function')
                    onRefresh(); },
            }, loading ? '刷新中…' : '刷新'));
            const kindbar = h('div', { className: 'kindbar' }, h('span', { className: 'kindbar-label' }, '类型'), presentKinds.map((kind) => h('button', {
                key: kind,
                className: 'kchip' + (activeKinds.has(kind) ? '' : ' off'),
                style: { '--k': kindMeta(kind).color },
                title: `${kind} · ${kindMeta(kind).label}`,
                onClick: () => toggleKindFilter(kind),
            }, h('span', { className: 'tdot' }), kindMeta(kind).label, h('b', null, String(kindCounts.get(kind) || 0)))), presentKinds.length > 0 && presentKinds.every((kind) => activeKinds.has(kind))
                ? null
                : h('button', { className: 'linkbtn', onClick: () => setKindFilter(null) }, '恢复全部类型'));
            const detail = selected
                ? h(TreeDetail, {
                    rec: selected,
                    labels,
                    byId: recordById,
                    onClose: () => setSelectedId(null),
                    onJump: jumpTo,
                })
                : null;
            const emptyNode = (icon) => h('div', { className: 'tree-empty' }, h('span', { className: 'big' }, icon), h('span', null, emptyText || String(error)), emptyText === '当前筛选下没有记忆。'
                ? h('button', { onClick: resetFilters }, '清空筛选')
                : null);
            const nodes = [];
            const add = (child) => { if (child !== null)
                nodes.push(child); };
            for (const node of layout.nodes) {
                if (node.type === 'root') {
                    add(h(TreeRootNode, { key: node.key, node }));
                }
                else if (node.type === 'scope') {
                    add(h(TreeScopeNode, { key: node.key, node, onToggle: toggleScope }));
                }
                else if (node.type === 'kind') {
                    add(h(TreeKindNode, { key: node.key, node, onToggle: toggleKind }));
                }
                else {
                    const rec = node.rec;
                    add(h(TreeRecordNode, {
                        key: node.key,
                        node,
                        selected: rec.id === selectedId,
                        related: related.has(rec.id),
                        miss: query.trim() !== '' && !layout.matches.has(rec.id),
                        match: query.trim() !== '' && layout.matches.has(rec.id),
                        onSelect: (id) => setSelectedId((current) => current === id ? null : id),
                        onHover: setHoverId,
                    }));
                }
            }
            const edgePaths = [];
            for (const edge of layout.edges) {
                const from = layout.nodeByKey.get(edge.fromKey);
                const to = layout.nodeByKey.get(edge.toKey);
                if (!from || !to)
                    continue;
                edgePaths.push(h('path', {
                    key: edge.key,
                    className: 'edge' + (edgeActive(edge) ? ' active' : ''),
                    d: treeEdgePath(from, to),
                }));
            }
            if (showCorrections) {
                for (const edge of layout.corrections) {
                    const from = layout.nodeByKey.get(edge.fromKey);
                    const to = layout.nodeByKey.get(edge.toKey);
                    if (!from || !to)
                        continue;
                    const active = edgeActive(edge);
                    edgePaths.push(h('path', {
                        key: edge.key,
                        className: 'corr-edge' + (active ? ' active' : ''),
                        d: treeCorrectionPath(from, to),
                    }));
                    edgePaths.push(h('circle', {
                        key: `${edge.key}:dot`,
                        className: 'corr-dot' + (active ? ' active' : ''),
                        cx: to.x + to.w,
                        cy: to.y + to.h / 2,
                        r: 2.6,
                    }));
                }
            }
            const canvas = h('div', {
                className: 'tree-canvas' + (focusId !== null ? ' focused' : ''),
                style: { width: layout.width, height: layout.height, transform: `scale(${zoom})` },
            }, h('svg', {
                className: 'tree-edges',
                width: layout.width,
                height: layout.height,
                viewBox: `0 0 ${layout.width} ${layout.height}`,
                'aria-hidden': 'true',
            }, edgePaths), nodes);
            const statusLegend = h('div', { className: 'tree-status-legend' }, records.some((r) => r.conflictWith && r.conflictWith.length > 0) ? h('span', null, h('i', { style: { background: '#dc2626' } }), '冲突') : null, records.some((r) => r.invalidated) ? h('span', null, h('i', { style: { background: '#d97706' } }), '已失效') : null, records.some((r) => r.tombstoned) ? h('span', null, h('i', { style: { background: '#6b7280' } }), '已删除（可恢复）') : null, records.some((r) => r.dormant) ? h('span', null, h('i', { style: { background: '#3b82f6' } }), '休眠') : null, records.some((r) => r.quarantined) ? h('span', null, h('i', { style: { background: '#7c3aed' } }), '隔离待复核') : null, h('span', null, h('i', { style: { background: 'var(--dsw-alias-brand-primary)' } }), '强度条：越高越稳（1~3 格）'));
            const handleZoomKey = (event, current) => {
                if (event.key === '+' || event.key === '=') {
                    event.preventDefault();
                    setZoom((value) => clampTreeZoom(value * 1.25));
                }
                else if (event.key === '-' || event.key === '_') {
                    event.preventDefault();
                    setZoom((value) => clampTreeZoom(value / 1.25));
                }
                else if (event.key === '0') {
                    event.preventDefault();
                    setZoom(1);
                }
                else if (event.key === 'f' || event.key === 'F') {
                    event.preventDefault();
                    if (fitViewRef.current)
                        fitViewRef.current();
                }
            };
            const treeWrap = h('div', {
                className: 'tree-wrap',
                ref: wrapRef,
                tabIndex: 0,
                title: '滚轮 / 双指缩放 · 双击适应 · 键盘 + − 0 F',
                onKeyDown: (event) => handleZoomKey(event, zoom),
            }, h('div', { className: 'tree-scroll' }, h('div', {
                className: 'tree-zoomspace',
                style: { width: Math.ceil(layout.width * zoom), height: Math.ceil(layout.height * zoom) },
            }, canvas)), showEmpty
                ? h('div', { className: 'tree-empty' }, h('span', { className: 'big' }, '🌳'), h('span', null, emptyText || String(error)), emptyText === '当前筛选下没有记忆。'
                    ? h('button', { onClick: resetFilters }, '清空筛选')
                    : null)
                : null, showCorrections && layout.corrections.length > 0 && !showEmpty
                ? h('div', { className: 'tree-legend' }, h('span', null, h('i', { className: 'line' }), '修正关系'))
                : null, detail);
            return h('div', { className: 'tree-tab' }, vizHead, toolbar, kindbar, statusLegend, error && records.length > 0 ? h('div', { className: 'err' }, error) : null, treeWrap);
        }
        function diskText(freeDiskMb) {
            return freeDiskMb >= 1024 ? `${(freeDiskMb / 1024).toFixed(0)}GB` : `${freeDiskMb.toFixed(0)}MB`;
        }
        function sizeText(bytes) {
            const mb = bytes / 1048576;
            return mb >= 1024 ? `${(mb / 1024).toFixed(1)}GB` : `${Math.round(mb)}MB`;
        }
        function Chip({ children, tone, title }) {
            return h('span', { className: `chip${tone ? ` ${tone}` : ''}`, ...(title ? { title } : {}) }, children);
        }
        function flavorLabel(flavor) {
            if (flavor === 'cuda')
                return 'CUDA（显卡）';
            if (flavor === 'vulkan')
                return 'Vulkan（显卡）';
            if (flavor === 'metal')
                return 'Metal（显卡）';
            return 'CPU';
        }
        function Dropdown({ items, value, disabled, title, onChange, className }) {
            const [open, setOpen] = React.useState(false);
            const current = items.find((item) => item.value === value) || items[0] || null;
            React.useEffect(() => {
                if (!open)
                    return undefined;
                const doc = typeof document !== 'undefined' ? document : undefined;
                if (doc === undefined || typeof doc.addEventListener !== 'function')
                    return undefined;
                const inside = (target) => Boolean(target && typeof target.closest === 'function' && target.closest('.drop'));
                const onDown = (event) => { if (!inside(event && event.target))
                    setOpen(false); };
                const onKey = (event) => { if (event && event.key === 'Escape')
                    setOpen(false); };
                doc.addEventListener('click', onDown);
                doc.addEventListener('keydown', onKey);
                return () => {
                    doc.removeEventListener('click', onDown);
                    doc.removeEventListener('keydown', onKey);
                };
            }, [open]);
            return h('div', { className: `drop${className ? ` ${className}` : ''}` }, h('button', {
                className: 'dropbtn',
                disabled,
                ...(title ? { title } : {}),
                'aria-haspopup': 'listbox',
                'aria-expanded': open,
                onClick: () => setOpen(!open),
            }, h('span', { className: 'dropname' }, current === null ? '—' : current.label), ...(current === null ? [] : (current.chips ?? []).map((text, i) => h(Chip, { key: `c${i}` }, text))), current !== null && current.recommended ? h(Chip, { tone: 'rec' }, '推荐') : null, h('span', { className: 'caret' }, '▾')), open
                ? h('div', { className: 'droplist', role: 'listbox' }, items.map((item) => h('div', {
                    key: item.value,
                    role: 'option',
                    'aria-selected': item.value === value,
                    className: `dropitem${item.value === value ? ' on' : ''}`,
                    onClick: () => { setOpen(false); onChange(item.value); },
                }, h('span', { className: 'dropname' }, item.label), ...(item.chips ?? []).map((text, i) => h(Chip, { key: `c${i}` }, text)), item.recommended ? h(Chip, { tone: 'rec' }, '推荐') : null)))
                : null);
        }
        function ProviderPicker({ status, api, onChanged }) {
            const current = status && typeof status.provider === 'string' ? status.provider : '';
            const [busy, setBusy] = React.useState(false);
            const [message, setMessage] = React.useState('');
            const [failed, setFailed] = React.useState(false);
            const change = async (e) => {
                const next = e.target.value;
                if (!next || next === current)
                    return;
                setBusy(true);
                setMessage('');
                setFailed(false);
                try {
                    const value = await api('provider', { provider: next });
                    setMessage(String((value && value.message) || (value && value.ok ? '已切换' : '切换失败')));
                    setFailed(!(value && value.ok));
                    if (typeof onChanged === 'function')
                        await onChanged();
                }
                catch (err) {
                    setMessage(String((err && err.message) || err));
                    setFailed(true);
                }
                setBusy(false);
            };
            if (!current)
                return null;
            const hint = current === 'local'
                ? (status && status.runtimeSource === 'system'
                    ? '系统 llama-server（pkg 安装，bionic 原生，无需 glibc）'
                    : '本机 llama-server（插件下载并托管）')
                : current === 'off'
                    ? '纯词法检索，不联网'
                    : current === 'ollama'
                        ? '需要 endpoint 指向 Ollama（如 http://127.0.0.1:11434）'
                        : '任意 OpenAI 兼容 /v1/embeddings 服务';
            return h('div', { className: 'provider-pick' }, h('span', { className: 'muted' }, '嵌入后端'), h('select', {
                value: current,
                disabled: busy,
                title: 'local = 本机 llama-server；openai/ollama 需 endpoint 指向对应服务；off = 纯词法',
                onChange: change,
            }, h('option', { value: 'local' }, 'local（本机 llama-server）'), h('option', { value: 'openai' }, 'openai（兼容接口）'), h('option', { value: 'ollama' }, 'ollama'), h('option', { value: 'off' }, 'off（纯词法）')), h('span', { className: 'muted' }, busy ? '切换中…' : hint), message ? h('span', { className: failed ? 'hint err' : 'hint' }, message) : null);
        }
        function SelfCheck({ status, api }) {
            const [report, setReport] = React.useState(null);
            const [busy, setBusy] = React.useState(false);
            const [error, setError] = React.useState('');
            const run = async () => {
                setBusy(true);
                setError('');
                try {
                    const value = await api('selfcheck');
                    setReport(value || null);
                }
                catch (e) {
                    setError(String((e && e.message) || e));
                }
                setBusy(false);
            };
            const summary = status && typeof status.platformSummary === 'string' ? status.platformSummary : '';
            const rows = report && Array.isArray(report.checks)
                ? report.checks.map((c) => h('div', { key: c.id, className: 'selfcheck-row' }, c.ok === true ? '✓ ' : c.ok === false ? '✗ ' : '· ', h('b', null, c.label), '：', String(c.detail || '')))
                : null;
            return h('div', { className: 'selfcheck' }, h('div', { className: 'selfcheck-head' }, summary ? h('span', { className: 'mono' }, summary) : h('span', { className: 'muted' }, '环境信息不可用'), h('span', { className: 'server-spacer' }), h('button', { type: 'button', disabled: busy, onClick: run }, busy ? '自检中…' : '环境自检')), status && status.lastError
                ? h('div', { className: 'hint err' }, `最近一次失败：${status.lastError}`)
                : null, status && status.unavailable && !status.lastError
                ? h('div', { className: 'hint err' }, '后端当前不可用，检索走词法降级')
                : null, status && typeof status.restarts === 'number' && status.restarts > 0
                ? h('div', { className: 'hint' }, `后端已自愈重拉 ${status.restarts} 次${status.lastError ? `（最近失败：${status.lastError}）` : ''}`)
                : null, rows, error ? h('div', { className: 'hint err' }, error) : null);
        }
        function ModelPicker({ busy, installing, installedBackend, current, onInstall }) {
            const [open, setOpen] = React.useState(false);
            const [report, setReport] = React.useState(null);
            const [err, setErr] = React.useState('');
            const [preset, setPreset] = React.useState('');
            const [variant, setVariant] = React.useState('');
            const [flavor, setFlavor] = React.useState('');
            const [customOpen, setCustomOpen] = React.useState(false);
            const [url, setUrl] = React.useState('');
            const [dims, setDims] = React.useState('');
            const load = async (force) => {
                setErr('');
                try {
                    setReport(await api(force ? 'embed/model/refresh' : 'embed/model', force ? {} : undefined));
                }
                catch (e) {
                    setErr(String(e.message || e));
                }
            };
            React.useEffect(() => { if (report === null && err === '')
                load(false); }, []);
            const catalog = (report && report.catalog) || [];
            const rec = report && report.recommendation;
            const hw = report && report.hardware;
            const options = [];
            for (const m of catalog) {
                for (const v of m.variants) {
                    options.push({
                        key: `${m.id}/${v.id}`,
                        name: m.label,
                        variantLabel: v.label,
                        modelId: m.id,
                        variantId: v.id,
                        bytes: v.bytes,
                        dims: m.dims,
                        pooling: m.pooling,
                        installed: Boolean(v.installed),
                        recommended: Boolean(rec && rec.modelId === m.id && rec.variantId === v.id),
                    });
                }
            }
            const configured = Boolean(current && current.presetId && current.presetId !== 'custom');
            const fallbackKey = configured
                ? `${current.presetId}/${current.variantId}`
                : (rec ? `${rec.modelId}/${rec.variantId}` : (options[0] ? options[0].key : ''));
            const selectedKey = preset !== '' && variant !== '' ? `${preset}/${variant}` : fallbackKey;
            const selected = options.find((o) => o.key === selectedKey) || options[0] || null;
            const flavors = (hw && hw.flavors) || ['cpu'];
            const flavorValue = flavor !== '' ? flavor : (configured ? (current.flavor || 'cpu') : (rec ? rec.flavor : 'cpu'));
            const machine = hw === null || hw === undefined
                ? []
                : [
                    `${hw.cpuCount} 核`,
                    `${Math.round(hw.totalRamMb / 1024)}GB 内存`,
                    hw.gpu ? `显卡 ${hw.gpu.name}${hw.gpu.vramMb ? `(${Math.round(hw.gpu.vramMb / 1024)}GB)` : ''}` : '无独立显卡',
                    hw.freeDiskMb !== null ? `磁盘剩余 ${diskText(hw.freeDiskMb)}` : '磁盘剩余未知',
                ];
            const currentChips = [];
            if (configured) {
                const [name, variantLabel] = String(current.modelLabel || current.model || '').split(' · ');
                currentChips.push(name, variantLabel, current.dims ? `${current.dims} 维` : null, current.pooling, current.flavor);
            }
            else if (selected !== null) {
                currentChips.push(selected.name, selected.variantLabel, `${selected.dims} 维`, selected.pooling, flavorValue);
            }
            const chipList = currentChips.filter(Boolean);
            const alreadyInstalled = selected !== null && (selected.installed
                || (Boolean(installedBackend) && configured && selectedKey === `${current.presetId}/${current.variantId}`));
            const hasInstalled = Boolean(installedBackend) || options.some((o) => o.installed);
            const needUninstall = selected !== null && !alreadyInstalled && hasInstalled;
            const [seenState, setSeenState] = React.useState(null);
            React.useEffect(() => {
                const now = `${installing ? 'running' : 'idle'}:${installedBackend ? 'in' : 'out'}`;
                if (seenState === null) {
                    setSeenState(now);
                    return;
                }
                if (seenState === now)
                    return;
                setSeenState(now);
                load(false);
            }, [installing, installedBackend, seenState]);
            const pickFlavor = (next) => setFlavor(next);
            const doInstall = () => {
                if (selected === null)
                    return;
                onInstall({ preset: selected.modelId, variant: selected.variantId, flavor: flavorValue });
            };
            const doCustom = () => {
                if (url.trim() === '' || !(Number(dims) > 0)) {
                    setErr('自定义模型需要填 URL 与维度');
                    return;
                }
                onInstall({ custom: { url: url.trim(), dims: Number(dims) } });
            };
            return h('div', { className: 'vec' }, h('div', { className: 'chipline' }, h('span', { className: 'chiptitle' }, '本机配置：'), h('div', { className: 'chips' }, (machine.length > 0 ? machine : ['读取中…']).map((label, i) => h(Chip, { key: i }, label))), h('button', { disabled: busy, onClick: () => load(true) }, '重新检测硬件')), h('div', { className: 'chipline' }, h('span', { className: 'chiptitle' }, '当前模型：'), h('div', { className: 'chips' }, chipList.map((label, i) => h(Chip, { key: i }, label))), h('button', {
                className: 'install',
                disabled: busy || installing || selected === null || alreadyInstalled || needUninstall,
                ...(installing ? { title: '正在下载,进度见上方向量服务那一行' }
                    : alreadyInstalled ? { title: '这一档已经装好了' }
                        : needUninstall ? { title: '已经装过一个模型了。要换模型,请先在下面的「维护」里卸载向量服务' } : {}),
                onClick: doInstall,
            }, busy ? '处理中…'
                : installing ? '下载中…'
                    : alreadyInstalled ? '已安装'
                        : needUninstall ? '需先卸载'
                            : '下载并安装')), h('details', { className: 'adv', onToggle: (e) => setOpen(Boolean(e.target.open)) }, h('summary', { className: 'advsum' }, h('span', { className: 'advcaret' }, open ? '▾' : '▸'), h('span', null, '模型与硬件')), h('div', { className: 'advbody' }, report === null && err === '' ? h('div', { className: 'muted' }, '正在读取…') : null, err ? h('div', { className: 'err' }, err) : null, h('div', { className: 'row' }, h('span', { className: 'hint' }, '向量检索为可选功能，可以自定义配置任意 OpenAI 兼容的服务')), selected !== null
                ? h('div', { className: 'row' }, h(Dropdown, {
                    items: options.map((o) => ({
                        value: o.key,
                        label: o.name,
                        chips: [o.variantLabel, sizeText(o.bytes)],
                        recommended: o.recommended,
                    })),
                    value: selectedKey,
                    disabled: busy,
                    className: 'modeldrop',
                    onChange: (key) => {
                        const [pid, vid] = key.split('/');
                        setPreset(pid);
                        setVariant(vid);
                    },
                }), h(Dropdown, {
                    items: flavors.map((f) => ({ value: f, label: flavorLabel(f) })),
                    value: flavorValue,
                    disabled: busy,
                    title: '运行时:CPU 最稳,GPU 更快',
                    onChange: (next) => pickFlavor(next),
                }))
                : null, h('div', { className: 'row' }, h('button', { onClick: () => setCustomOpen(!customOpen) }, customOpen ? '收起自定义模型' : '自定义 GGUF…')), customOpen
                ? h('div', { className: 'row' }, h('input', { type: 'text', placeholder: 'https://…/model.gguf', value: url, onChange: (e) => setUrl(e.target.value) }), h('input', { type: 'number', placeholder: '维度', value: dims, style: { width: 80 }, onChange: (e) => setDims(e.target.value) }), h('button', { disabled: busy, onClick: doCustom }, '安装'))
                : null, report && report.records > 0
                ? h('div', { className: 'muted' }, `换模型会让这 ${report.records} 条记忆重新嵌入;期间检索暂时用词法匹配。`)
                : null)));
        }
        function Switch({ checked, disabled, onChange, title, label }) {
            const aria = title || label;
            return h('button', {
                type: 'button',
                className: 'switch' + (checked ? ' on' : ''),
                role: 'switch',
                'aria-checked': Boolean(checked),
                disabled: Boolean(disabled),
                ...(title ? { title } : {}),
                ...(aria ? { 'aria-label': aria } : {}),
                onClick: () => onChange(!checked),
            }, h('span', { className: 'knob' }));
        }
        let autoSaveTimer = null;
        const SETTINGS_GROUPS = [
            {
                key: 'recall', title: '每轮召回',
                desc: '按本轮用户消息检索记忆并插入上下文；内容没变不会重复注入。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭后每轮不再按问题检索记忆。' },
                    { k: 'topK', label: '最多条数', type: 'num', min: 1, max: 20, step: 1, hint: '每次最多注入几条相关记忆。' },
                    { k: 'tokenBudget', label: 'token 预算', type: 'num', min: 50, max: 4000, step: 50, hint: '召回块允许占用的最大 token 数。' },
                ],
            },
            {
                key: 'impression', title: '印象形态',
                desc: '召回时只给每条记忆的开头，模型需要细节时再用 memory_get 取全文。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭后召回直接给长文摘要。' },
                    { k: 'chars', label: '每条字数', type: 'num', min: 40, max: 800, step: 20, hint: '每条记忆在召回块里保留多少字。' },
                    { k: 'dynamic', label: '按相关度分配字数', type: 'bool', hint: '0.70.0：高相关记忆多给正文（最多 1.30×）、弱命中收紧（最低 0.55×，下限 48 字）；关掉则每条固定字数。' },
                ],
            },
            {
                key: 'digest', title: '会话摘要',
                desc: '新会话第一步给一次项目 / 全局记忆概览；正文被截断时附一条可检索的标签索引。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭后新会话不再收到记忆摘要。' },
                    { k: 'topK', label: '最多条数', type: 'num', min: 1, max: 30, step: 1, hint: '摘要正文最多列几条。' },
                    { k: 'tokenBudget', label: '正文预算', type: 'num', min: 50, max: 4000, step: 50, hint: '正文摘要的 token 预算；超出部分转成标签索引。' },
                    { k: 'hintBudget', label: '标签预算', type: 'num', min: 30, max: 1000, step: 10, hint: '标签索引独立预算，不占正文。' },
                    { k: 'hintMaxItems', label: '标签条数', type: 'num', min: 1, max: 30, step: 1, hint: '标签索引最多列几条。' },
                ],
            },
            {
                key: 'policy', title: '记忆使用策略',
                desc: '系统提示常驻段：什么时候该查记忆、查到后怎么用、查不到怎么办、无关记忆什么时候该屏蔽。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭只移除这段提示，不影响记忆检索。' },
                ],
            },
            {
                key: 'state', title: '状态记忆',
                desc: 'kind=state 的默认有效期；注入时带「状态，使用前验证」前缀，过期后默认不进检索/摘要/召回。',
                hint: '过期不会自动删除：面板和 memory_get 仍能取到，方便核对历史。',
                fields: [
                    { k: 'ttlMs', label: '默认有效期(天)', type: 'num', min: 1, max: 365, step: 1, scale: 86400000, hint: '设置里存毫秒；面板按天编辑。' },
                ],
            },
            {
                key: 'rules', title: '硬性规则',
                desc: '把 kind=rule 的记忆放进系统提示常驻段；旧会话下一轮补一条新增 / 变更的规则。',
                hint: '关闭只影响系统提示常驻段，规则本身仍可被 memory_search 检索。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭后规则不再进入系统提示常驻段。' },
                    { k: 'maxItems', label: '最多条数', type: 'num', min: 1, max: 40, step: 1, hint: '规则段最多列几条。' },
                    { k: 'tokenBudget', label: 'token 预算', type: 'num', min: 50, max: 4000, step: 50, hint: '规则段的 token 上限；mandatory 溢出会额外警告。' },
                    { k: 'delta', label: '变更提醒', type: 'bool', hint: '旧会话在下一轮第一步补一条新增 / 编辑过的规则；没变化不重复。' },
                ],
            },
            {
                key: 'procedures', title: '流程索引',
                desc: '把当前工作区与任务触发词命中的 procedure 列成目录（id · 触发词 → 标题），需要细节时模型用 memory_get 取全文。',
                hint: '只在系统提示里占几行，不复制流程正文；没有命中项时不注入。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭后流程只能靠 memory_search 主动检索。' },
                    { k: 'maxItems', label: '最多条数', type: 'num', min: 1, max: 30, step: 1, hint: '流程索引最多列几条。' },
                    { k: 'tokenBudget', label: 'token 预算', type: 'num', min: 50, max: 4000, step: 50, hint: '流程索引的 token 上限。' },
                ],
            },
            {
                key: 'autoRecall', title: '自动召回',
                desc: '从可见文本（assistant 输出、任务清单、命令 / 工具描述、失败信息）匹配记忆标签，命中即检索。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭后只保留普通每轮召回与工具失败召回。' },
                    { k: 'useToolDescription', label: '使用工具 description', type: 'bool', hint: '失败或命中时优先用工具调用自己写的 description 做检索。' },
                    { k: 'useMemoryTags', label: '使用记忆标签', type: 'bool', hint: '自动把记忆库里已有的标签并入触发词。' },
                    { k: 'maxQueryChars', label: '查询字数上限', type: 'num', min: 40, max: 500, step: 10, hint: '单次自动召回查询最多多少字，避免把整段命令塞进检索。' },
                ],
            },
            {
                key: 'turnEnd', title: '轮末提醒',
                desc: '下一轮开头提醒把本轮结论落盘；默认关闭，避免打断连续对话。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '开启后每轮结束会给一条“有结论就记一条”的提醒。' },
                ],
            },
            {
                key: 'sidebar', title: '侧栏入口',
                desc: '在左侧栏「插件」下方显示「记忆系统」入口，点击在主界面打开面板。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭只隐藏侧栏入口，设置页仍然可用。' },
                ],
            },
            {
                key: 'graph', title: '检索 · 图增强',
                desc: '图增强多跳召回（GraphRAG / HippoRAG 风格）：与命中记忆共享实体/谱系的记忆会被补充进候选，面板改完立即生效。',
                fields: [
                    { k: 'enabled', label: '启用', type: 'bool', hint: '关闭后只走词法+向量，不再做多跳联想（候选记忆里的 graphExpanded 标记也会消失）。' },
                    { k: 'weight', label: '融合权重', type: 'num', min: 0.2, max: 1.5, step: 0.05, hint: '图通道在 RRF 融合里的权重（默认 0.8）；代码/标识符型查询会在此基础上再自动降权。' },
                ],
            },
        ];
        function AutoRecallTagsEditor({ tags, onSave }) {
            const [text, setText] = React.useState((tags ?? []).join('\n'));
            return h('div', { className: 'autorecall' }, h('div', { className: 'hint' }, '每行一个额外标签。记忆库里已有的标签会自动并入（可关）；', '可见文本命中任一个就触发召回，工具失败时始终用 description 检索。'), h('textarea', {
                rows: 8,
                spellCheck: false,
                value: text,
                placeholder: 'release\npublish\ndeploy\ndatabase\ncredentials\n发布\n部署',
                onChange: (e) => setText(e.target.value),
            }), h('div', { className: 'row' }, h('button', {
                onClick: () => onSave(text.split(/[\n,，]+/).map((tag) => tag.trim()).filter(Boolean)),
            }, '保存标签'), h('span', { className: 'muted' }, '额外标签为空时仍会使用记忆库标签和失败召回')));
        }
        function SettingField({ field, value, onPatch }) {
            if (field.type === 'bool') {
                const checked = Boolean(value);
                return h('div', { className: 'setfield' }, h('div', { className: 'setfield-main' }, h('span', { className: 'setfield-label' }, field.label), field.hint ? h('span', { className: 'setfield-hint' }, field.hint) : null), h('div', { className: 'setfield-control' }, h(Switch, {
                    checked,
                    label: field.label,
                    title: field.hint || field.label,
                    onChange: onPatch,
                }), h('span', { className: 'setfield-state' }, checked ? '已开启' : '已关闭')));
            }
            return h('label', { className: 'setfield' }, h('span', { className: 'setfield-main' }, h('span', { className: 'setfield-label' }, field.label), field.hint ? h('span', { className: 'setfield-hint' }, field.hint) : null), h('input', {
                type: 'number', min: field.min, max: field.max, step: field.step,
                value: field.scale ? Math.round(Number(value) / field.scale) : value,
                onChange: (e) => onPatch(field.scale ? Number(e.target.value) * field.scale : Number(e.target.value)),
            }));
        }
        function SettingsCard({ group, value, rulesCount, patch, tags }) {
            const enabledField = group.fields.find((field) => field.k === 'enabled' && field.type === 'bool');
            const fields = group.fields.filter((field) => field !== enabledField);
            const enabled = enabledField ? Boolean(value[enabledField.k]) : true;
            return h('section', { className: 'setcard' }, h('div', { className: 'setcard-head' }, h('div', { className: 'setcard-heading' }, h('div', { className: 'setcard-title' }, group.title, group.key === 'rules' && rulesCount !== null
                ? h('span', { className: 'setcard-pill' }, `${rulesCount.total} 条规则 / ${rulesCount.scopes} 个作用域`)
                : null), h('div', { className: 'setcard-desc' }, group.desc)), enabledField
                ? h('div', { className: 'setcard-enable' }, h('span', { className: 'setcard-enable-label' }, enabledField.label || '启用'), h(Switch, {
                    checked: enabled,
                    label: enabledField.label,
                    title: enabledField.hint || `${group.title}：${enabledField.label}`,
                    onChange: (next) => patch(group.key, enabledField.k, next),
                }), h('span', { className: 'setcard-enable-state' }, enabled ? '已开启' : '已关闭'))
                : null), fields.length > 0 || group.key === 'autoRecall'
                ? h('div', { className: 'setcard-body' }, fields.map((field) => h(SettingField, {
                    key: field.k,
                    field,
                    value: value[field.k],
                    onPatch: (next) => patch(group.key, field.k, next),
                })), group.key === 'autoRecall'
                    ? h(AutoRecallTagsEditor, {
                        tags,
                        onSave: (next) => patch('autoRecall', 'tags', next),
                    })
                    : null)
                : null, group.hint ? h('div', { className: 'setcard-note' }, group.hint) : null);
        }
        function HooksTab() {
            const [data, setData] = React.useState(null);
            const [error, setError] = React.useState('');
            const [notice, setNotice] = React.useState('');
            const [draft, setDraft] = React.useState(null);
            const [busy, setBusy] = React.useState(false);
            const [trial, setTrial] = React.useState(null);
            const [trialText, setTrialText] = React.useState('记忆内容规范：这段是合规样例');
            const [expanded, setExpanded] = React.useState(new Set());
            const [filterPhase, setFilterPhase] = React.useState('');
            const [filterScope, setFilterScope] = React.useState('');
            const [filterApproval, setFilterApproval] = React.useState('');
            const [trialClosed, setTrialClosed] = React.useState(new Set());
            const load = async () => {
                setError('');
                try {
                    const value = await api('hooks');
                    setData(value);
                }
                catch (e) {
                    setError(String(e.message || e));
                }
            };
            React.useEffect(() => { load(); }, []);
            const phaseText = {
                'before-save': '保存前校验',
                'after-save': '保存后观察',
                'before-inject': '注入前解析',
            };
            const phaseHint = {
                'before-save': 'memory_save 落盘之前运行；返回 { ok: false } 会拒绝这次保存。',
                'after-save': '记录落盘之后运行；只能附注，不影响已经完成的结果。',
                'before-inject': '记忆进入上下文之前运行；返回 { content } 改写正文，{ drop: true } 丢弃整条。',
            };
            const flash = (text) => {
                setNotice(text);
                setTimeout(() => setNotice(''), 2200);
            };
            const startNew = () => {
                setTrial(null);
                setDraft({
                    id: '',
                    name: '',
                    phase: 'before-save',
                    code: [
                        '// 记忆内容规范：必须以「概括句：正文」的格式保存',
                        'function verify(memory) {',
                        '  const text = memory.content',
                        '  const at = text.indexOf(\'：\')',
                        '  if (at < 0) {',
                        '    return { ok: false, message: \'必须以「概括句：正文」格式保存：缺少全角冒号「：」\' }',
                        '  }',
                        '  if (text.slice(0, at).trim() === \'\') {',
                        '    return { ok: false, message: \'冒号前是空的：概括句必须能独立看懂\' }',
                        '  }',
                        '  return { ok: true }',
                        '}',
                    ].join('\n'),
                    scopes: [],
                    kinds: [],
                    enabled: true,
                });
            };
            const edit = (hook) => {
                setTrial(null);
                setDraft({
                    id: hook.id,
                    name: hook.name,
                    phase: hook.phase,
                    code: hook.code,
                    scopes: Array.isArray(hook.scopes) ? hook.scopes : [],
                    kinds: Array.isArray(hook.kinds) ? hook.kinds : [],
                    enabled: hook.enabled !== false,
                });
            };
            const save = async () => {
                if (draft === null)
                    return;
                setBusy(true);
                setError('');
                try {
                    await api('hooks', {
                        action: 'save',
                        ...(draft.id !== '' ? { id: draft.id } : {}),
                        name: draft.name,
                        phase: draft.phase,
                        code: draft.code,
                        scopes: draft.scopes,
                        kinds: draft.kinds,
                        enabled: draft.enabled,
                        by: 'user',
                    });
                    setDraft(null);
                    await load();
                    flash('已保存（你保存的代码视为已批准）');
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                setBusy(false);
            };
            const remove = async (hook) => {
                if (!window.confirm(`确定删除钩子「${hook.name || hook.id}」吗？\n\n这一步不可逆：规则代码会从 hooks.json 直接移除，没有回收站。若只是想让它停下，请点「撤销批准」（代码保留、不再运行）。`))
                    return;
                setBusy(true);
                setError('');
                try {
                    await api('hooks', { action: 'delete', id: hook.id });
                    if (draft !== null && draft.id === hook.id)
                        setDraft(null);
                    await load();
                    flash('已删除');
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                setBusy(false);
            };
            const approve = async (hook) => {
                setBusy(true);
                try {
                    await api('hooks', { action: 'approve', id: hook.id });
                    await load();
                    flash('已批准，这段代码从现在起会运行');
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                setBusy(false);
            };
            const revokeApproval = async (hook) => {
                setBusy(true);
                try {
                    await api('hooks', { action: 'revoke-approval', id: hook.id });
                    await load();
                    flash('已撤销批准，代码保留但不会运行');
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                setBusy(false);
            };
            const run = async (hook) => {
                setBusy(true);
                setTrial(null);
                setTrialClosed((prev) => { const next = new Set(prev); next.delete(hook.id); return next; });
                try {
                    const value = await api('hooks', { action: 'run', id: hook.id, content: trialText });
                    const outcome = Array.isArray(value.outcomes) ? value.outcomes[0] : undefined;
                    setTrial({ hookId: hook.id, outcome });
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                setBusy(false);
            };
            const updateSettings = async (patch) => {
                const next = { ...(data && data.settings ? data.settings : {}), ...patch };
                setData({ ...(data || {}), settings: next });
                try {
                    await api('hooks', { action: 'settings', settings: next });
                    flash('已保存');
                }
                catch (e) {
                    setError(String(e.message || e));
                }
            };
            if (data === null)
                return h('div', { className: 'empty' }, error || '加载规则代码…');
            const hooks = Array.isArray(data.hooks) ? data.hooks : [];
            const settings = data.settings || {};
            const pendingCount = hooks.filter((hook) => hook.pendingApproval).length;
            const allScopes = [...new Set(hooks.flatMap((hook) => (Array.isArray(hook.scopes) ? hook.scopes : [])))];
            const shownHooks = hooks.filter((hook) => {
                if (filterPhase && hook.phase !== filterPhase)
                    return false;
                if (filterScope && !(Array.isArray(hook.scopes) && hook.scopes.includes(filterScope)))
                    return false;
                if (filterApproval === 'approved' && hook.pendingApproval)
                    return false;
                if (filterApproval === 'pending' && !hook.pendingApproval)
                    return false;
                return true;
            });
            const phaseTrialLabel = (phase) => phase === 'before-save' ? '保存前校验' : phase === 'after-save' ? '保存后观察' : phase === 'before-inject' ? '注入前解析' : '脚本';
            const renderEditor = () => h('div', { className: 'hook-edit' }, h('div', { className: 'hook-edit-head' }, h('span', { className: 'hook-edit-title' }, draft.id === '' ? '新建规则代码' : `编辑 ${draft.name || draft.id}`), draft.id === '' ? null : h('span', { className: 'muted' }, draft.id)), h('div', { className: 'hook-edit-row' }, h('label', { className: 'set-field' }, '名称 ', h('input', {
                type: 'text', style: { width: 220 },
                placeholder: '例如 记忆内容规范',
                value: draft.name,
                onChange: (e) => setDraft({ ...draft, name: e.target.value }),
            })), h('label', { className: 'set-field' }, '运行时机 ', h(Dropdown, {
                items: [
                    { value: 'before-save', label: '保存前校验（可拒绝保存）' },
                    { value: 'after-save', label: '保存后观察（不阻断）' },
                    { value: 'before-inject', label: '注入前解析（可改写/丢弃）' },
                ],
                value: draft.phase,
                onChange: (value) => setDraft({ ...draft, phase: value }),
            })), h('label', { className: 'set-field' }, '作用域 ', h('input', {
                type: 'text', style: { width: 200 },
                placeholder: 'global / project:<路径> / session:<id> / 自定义名；空 = 全部',
                value: draft.scopes.join(', '),
                onChange: (e) => setDraft({
                    ...draft,
                    scopes: e.target.value.split(',').map((item) => item.trim()).filter((item) => item !== ''),
                }),
            })), h('label', { className: 'set-field' }, '类型 ', h('input', {
                type: 'text', style: { width: 150 },
                placeholder: 'fact / rule / …；空 = 全部',
                value: draft.kinds.join(', '),
                onChange: (e) => setDraft({
                    ...draft,
                    kinds: e.target.value.split(',').map((item) => item.trim()).filter((item) => item !== ''),
                }),
            }))), h('div', { className: 'hook-edit-hint' }, phaseHint[draft.phase] || ''), h('textarea', {
                className: 'hook-code',
                rows: Math.min(26, Math.max(10, draft.code.split('\n').length + 2)),
                spellCheck: false,
                value: draft.code,
                onChange: (e) => setDraft({ ...draft, code: e.target.value }),
            }), h('div', { className: 'hook-edit-actions' }, h('button', { onClick: save, disabled: busy || draft.code.trim() === '' }, busy ? '保存中…' : '保存'), h('button', { className: 'linkbtn', onClick: () => setDraft(null), disabled: busy }, '取消'), h('span', { className: 'muted' }, '保存后会以「已批准」状态生效，因为这是你本人写的代码。')), error ? h('div', { className: 'err' }, error) : null);
            const renderCard = (hook) => {
                const editing = draft !== null && draft.id === hook.id;
                const folded = !editing && !expanded.has(hook.id);
                const toggleFold = () => setExpanded((prev) => {
                    const next = new Set(prev);
                    if (next.has(hook.id))
                        next.delete(hook.id);
                    else
                        next.add(hook.id);
                    return next;
                });
                const trialOutcome = trial !== null && trial.hookId === hook.id ? trial.outcome : undefined;
                const showTrial = trialOutcome !== undefined && trialOutcome !== null && !trialClosed.has(hook.id);
                const approved = !hook.pendingApproval;
                let rawText = '';
                if (trialOutcome && trialOutcome.raw !== undefined) {
                    try {
                        rawText = JSON.stringify(trialOutcome.raw);
                    }
                    catch {
                        rawText = String(trialOutcome.raw);
                    }
                }
                return h('div', { className: 'hook-card' + (folded ? ' folded' : ''), key: hook.id }, h('div', { className: 'hook-card-head' }, h('span', { className: 'hook-caret', role: 'button', tabIndex: 0, 'aria-expanded': !folded,
                    title: folded ? '展开代码' : '折叠代码', onClick: toggleFold,
                    onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleFold();
                    } } }, folded ? '▸' : '▾'), h('div', { className: 'hook-card-title', onClick: toggleFold, style: { cursor: 'pointer' } }, h('span', { className: 'hook-name' }, hook.name), h('span', { className: 'hook-pill' }, phaseText[hook.phase] || hook.phase), approved
                    ? h('span', { className: 'hook-pill ok' }, '已批准 · 会运行')
                    : h('span', { className: 'hook-pill warn' }, '未批准 · 不会运行'), hook.ruleId ? h('span', { className: 'hook-pill' }, `规则 ${String(hook.ruleId).slice(0, 8)}`) : null), h('div', { className: 'hook-card-actions' }, h('button', { className: 'linkbtn', onClick: () => (editing ? setDraft(null) : edit(hook)), disabled: busy }, editing ? '收起' : '编辑代码'), h('button', { className: 'linkbtn', onClick: () => run(hook), disabled: busy }, '试跑'), approved
                    ? h('button', { className: 'linkbtn', onClick: () => revokeApproval(hook), disabled: busy }, '撤销批准')
                    : h('button', { className: 'linkbtn', onClick: () => approve(hook), disabled: busy }, '批准'), h('button', { className: 'linkbtn danger', onClick: () => remove(hook), disabled: busy }, '删除'))), folded ? null : h('div', null, h('div', { className: 'hook-card-meta' }, (hook.scopes && hook.scopes.length > 0 ? `作用域 ${hook.scopes.join(' / ')}` : '作用域：全部'), ' · ', (hook.kinds && hook.kinds.length > 0 ? `类型 ${hook.kinds.join(' / ')}` : '类型：全部'), hook.runCount > 0 ? ` · 运行 ${hook.runCount} 次` : ' · 还没运行过', hook.rejectCount > 0 ? ` / 拒绝 ${hook.rejectCount}` : '', hook.errorCount > 0 ? ` / 出错 ${hook.errorCount}` : '', hook.lastOutcome === 'error' ? ` · 最近出错：${hook.lastMessage || '（无说明）'}` : '', hook.lastOutcome === 'rejected' ? ` · 最近拒绝：${hook.lastMessage || '（无说明）'}` : ''), editing ? renderEditor() : h('pre', { className: 'hook-code-preview' }, hook.code), h('div', { className: 'hook-trial' }, h('input', {
                    type: 'text',
                    placeholder: '拿一段样例正文试跑（不写记忆）',
                    value: trialText,
                    onChange: (e) => setTrialText(e.target.value),
                }), showTrial
                    ? h('div', { className: 'hook-trial-result ' + (trialOutcome.error ? 'err' : trialOutcome.ok ? 'ok' : 'rej') }, h('div', { style: { display: 'flex', alignItems: 'center' } }, h('span', null, `${phaseTrialLabel(hook.phase)} · `, trialOutcome.error
                        ? `运行失败：${trialOutcome.error}`
                        : hook.phase === 'before-save'
                            ? (trialOutcome.ok ? '允许保存（通过）' : `拒绝保存 · ${trialOutcome.message || '（无理由）'}`)
                            : hook.phase === 'after-save'
                                ? (trialOutcome.ok ? '观察通过（不阻断）' : `附注 · ${trialOutcome.message || '（无说明）'}`)
                                : (trialOutcome.ok ? '保留并记录（通过）' : `不通过 · ${trialOutcome.message || '（无理由）'}`), ` （${trialOutcome.durationMs}ms）`, trialOutcome.drop === true ? ' · 整条丢弃' : ''), h('button', { className: 'linkbtn hook-trial-close', onClick: () => setTrialClosed((prev) => new Set(prev).add(hook.id)), title: '关闭试跑输出' }, '×')), trialOutcome.content !== undefined ? h('div', null, `改写后正文：${trialOutcome.content}`) : null, trialOutcome.logs && trialOutcome.logs.length > 0 ? h('div', null, `日志：${trialOutcome.logs.join(' / ')}`) : null, rawText !== '' ? h('pre', { className: 'hook-trial-raw' }, `脚本真实输出：${rawText}`) : null)
                    : null)));
            };
            return h('div', { className: 'hooks' }, h('div', { className: 'hooks-head' }, h('div', { className: 'hooks-head-text' }, h('div', { className: 'hooks-head-title' }, '规则代码'), h('div', { className: 'hooks-head-sub' }, '随规则记忆一起保存的校验脚本。代码存在 hooks.json，不进记忆检索；在 DSH 进程的沙箱里运行（无网络、无文件、同步、超时中断）。')), h('div', { className: 'hooks-head-actions' }, notice ? h('span', { className: 'sethead-saved' }, notice) : null, h('button', { onClick: startNew, disabled: busy }, '新建代码'))), h('div', { className: 'hooks-settings' }, h('label', { className: 'set-field' }, h('input', {
                type: 'checkbox',
                checked: settings.enabled !== false,
                onChange: (e) => updateSettings({ enabled: e.target.checked }),
            }), ' 启用规则代码'), h('label', { className: 'set-field' }, '超时(ms) ', h('input', {
                type: 'number', min: 20, max: 5000, step: 10, style: { width: 90 },
                value: settings.timeoutMs,
                onChange: (e) => updateSettings({ timeoutMs: Number(e.target.value) || 120 }),
            })), h('label', { className: 'set-field' }, h('input', {
                type: 'checkbox',
                checked: settings.requireApproval !== false,
                onChange: (e) => updateSettings({ requireApproval: e.target.checked }),
            }), ' Agent 提交的新代码需要我批准'), pendingCount > 0
                ? h('span', { className: 'warn' }, `${pendingCount} 条代码还在等批准，未批准不会运行`)
                : null), h('div', { className: 'hook-filters' }, h('span', null, '筛选：'), h('label', null, '时机 ', h(Dropdown, {
                items: [{ value: '', label: '全部' }, { value: 'before-save', label: '保存前校验' }, { value: 'after-save', label: '保存后观察' }, { value: 'before-inject', label: '注入前解析' }],
                value: filterPhase, onChange: setFilterPhase,
            })), h('label', null, '作用域 ', h(Dropdown, {
                items: [{ value: '', label: '全部' }, ...allScopes.map((scope) => ({ value: scope, label: scope }))],
                value: filterScope, onChange: setFilterScope,
            })), h('label', null, '批准状态 ', h(Dropdown, {
                items: [{ value: '', label: '全部' }, { value: 'approved', label: '已批准' }, { value: 'pending', label: '未批准' }],
                value: filterApproval, onChange: setFilterApproval,
            })), h('span', { className: 'muted' }, `${shownHooks.length} / ${hooks.length} 条`)), draft !== null && draft.id === '' ? renderEditor() : null, error && draft === null ? h('div', { className: 'err' }, error) : null, shownHooks.length === 0
                ? h('div', { className: 'empty' }, hooks.length === 0
                    ? '还没有规则代码。可以让 Agent 在 memory_save 时带 hookCode，或点右上角「新建代码」。'
                    : '没有符合筛选条件的规则代码。')
                : h('div', { className: 'hook-list' }, shownHooks.map(renderCard)));
        }
        function SettingsTab() {
            const [settings, setSettings] = React.useState(null);
            const [error, setError] = React.useState('');
            const [notice, setNotice] = React.useState('');
            const [rulesCount, setRulesCount] = React.useState(null);
            const [dataNotice, setDataNotice] = React.useState('');
            React.useEffect(() => {
                api('settings').then(setSettings).catch((e) => setError(String(e.message || e)));
                api('status')
                    .then((status) => setRulesCount(status && status.rules ? status.rules : null))
                    .catch(() => setRulesCount(null));
            }, []);
            const exportAll = async () => {
                setDataNotice('');
                try {
                    const doc = await api('export');
                    const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `dsh-memory-${new Date().toISOString().slice(0, 10)}.json`;
                    a.click();
                    setTimeout(() => URL.revokeObjectURL(url), 2000);
                    setDataNotice(`已导出 ${doc.records.length} 条（${doc.records.length > 0 ? '含作用域与类型' : '暂无记忆'}）`);
                }
                catch (e) {
                    setDataNotice(`导出失败：${String(e.message || e)}`);
                }
            };
            const importFile = async (event) => {
                const file = event && event.target && event.target.files && event.target.files[0];
                if (!file)
                    return;
                setDataNotice('');
                try {
                    const text = await file.text();
                    const doc = JSON.parse(text);
                    const result = await api('import', doc);
                    const firstError = result.errors && result.errors.length > 0 ? `；${result.errors[0]}` : '';
                    setDataNotice(`导入完成：新增 ${result.imported}，跳过重复 ${result.skipped}，失败 ${result.rejected}${firstError}`);
                    if (result.imported > 0 && typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
                        try {
                            window.dispatchEvent(new CustomEvent('dsh-memory:refresh'));
                        }
                        catch (error) { noteClientError('client', error); }
                    }
                }
                catch (e) {
                    setDataNotice(`导入失败：${String(e.message || e)}`);
                }
                event.target.value = '';
            };
            const patch = (group, key, value) => {
                if (!settings)
                    return;
                const next = { ...settings, [group]: { ...settings[group], [key]: value } };
                setSettings(next);
                autoSave(next);
            };
            const autoSave = (next) => {
                if (autoSaveTimer !== null)
                    clearTimeout(autoSaveTimer);
                setError('');
                autoSaveTimer = setTimeout(async () => {
                    autoSaveTimer = null;
                    try {
                        await api('settings', next);
                        setNotice('已保存');
                        setTimeout(() => setNotice(''), 1500);
                        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
                            try {
                                window.dispatchEvent(new CustomEvent('dsh-memory:settings'));
                            }
                            catch (error) { noteClientError('client', error); }
                        }
                    }
                    catch (e) {
                        setError(String(e.message || e));
                    }
                }, 250);
            };
            if (!settings)
                return h('div', { className: 'empty' }, error || '加载设置…');
            return h('div', { className: 'setp' }, h('div', { className: 'sethead' }, h('div', { className: 'sethead-text' }, h('div', { className: 'sethead-title' }, '注入设置'), h('div', { className: 'sethead-sub' }, '修改后立即保存到 settings.json；开关旁显示当前状态，字段下方是说明。')), notice ? h('span', { className: 'sethead-saved' }, notice) : null), h('div', { className: 'setcards' }, SETTINGS_GROUPS.map((group) => h(SettingsCard, {
                key: group.key,
                group,
                value: settings[group.key] || {},
                rulesCount,
                patch,
                tags: settings.autoRecall && Array.isArray(settings.autoRecall.tags) ? settings.autoRecall.tags : [],
            }))), h('section', { className: 'setcard datacard' }, h('div', { className: 'setcard-head' }, h('div', { className: 'setcard-heading' }, h('div', { className: 'setcard-title' }, '数据'), h('div', { className: 'setcard-desc' }, '导出文本不含向量；导入按当前模型重新嵌入，并按「作用域 + 内容」去重。'))), h('div', { className: 'setcard-body data-body' }, h('div', { className: 'row' }, h('button', { onClick: exportAll }, '导出全部'), h('label', { className: 'set-field' }, '导入文件', h('input', { type: 'file', accept: '.json,application/json', onChange: importFile })), dataNotice ? h('span', { className: 'muted' }, dataNotice) : null))), error ? h('div', { className: 'err' }, error) : null);
        }
        function CreateForm({ scopes, onCancel, onCreated }) {
            const [scope, setScope] = React.useState('global');
            const [customScope, setCustomScope] = React.useState('');
            const [kind, setKind] = React.useState('note');
            const [content, setContent] = React.useState('');
            const [tags, setTags] = React.useState('');
            const [triggers, setTriggers] = React.useState('');
            const [importance, setImportance] = React.useState(0.6);
            const [ttlDays, setTtlDays] = React.useState(7);
            const [busy, setBusy] = React.useState(false);
            const [error, setError] = React.useState('');
            const scopeItems = [
                { value: 'global', label: '全局（global）' },
                ...scopes
                    .filter((s) => s.scope !== 'global')
                    .map((s) => ({ value: s.scope, label: s.label || scopeLabel(s.scope) })),
                { value: '__custom__', label: '自定义 / 指定作用域…' },
            ];
            const resolvedScope = scope === '__custom__' ? customScope.trim() : scope;
            const submit = async () => {
                setBusy(true);
                setError('');
                try {
                    await api('create', {
                        scope: resolvedScope,
                        kind,
                        content,
                        tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
                        ...(kind === 'procedure' ? { triggers: triggers.split(',').map((t) => t.trim()).filter(Boolean) } : {}),
                        importance: Number(importance),
                        ...(kind === 'state' && ttlTouched
                            ? { ttlMs: Math.max(1, Number(ttlDays) || 7) * 86400000 }
                            : (rec.expiredAt ? { expiresAt: Number(rec.expiredAt) } : {})),
                    });
                    setBusy(false);
                    onCreated();
                }
                catch (e) {
                    setError(String(e.message || e));
                    setBusy(false);
                }
            };
            return h('div', { className: 'create' }, h('div', { className: 'row' }, h(Dropdown, { items: scopeItems, value: scope, disabled: busy, onChange: setScope }), scope === '__custom__'
                ? h('input', {
                    type: 'text', style: { width: 260 },
                    placeholder: 'project:<路径> / session:<id> / 自定义名',
                    value: customScope, onChange: (e) => setCustomScope(e.target.value),
                })
                : null, h(Dropdown, {
                items: ['fact', 'decision', 'preference', 'procedure', 'note', 'rule', 'state'].map((k) => ({ value: k, label: k })),
                value: kind, disabled: busy, onChange: setKind,
            }), kind === 'rule' ? h('span', { className: 'warn' }, '规则会进入系统提示常驻段') : null, kind === 'state' ? h('span', { className: 'warn' }, '状态会带“使用前验证”前缀，过期后默认隐藏') : null), h('div', { className: 'row' }, h('textarea', {
                rows: 3,
                placeholder: '内容：一句自洽的话，脱离上下文也能读懂（写之前先搜一下有没有重复）',
                value: content, onChange: (e) => setContent(e.target.value),
            })), h('div', { className: 'row' }, h('label', { className: 'set-field' }, '标签 ', h('input', {
                type: 'text', style: { width: 190 }, placeholder: '逗号分隔，例如 pnpm, 工具链',
                value: tags, onChange: (e) => setTags(e.target.value),
            })), kind === 'procedure'
                ? h('label', { className: 'set-field' }, '触发词 ', h('input', {
                    type: 'text', style: { width: 190 }, placeholder: '工具名 / 关键词，例如 npm, deploy',
                    value: triggers, onChange: (e) => setTriggers(e.target.value),
                }))
                : null, h('label', null, '重要度 ', h('input', { type: 'number', min: 0, max: 1, step: 0.1, value: importance, onChange: (e) => setImportance(e.target.value) })), kind === 'state'
                ? h('label', null, '有效期(天) ', h('input', { type: 'number', min: 1, max: 365, step: 1, value: ttlDays, onChange: (e) => setTtlDays(e.target.value) }))
                : null, h('button', { onClick: submit, disabled: busy || content.trim() === '' || resolvedScope === '' }, busy ? '保存中…' : '保存'), h('button', { className: 'linkbtn', onClick: onCancel, disabled: busy }, '取消')), error ? h('div', { className: 'err' }, error) : null);
        }
        let clientCtx = null;
        const AUDIT_FOCUS_EVENT = 'dsh-memory:audit-focus';
        let pendingAuditFocus = null;
        function safeSlots() {
            try {
                return clientCtx?.get?.('slots');
            }
            catch {
                return undefined;
            }
        }
        function uiWorkspace() {
            try {
                return clientCtx?.get?.('uiWorkspace');
            }
            catch {
                return undefined;
            }
        }
        function openSessionById(id) {
            if (typeof id !== 'string' || id === '')
                return;
            try {
                const workspace = uiWorkspace();
                if (workspace && typeof workspace.openSession === 'function') {
                    workspace.openSession(id);
                    return;
                }
                if (typeof window !== 'undefined')
                    window.location.hash = `#/s/${encodeURIComponent(id)}`;
            }
            catch (error) { noteClientError('client', error); }
        }
        function currentSessionId() {
            try {
                const snapshot = uiWorkspace()?.sessions?.list?.getSnapshot?.();
                const rows = snapshot && snapshot.byId ? Object.values(snapshot.byId) : [];
                const current = rows.find((row) => row && row.retainedBy && (row.retainedBy.mainView ?? 0) > 0);
                return current && typeof current.id === 'string' ? current.id : undefined;
            }
            catch {
                return undefined;
            }
        }
        function auditEntryCallId(entry) {
            if (!entry || typeof entry !== 'object')
                return undefined;
            if (typeof entry.operationId === 'string' && entry.operationId !== '')
                return entry.operationId;
            const signalCall = entry.signal && typeof entry.signal.callId === 'string' ? entry.signal.callId : '';
            return signalCall !== '' ? signalCall : undefined;
        }
        function trajectoryRowCallId(row) {
            try {
                const raw = row && typeof row.getAttribute === 'function' ? row.getAttribute('data-trajectory-row-key') : '';
                if (typeof raw !== 'string' || raw === '')
                    return undefined;
                let key = raw;
                try {
                    key = decodeURIComponent(raw);
                }
                catch (error) { noteClientError('client', error); }
                const sep = '\u0000call\u0000';
                const at = key.indexOf(sep);
                if (at < 0)
                    return undefined;
                const rest = key.slice(at + sep.length);
                const cut = rest.indexOf('\u0000');
                const callId = cut < 0 ? rest : rest.slice(0, cut);
                return callId === '' ? undefined : callId;
            }
            catch {
                return undefined;
            }
        }
        function trajectoryRowClip(row) {
            try {
                if (!row || typeof row.closest !== 'function')
                    return null;
                const pane = row.closest('[class*="_tablePane"]');
                if (!pane)
                    return null;
                const paneRect = pane.getBoundingClientRect();
                if (paneRect.height <= 0)
                    return null;
                const table = row.closest('table');
                const head = table && typeof table.querySelector === 'function' ? table.querySelector('thead') : null;
                const headRect = head ? head.getBoundingClientRect() : null;
                let bottom = paneRect.bottom;
                const root = typeof row.closest === 'function' ? row.closest('[class*="_scrollBody"]') : null;
                let composer = null;
                try {
                    composer = root && typeof root.querySelector === 'function'
                        ? root.querySelector('[class*="_composerSeat"]')
                        : (typeof document !== 'undefined' ? document.querySelector('[class*="_composerSeat"]') : null);
                }
                catch {
                    composer = null;
                }
                if (composer !== null) {
                    const composerRect = composer.getBoundingClientRect();
                    if (composerRect.height > 0 && composerRect.top > paneRect.top) {
                        bottom = Math.min(bottom, composerRect.top);
                    }
                }
                return {
                    top: Math.max(paneRect.top, headRect ? headRect.bottom : paneRect.top),
                    bottom,
                };
            }
            catch {
                return null;
            }
        }
        function conversationStoreFor(sessionId) {
            if (typeof sessionId !== 'string' || sessionId === '')
                return undefined;
            try {
                const slots = safeSlots();
                const entries = slots?.entries?.('conversation.session') ?? [];
                const handle = entries.map((entry) => entry?.store).find((value) => value !== undefined);
                if (handle === undefined)
                    return undefined;
                const record = slots?._stores?.get?.(handle);
                const instances = record && record.instances;
                if (!(instances instanceof Map))
                    return undefined;
                const direct = instances.get(sessionId);
                if (direct !== undefined)
                    return direct;
                for (const [key, store] of instances) {
                    if (String(key) === sessionId || String(key).endsWith(sessionId))
                        return store;
                }
                if (instances.size === 1)
                    return [...instances.values()][0];
                return undefined;
            }
            catch {
                return undefined;
            }
        }
        function setConversationView(sessionId, view, focus) {
            const store = conversationStoreFor(sessionId);
            const actions = store && store.actions;
            if (!actions)
                return false;
            try {
                if (typeof actions.openView === 'function') {
                    actions.openView(view, focus);
                    return true;
                }
                if (typeof actions.setView === 'function') {
                    actions.setView(view);
                    return true;
                }
            }
            catch (error) { noteClientError('client', error); }
            return false;
        }
        async function jumpToTrajectory(sessionId, focus) {
            if (typeof sessionId !== 'string' || sessionId === '')
                return { opened: false, focused: false };
            openSessionById(sessionId);
            for (let attempt = 0; attempt < 40; attempt += 1) {
                const store = conversationStoreFor(sessionId);
                const actions = store && store.actions;
                if (actions) {
                    try {
                        if (focus !== undefined && typeof actions.openView === 'function') {
                            actions.openView('trajectory', focus);
                            return { opened: true, focused: true };
                        }
                        if (typeof actions.setView === 'function') {
                            actions.setView('trajectory');
                            return { opened: true, focused: false };
                        }
                    }
                    catch (error) { noteClientError('client', error); }
                }
                await new Promise((resolve) => setTimeout(resolve, 75));
            }
            return { opened: false, focused: false };
        }
        async function resolveAuditFocus(entry) {
            const direct = auditEntryCallId(entry);
            if (direct !== undefined)
                return direct;
            if (!entry || typeof entry.sessionId !== 'string' || entry.sessionId === '')
                return undefined;
            if (typeof entry.turn !== 'number' && typeof entry.step !== 'number')
                return undefined;
            try {
                const params = new URLSearchParams({ session: entry.sessionId });
                if (typeof entry.turn === 'number')
                    params.set('turn', String(entry.turn));
                if (typeof entry.step === 'number')
                    params.set('step', String(entry.step));
                const value = await api(`anchor?${params.toString()}`);
                return value && typeof value.callId === 'string' && value.callId !== '' ? value.callId : undefined;
            }
            catch {
                return undefined;
            }
        }
        async function jumpAuditEntryToTrajectory(entry) {
            if (!entry || typeof entry.sessionId !== 'string' || entry.sessionId === '') {
                return { opened: false, focused: false, reason: 'no_session' };
            }
            const focus = await resolveAuditFocus(entry);
            const result = await jumpToTrajectory(entry.sessionId, focus);
            return { ...result, reason: focus === undefined ? 'no_anchor' : 'focused' };
        }
        function requestAuditFocus(target) {
            pendingAuditFocus = target && typeof target === 'object' ? { ...target, at: Date.now() } : null;
            try {
                if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
                    window.dispatchEvent(new CustomEvent(AUDIT_FOCUS_EVENT, { detail: pendingAuditFocus }));
                }
            }
            catch (error) { noteClientError('client', error); }
        }
        function takeAuditFocus(audience) {
            const target = pendingAuditFocus;
            if (!target)
                return null;
            if (audience && target.audience && target.audience !== audience)
                return null;
            pendingAuditFocus = null;
            return target;
        }
        function peekAuditFocus(audience) {
            const target = pendingAuditFocus;
            if (!target)
                return null;
            if (audience && target.audience && target.audience !== audience)
                return null;
            return target;
        }
        const RECORD_FOCUS_EVENT = 'dsh-memory:record-focus';
        let pendingRecordFocus = null;
        function requestRecordFocus(target) {
            pendingRecordFocus = target && typeof target === 'object' ? { ...target, at: Date.now() } : null;
            try {
                if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
                    window.dispatchEvent(new CustomEvent(RECORD_FOCUS_EVENT, { detail: pendingRecordFocus }));
                }
            }
            catch (error) { noteClientError('client', error); }
        }
        function takeRecordFocus() {
            const target = pendingRecordFocus;
            if (!target)
                return null;
            pendingRecordFocus = null;
            return target;
        }
        function peekRecordFocus() {
            return pendingRecordFocus;
        }
        function openMemoryRecordPanel(id, scope, record) {
            if (typeof id !== 'string' || id === '')
                return 'none';
            requestRecordFocus({ id, scope: typeof scope === 'string' ? scope : '', record: record || null });
            try {
                const main = safeSlots()?.entries?.('main') ?? [];
                if (main.some((entry) => entry?.options?.key === 'memory')) {
                    try {
                        clientCtx?.get?.('layout')?.selectPanel?.('memory');
                    }
                    catch (error) { noteClientError('client', error); }
                    return 'panel';
                }
            }
            catch (error) { noteClientError('client', error); }
            try {
                const settings = clientCtx?.get?.('settings');
                const openSection = settings?.store?.actions?.openSection ?? settings?.actions?.openSection ?? settings?.openSection;
                if (typeof openSection === 'function') {
                    openSection('memory');
                    return 'settings';
                }
            }
            catch (error) { noteClientError('client', error); }
            try {
                clientCtx?.get?.('layout')?.selectPanel?.('settings');
            }
            catch (error) { noteClientError('client', error); }
            return 'settings';
        }
        function openMemoryAuditPanel(target) {
            const sessionId = target && typeof target.sessionId === 'string' ? target.sessionId : undefined;
            try {
                const main = safeSlots()?.entries?.('main') ?? [];
                if (main.some((entry) => entry?.options?.key === 'memory')) {
                    requestAuditFocus({ ...target, audience: 'panel' });
                    try {
                        clientCtx?.get?.('layout')?.selectPanel?.('memory');
                    }
                    catch (error) { noteClientError('client', error); }
                    return 'panel';
                }
            }
            catch (error) { noteClientError('client', error); }
            try {
                const views = safeSlots()?.entries?.('conversation.view') ?? [];
                const hasView = views.some((entry) => entry?.options?.id === 'memory');
                if (hasView && sessionId !== undefined && conversationStoreFor(sessionId) !== undefined) {
                    requestAuditFocus({ ...target, audience: 'view' });
                    if (setConversationView(sessionId, 'memory'))
                        return 'view';
                }
            }
            catch (error) { noteClientError('client', error); }
            requestAuditFocus({ ...target, audience: 'panel' });
            try {
                clientCtx?.get?.('layout')?.selectPanel?.('settings');
            }
            catch (error) { noteClientError('client', error); }
            return 'settings';
        }
        const AUDIT_CHANNEL_META = {
            digest: '摘要', recall: '召回', rules: '规则', rules_delta: '规则增量',
            policy: '策略', nudge: '提醒', signal: '信号', lifecycle: '生命周期',
        };
        const AUDIT_OUTCOME_META = {
            success: { label: '成功', tone: 'ok' },
            failed: { label: '失败', tone: 'bad' },
            skipped: { label: '跳过', tone: 'mute' },
            partial: { label: '部分', tone: 'warn' },
            unknown: { label: '未知', tone: 'mute' },
        };
        const AUDIT_DELIVERY_META = {
            appended: { label: '已投递', tone: 'ok' },
            suppressed: { label: '被抑制', tone: 'warn' },
            rejected: { label: '被拒绝', tone: 'bad' },
            not_attempted: { label: '未尝试', tone: 'mute' },
            unknown: { label: '未确认', tone: 'mute' },
        };
        function readAuditSession() {
            try {
                return window.localStorage.getItem('dsh-memory:audit-session') || '';
            }
            catch {
                return '';
            }
        }
        function writeAuditSession(value) {
            try {
                if (value)
                    window.localStorage.setItem('dsh-memory:audit-session', value);
                else
                    window.localStorage.removeItem('dsh-memory:audit-session');
            }
            catch (error) { noteClientError('client', error); }
        }
        function auditChannelLabel(channel) {
            return AUDIT_CHANNEL_META[channel] || String(channel || '未知');
        }
        function auditOutcomeMeta(outcome) {
            return AUDIT_OUTCOME_META[outcome] || { label: String(outcome || '未知'), tone: 'mute' };
        }
        function auditDeliveryMeta(entry) {
            const delivery = entry && entry.delivery;
            if (!delivery || !delivery.status)
                return { label: '未记录', tone: 'mute', detail: '' };
            let meta = AUDIT_DELIVERY_META[delivery.status] || { label: String(delivery.status), tone: 'mute' };
            if (delivery.status === 'unknown' && entry.reasonCode === 'prepared') {
                meta = { label: '已准备（投递未确认）', tone: 'warn' };
            }
            const reason = delivery.suppressedBy ? `（${delivery.suppressedBy}）` : '';
            return { ...meta, detail: reason };
        }
        function auditPill(text, tone, title) {
            return h('span', { className: `audit-pill ${tone || 'mute'}`, ...(title ? { title } : {}) }, text);
        }
        function auditBudgetOf(entry) {
            const budgets = entry && entry.budgets ? entry.budgets : null;
            if (!budgets)
                return null;
            const name = Object.keys(budgets)[0];
            return name ? { name, ...budgets[name] } : null;
        }
        function auditSummaryLine(entry) {
            if (!entry)
                return '';
            if (entry.kind === 'delivery') {
                const meta = auditDeliveryMeta(entry);
                return `${meta.label}${meta.detail}${entry.delivery && entry.delivery.textChars ? ` · ${entry.delivery.textChars} 字符` : ''}`;
            }
            if (entry.kind === 'signal') {
                if (entry.stage === 'tool_call')
                    return `记忆工具调用${entry.signal && entry.signal.tool ? ` · ${entry.signal.tool}` : ''}`;
                const stage = entry.stage === 'signal_consumed' ? '信号已消费' : entry.stage === 'signal_dropped' ? '信号被丢弃' : '信号已排队';
                return `${stage}${entry.signal && entry.signal.reason ? ` · ${entry.signal.reason}` : ''}`;
            }
            if (entry.error)
                return `失败：${entry.error.code}（${entry.error.stage}）`;
            if (entry.reasonCode === 'no_candidates')
                return '没有候选';
            if (entry.reasonCode === 'all_omitted')
                return '候选全部被省略';
            if (entry.reasonCode === 'deduped')
                return '全部命中已注入去重';
            if (entry.reasonCode === 'retrieval_failed')
                return '检索失败';
            if (entry.selected && entry.selected.count > 0)
                return `选中 ${entry.selected.count} 条`;
            return entry.reasonCode || '—';
        }
        async function copyAuditText(text, setNotice) {
            try {
                if (navigator?.clipboard?.writeText) {
                    await navigator.clipboard.writeText(text);
                    setNotice('已复制');
                    setTimeout(() => setNotice(''), 2200);
                    return;
                }
            }
            catch (error) { noteClientError('client', error); }
            setNotice('复制失败：浏览器不允许访问剪贴板');
        }
        const AUDIT_RANGE_META = [
            { value: '', label: '全部时间', ms: null },
            { value: '15m', label: '近 15 分钟', ms: 15 * 60000 },
            { value: '1h', label: '近 1 小时', ms: 60 * 60000 },
            { value: '24h', label: '近 24 小时', ms: 24 * 60 * 60000 },
            { value: '7d', label: '近 7 天', ms: 7 * 24 * 60 * 60000 },
            { value: '30d', label: '近 30 天', ms: 30 * 24 * 60 * 60000 },
            { value: 'custom', label: '自定义日期…', ms: null },
        ];
        const AUDIT_OMIT_LABEL = {
            top_k: '条数上限', budget: '预算', superseded: '已退役', expired: '已过期',
            tag_mismatch: '标签不匹配', dedup: '去重', excluded: '被排除', skipped: '跳过', conflict: '冲突（保留更重要/更新的一条）',
        };
        function AuditTab({ scopes, records = [], openRecord, openSession, sessionInfo, audience = 'panel', lockSession, openTrajectory, }) {
            const [entries, setEntries] = React.useState([]);
            const [stats, setStats] = React.useState(null);
            const [total, setTotal] = React.useState(0);
            const [nextCursor, setNextCursor] = React.useState(null);
            const [cursorStack, setCursorStack] = React.useState([]);
            const [cursor, setCursor] = React.useState('');
            const [loading, setLoading] = React.useState(true);
            const [error, setError] = React.useState('');
            const [copyNotice, setCopyNotice] = React.useState('');
            const [exportNotice, setExportNotice] = React.useState('');
            const [focusNotice, setFocusNotice] = React.useState('');
            const [focusBusy, setFocusBusy] = React.useState(false);
            const [autoRefresh, setAutoRefresh] = React.useState(true);
            const [refreshMs, setRefreshMs] = React.useState(500);
            const loadingRef = React.useRef(false);
            const [session, setSession] = React.useState(lockSession || readAuditSession());
            const [channel, setChannel] = React.useState('');
            const [outcome, setOutcome] = React.useState('');
            const [trigger, setTrigger] = React.useState('');
            const [search, setSearch] = React.useState('');
            const [problem, setProblem] = React.useState(false);
            const [range, setRange] = React.useState('');
            const [since, setSince] = React.useState('');
            const [until, setUntil] = React.useState('');
            const [selectedId, setSelectedId] = React.useState(null);
            const [reloadTick, setReloadTick] = React.useState(0);
            const [tip, setTip] = React.useState(null);
            const [recordCache, setRecordCache] = React.useState({});
            const tipTimer = React.useRef(null);
            const hideTimer = React.useRef(null);
            const effectiveSession = lockSession || session;
            function queryParams(cursorValue) {
                const params = new URLSearchParams();
                if (effectiveSession)
                    params.set('session', effectiveSession);
                if (channel)
                    params.set('channel', channel);
                if (outcome)
                    params.set('outcome', outcome);
                if (trigger.trim())
                    params.set('trigger', trigger.trim());
                const needle = search.trim();
                if (needle) {
                    if (needle.startsWith('trace:'))
                        params.set('trace', needle.slice(6).trim());
                    else if (needle.startsWith('op:'))
                        params.set('operation', needle.slice(3).trim());
                    else
                        params.set('memory', needle);
                }
                if (problem)
                    params.set('problem', '1');
                const rangeMeta = AUDIT_RANGE_META.find((item) => item.value === range);
                if (rangeMeta && rangeMeta.ms !== null)
                    params.set('since', String(Date.now() - rangeMeta.ms));
                if (range === 'custom') {
                    if (since)
                        params.set('since', String(new Date(`${since}T00:00:00`).getTime()));
                    if (until)
                        params.set('until', String(new Date(`${until}T23:59:59.999`).getTime()));
                }
                if (cursorValue)
                    params.set('cursor', cursorValue);
                params.set('limit', '50');
                return params;
            }
            async function load(cursorValue, stack, options = {}) {
                const silent = options.silent === true;
                if (silent && loadingRef.current)
                    return;
                loadingRef.current = true;
                if (!silent) {
                    setLoading(true);
                    setError('');
                }
                try {
                    const value = await api(`audit?${queryParams(cursorValue)}`);
                    const list = Array.isArray(value.entries) ? value.entries : [];
                    setEntries(list);
                    setStats(value.stats || null);
                    setTotal(typeof value.total === 'number' ? value.total : list.length);
                    setNextCursor(typeof value.nextCursor === 'string' ? value.nextCursor : null);
                    setCursor(cursorValue || '');
                    if (stack !== undefined)
                        setCursorStack(stack);
                    if (selectedId !== null && !list.some((entry) => entry.id === selectedId)) {
                        setSelectedId(null);
                        setCopyNotice('');
                    }
                    if (silent)
                        setError('');
                }
                catch (e) {
                    setError(String(e.message || e));
                    if (!silent)
                        setEntries([]);
                }
                loadingRef.current = false;
                if (!silent)
                    setLoading(false);
            }
            React.useEffect(() => { load('', []); }, [reloadTick]);
            React.useEffect(() => {
                const applyFocus = () => {
                    const target = takeAuditFocus(audience);
                    if (!target)
                        return;
                    if (!lockSession && typeof target.sessionId === 'string' && target.sessionId !== '') {
                        setSession(target.sessionId);
                        writeAuditSession(target.sessionId);
                    }
                    if (typeof target.callId === 'string' && target.callId !== '') {
                        setSearch(`op:${target.callId}`);
                        setFocusNotice(`已定位到轨迹调用 ${target.callId.slice(0, 12)}`);
                    }
                    else if (!lockSession) {
                        setSearch('');
                    }
                    if (typeof target.entryId === 'string' && target.entryId !== '')
                        setSelectedId(target.entryId);
                    setReloadTick((n) => n + 1);
                };
                applyFocus();
                const onFocus = () => applyFocus();
                try {
                    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function')
                        window.addEventListener(AUDIT_FOCUS_EVENT, onFocus);
                }
                catch (error) { noteClientError('client', error); }
                return () => {
                    try {
                        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function')
                            window.removeEventListener(AUDIT_FOCUS_EVENT, onFocus);
                    }
                    catch (error) { noteClientError('client', error); }
                };
            }, [audience, lockSession]);
            React.useEffect(() => {
                if (!autoRefresh)
                    return undefined;
                const timer = setInterval(() => {
                    if (typeof document !== 'undefined' && document.hidden)
                        return;
                    load(cursor, cursorStack, { silent: true });
                }, refreshMs);
                return () => clearInterval(timer);
            }, [autoRefresh, refreshMs, cursor, cursorStack, effectiveSession, channel, outcome, trigger, search, problem, range, since, until]);
            const resetAndReload = () => { setCursor(''); setCursorStack([]); setReloadTick((n) => n + 1); };
            const selected = selectedId === null ? null : entries.find((entry) => entry.id === selectedId) || null;
            const recordMap = {};
            for (const rec of records)
                if (rec && rec.id)
                    recordMap[rec.id] = rec;
            for (const [id, rec] of Object.entries(recordCache))
                if (!recordMap[id])
                    recordMap[id] = rec;
            const findRecord = (id) => {
                if (recordMap[id])
                    return recordMap[id];
                return records.find((rec) => rec && rec.id && rec.id.startsWith(id)) || recordCache[id];
            };
            const fetchRecord = async (id) => {
                const known = findRecord(id);
                if (known)
                    return known;
                try {
                    const value = await api(`records?id=${encodeURIComponent(id)}`);
                    const rec = Array.isArray(value.records) ? value.records[0] : undefined;
                    if (rec !== undefined)
                        setRecordCache((prev) => ({ ...prev, [rec.id]: rec, [id]: rec }));
                    return rec;
                }
                catch {
                    return undefined;
                }
            };
            const clearTipTimers = () => {
                if (tipTimer.current !== null) {
                    clearTimeout(tipTimer.current);
                    tipTimer.current = null;
                }
                if (hideTimer.current !== null) {
                    clearTimeout(hideTimer.current);
                    hideTimer.current = null;
                }
            };
            React.useEffect(() => () => clearTipTimers(), []);
            const positionForAnchor = (element) => {
                const width = typeof window !== 'undefined' ? window.innerWidth : 1200;
                const height = typeof window !== 'undefined' ? window.innerHeight : 800;
                const rect = element && typeof element.getBoundingClientRect === 'function' ? element.getBoundingClientRect() : null;
                if (rect === null)
                    return { x: 12, y: 12 };
                const tipWidth = Math.min(380, width - 24);
                const tipHeight = 240;
                const x = Math.max(12, Math.min(rect.left, width - tipWidth - 12));
                let y = rect.bottom + 8;
                if (y + tipHeight > height - 12)
                    y = Math.max(12, rect.top - tipHeight - 8);
                return { x, y };
            };
            const scheduleTip = (build, element) => {
                clearTipTimers();
                if (tip !== null && tip.id !== build().id)
                    setTip(null);
                tipTimer.current = setTimeout(() => {
                    tipTimer.current = null;
                    setTip({ ...build(), ...positionForAnchor(element) });
                }, 350);
            };
            const cancelHideTip = () => {
                if (hideTimer.current !== null) {
                    clearTimeout(hideTimer.current);
                    hideTimer.current = null;
                }
            };
            const scheduleHideTip = () => {
                if (tipTimer.current !== null) {
                    clearTimeout(tipTimer.current);
                    tipTimer.current = null;
                }
                cancelHideTip();
                hideTimer.current = setTimeout(() => { hideTimer.current = null; setTip(null); }, 220);
            };
            const hideTip = () => { clearTipTimers(); setTip(null); };
            const showMemoryTip = (id, element) => {
                const known = findRecord(id);
                const box = { record: known };
                scheduleTip(() => ({ type: 'memory', id, record: box.record, loading: box.record === undefined }), element);
                if (known === undefined) {
                    fetchRecord(id).then((record) => {
                        if (record === undefined)
                            return;
                        box.record = record;
                        setTip((prev) => prev !== null && prev.id === id ? { ...prev, record, loading: false } : prev);
                    });
                }
            };
            const showSessionTip = (id, element) => {
                const summary = typeof sessionInfo === 'function' ? (() => { try {
                    return sessionInfo(id);
                }
                catch {
                    return undefined;
                } })() : undefined;
                scheduleTip(() => ({ type: 'session', id, summary }), element);
            };
            const openMemoryId = async (id) => {
                const record = findRecord(id) || await fetchRecord(id);
                hideTip();
                if (typeof openRecord === 'function')
                    openRecord(record?.id ?? id, record?.scope, record);
            };
            const openSessionId = (id) => {
                hideTip();
                if (typeof openSession === 'function')
                    openSession(id);
            };
            const idChip = (id, tone = '', title = undefined) => h('button', {
                key: `${tone}:${id}`,
                className: 'audit-id' + (tone ? ` ${tone}` : ''),
                'aria-label': title || id,
                onMouseEnter: (event) => showMemoryTip(id, event.currentTarget),
                onMouseLeave: scheduleHideTip,
                onClick: () => openMemoryId(id),
            }, id.length > 12 ? `${id.slice(0, 8)}…${id.slice(-4)}` : id);
            const prepared = entries.filter((entry) => entry.delivery && entry.delivery.status === 'unknown' && entry.reasonCode === 'prepared').length;
            const suppressed = entries.filter((entry) => entry.delivery && (entry.delivery.status === 'suppressed' || entry.delivery.status === 'not_attempted')).length;
            const failed = entries.filter((entry) => entry.outcome === 'failed').length;
            const persistence = stats && stats.persistence ? stats.persistence : 'memory';
            const capacity = stats && typeof stats.capacity === 'number' ? stats.capacity : null;
            const dropped = stats && typeof stats.dropped === 'number' ? stats.dropped : 0;
            const writeErrors = stats && typeof stats.writeErrors === 'number' ? stats.writeErrors : 0;
            const sessionOptions = [{ value: '', label: '全部会话（显式）' }]
                .concat((scopes || []).filter((scope) => scope.scope?.startsWith('session:')).map((scope) => ({
                value: scope.scope.slice('session:'.length),
                label: scope.label || scopeDisplayName(scope.scope),
            })));
            if (effectiveSession && !sessionOptions.some((item) => item.value === effectiveSession)) {
                sessionOptions.push({ value: effectiveSession, label: scopeDisplayName(`session:${effectiveSession}`) });
            }
            const channelOptions = [{ value: '', label: '全部通道' }].concat(Object.keys(AUDIT_CHANNEL_META).map((key) => ({ value: key, label: AUDIT_CHANNEL_META[key] })));
            const outcomeOptions = [{ value: '', label: '全部结果' }].concat(Object.keys(AUDIT_OUTCOME_META).map((key) => ({ value: key, label: AUDIT_OUTCOME_META[key].label })));
            const rangeOptions = AUDIT_RANGE_META.map((item) => ({ value: item.value, label: item.label }));
            const refreshOptions = [500, 1000, 2000, 5000, 10000].map((ms) => ({ value: String(ms), label: `${ms / 1000} 秒` }));
            const exportAudit = async (format) => {
                setExportNotice('');
                try {
                    const res = await fetch(`${API}/audit/export?${queryParams('')}&format=${format}`);
                    if (!res.ok)
                        throw new Error(`HTTP ${res.status}`);
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `dsh-memory-audit.${format}`;
                    link.click();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    setExportNotice(`已导出当前筛选（${format.toUpperCase()}）。`);
                    setTimeout(() => setExportNotice(''), 2200);
                }
                catch (e) {
                    setExportNotice(`导出失败：${String(e.message || e)}`);
                }
            };
            const banner = [];
            if (persistence === 'memory') {
                banner.push(h('div', { className: 'audit-banner', key: 'mem' }, `内存模式：重启后记录不会保留${capacity === null ? '' : `；当前容量 ${capacity} 条`}${dropped > 0 ? `，已有 ${dropped} 条被容量策略丢弃` : ''}。`));
            }
            else if (persistence === 'degraded') {
                banner.push(h('div', { className: 'audit-banner bad', key: 'deg' }, '审计存储处于降级状态：部分记录可能缺失。'));
            }
            if (writeErrors > 0) {
                banner.push(h('div', { className: 'audit-banner bad', key: 'err' }, `审计写入失败 ${writeErrors} 次；面板数据可能不完整。`));
            }
            const filterActive = Boolean(effectiveSession || channel || outcome || trigger || search || problem || range);
            const toolbar = h('div', { className: 'audit-toolbar' }, h('div', { className: 'audit-filter-row' }, lockSession
                ? h('span', { className: 'audit-pill mute', title: lockSession }, scopeDisplayName(`session:${lockSession}`))
                : h(Dropdown, {
                    items: sessionOptions, value: session, disabled: loading,
                    onChange: (next) => { setSession(next); writeAuditSession(next); resetAndReload(); },
                }), h(Dropdown, {
                items: channelOptions, value: channel, disabled: loading,
                onChange: (next) => { setChannel(next); resetAndReload(); },
            }), h(Dropdown, {
                items: outcomeOptions, value: outcome, disabled: loading,
                onChange: (next) => { setOutcome(next); resetAndReload(); },
            }), h(Dropdown, {
                items: rangeOptions, value: range, disabled: loading,
                onChange: (next) => { setRange(next); resetAndReload(); },
            }), h('input', {
                type: 'search', className: 'audit-search', placeholder: '搜索 memory / trace: / op:', value: search,
                'aria-label': '按 memory / trace / operation ID 搜索',
                onChange: (e) => setSearch(e.target.value),
                onKeyDown: (e) => { if (e.key === 'Enter')
                    resetAndReload(); },
            }), h('span', { className: 'audit-switch' }, h(Switch, { checked: problem, disabled: loading, label: '仅看问题', onChange: (next) => { setProblem(next); resetAndReload(); } }), '仅看问题'), h('span', { className: 'spacer' }), h('button', { disabled: loading, onClick: () => setReloadTick((n) => n + 1) }, loading ? '刷新中…' : '刷新')), h('div', { className: 'audit-filter-row audit-filter-sub' }, h('span', { className: 'audit-switch' }, h(Switch, { checked: autoRefresh, disabled: loading, label: '自动刷新', onChange: (next) => setAutoRefresh(next) }), '自动刷新'), h(Dropdown, {
                items: refreshOptions, value: String(refreshMs), disabled: loading || !autoRefresh,
                onChange: (next) => setRefreshMs(Number(next)),
            }), h('input', {
                type: 'text', className: 'audit-trigger', placeholder: '触发源', value: trigger,
                'aria-label': '按触发源筛选',
                onChange: (e) => setTrigger(e.target.value),
                onKeyDown: (e) => { if (e.key === 'Enter')
                    resetAndReload(); },
            }), range === 'custom'
                ? h('input', {
                    type: 'text', className: 'audit-date', placeholder: '开始 YYYY-MM-DD', value: since,
                    'aria-label': '自定义开始日期', inputMode: 'numeric',
                    onChange: (e) => setSince(e.target.value),
                    onKeyDown: (e) => { if (e.key === 'Enter')
                        resetAndReload(); },
                })
                : null, range === 'custom' ? h('span', { className: 'audit-range-sep' }, '→') : null, range === 'custom'
                ? h('input', {
                    type: 'text', className: 'audit-date', placeholder: '结束 YYYY-MM-DD', value: until,
                    'aria-label': '自定义结束日期', inputMode: 'numeric',
                    onChange: (e) => setUntil(e.target.value),
                    onKeyDown: (e) => { if (e.key === 'Enter')
                        resetAndReload(); },
                })
                : null, filterActive
                ? h('button', { className: 'linkbtn', onClick: () => {
                        setSession(lockSession || '');
                        if (!lockSession)
                            writeAuditSession('');
                        setChannel('');
                        setOutcome('');
                        setTrigger('');
                        setSearch('');
                        setProblem(false);
                        setRange('');
                        setSince('');
                        setUntil('');
                        resetAndReload();
                    } }, '清空筛选')
                : null, h('span', { className: 'spacer' }), h('button', { disabled: loading, onClick: () => exportAudit('jsonl') }, '导出 JSONL'), h('button', { disabled: loading, onClick: () => exportAudit('json') }, '导出 JSON'), exportNotice ? h('span', { className: 'audit-inline-note' }, exportNotice) : null));
            const row = (entry) => {
                const delivery = auditDeliveryMeta(entry);
                const outcomeMeta = auditOutcomeMeta(entry.outcome);
                const budget = auditBudgetOf(entry);
                const picked = entry.selected ? entry.selected.count : 0;
                const omitted = Array.isArray(entry.omitted) ? entry.omitted.length : 0;
                const candidates = typeof entry.candidates === 'number' ? entry.candidates : '—';
                return h('button', {
                    key: entry.id,
                    className: 'audit-row' + (entry.id === selectedId ? ' on' : ''),
                    onClick: () => { setSelectedId(entry.id); setCopyNotice(''); },
                }, h('span', { className: 'm t col-time', title: fmtTime(entry.at) }, shortTime(entry.at)), h('span', { className: 'm col-channel' }, h('b', { className: 'ch' }, auditChannelLabel(entry.channel)), h('span', { className: 'trig' }, ` · ${entry.kind || 'event'}`)), h('span', { className: 'm trig col-trigger', title: `${entry.trigger || ''} ${entry.phase || ''}` }, `${entry.trigger || '—'}${entry.phase ? ` / ${entry.phase}` : ''}`), h('span', { className: 'm nums col-nums' }, `${candidates} / ${picked} / ${omitted}`), h('span', { className: 'm col-budget' }, budget
                    ? h('span', { className: 'audit-budget-compact' }, h('span', { className: 'bar' }, h('i', { className: budget.over ? 'over' : '', style: { width: `${budget.budget > 0 ? Math.min(100, Math.round((budget.used / budget.budget) * 100)) : 100}%` } })), h('span', { className: 'num' }, `${budget.used}/${budget.budget}`))
                    : h('span', { className: 'muted' }, '—')), h('span', { className: 'm del col-delivery' }, auditPill(delivery.label + delivery.detail, delivery.tone, delivery.detail || undefined)), h('span', { className: 'm col-outcome' }, auditPill(outcomeMeta.label, outcomeMeta.tone)));
            };
            const detail = selected ? (() => {
                const delivery = auditDeliveryMeta(selected);
                const budgetRows = Object.entries(selected.budgets || {}).map(([name, budget]) => {
                    const pct = budget.budget > 0 ? Math.min(100, Math.round((budget.used / budget.budget) * 100)) : 100;
                    return h('div', { className: 'audit-budget', key: name }, h('span', null, name), h('span', { className: 'bar' }, h('i', { className: budget.over ? 'over' : '', style: { width: `${pct}%` } })), h('span', { className: 'num' }, `${budget.used}/${budget.budget}${budget.over ? ' 超' : ''}`));
                });
                const selectedIds = selected.selected ? selected.selected.contentIds : (selected.contentIds || []);
                const hintIds = selected.selected ? selected.selected.hintIds : (selected.hintIds || []);
                const newlyAddedIds = selected.selected && Array.isArray(selected.selected.newlyAddedIds) ? selected.selected.newlyAddedIds : [];
                const omitted = Array.isArray(selected.omitted) ? selected.omitted : [];
                const dedupIds = selected.dedup && Array.isArray(selected.dedup.ids) ? selected.dedup.ids : [];
                const omitGroups = new Map();
                for (const item of omitted) {
                    const reason = item.reason || 'other';
                    if (!omitGroups.has(reason))
                        omitGroups.set(reason, []);
                    omitGroups.get(reason).push(item);
                }
                const sameIdSet = (a, b) => a.length === b.length && a.every((id) => b.includes(id));
                const idGroup = (label, ids, tone, empty = '无', titleOf = undefined) => h('div', { className: 'audit-id-group' }, h('div', { className: 'audit-id-group-title' }, h('span', null, label), h('b', null, String(ids.length))), ids.length > 0
                    ? h('div', { className: 'audit-flat' }, ids.map((id) => idChip(id, tone, titleOf ? titleOf(id) : undefined)))
                    : h('span', { className: 'audit-id-sub' }, empty));
                const kv = (label, value) => (value === undefined || value === null || value === '')
                    ? null
                    : [h('span', { className: 'k', key: `k-${label}` }, label), h('span', { className: 'v', key: `v-${label}` }, String(value))];
                const sessionNode = selected.sessionId
                    ? [h('span', { className: 'k', key: 'k-session' }, '会话'),
                        h('span', { className: 'v', key: 'v-session' }, h('button', {
                            className: 'audit-id',
                            'aria-label': selected.sessionId,
                            onMouseEnter: (event) => showSessionTip(selected.sessionId, event.currentTarget),
                            onMouseLeave: scheduleHideTip,
                            onClick: () => openSessionId(selected.sessionId),
                        }, selected.sessionId))]
                    : null;
                const directCall = auditEntryCallId(selected);
                const hasStep = typeof selected.turn === 'number' || typeof selected.step === 'number';
                const jumpTarget = directCall !== undefined
                    ? `callId ${directCall}`
                    : hasStep ? `第 ${selected.turn ?? '?'} 轮 / 第 ${selected.step ?? '?'} 步（按步查找）` : undefined;
                const onJump = async () => {
                    if (!selected.sessionId)
                        return;
                    setFocusBusy(true);
                    setFocusNotice('');
                    try {
                        const focus = await resolveAuditFocus(selected);
                        if (typeof openTrajectory === 'function') {
                            const result = await openTrajectory(focus, selected);
                            if (result && result.focused === true)
                                setFocusNotice('已定位到轨迹');
                            else if (result && result.opened === true)
                                setFocusNotice('已切到轨迹页（未找到精确锚点）');
                            else if (result === undefined)
                                setFocusNotice(focus === undefined ? '已切到轨迹页（这条没有精确锚点）' : '已定位到轨迹');
                            else
                                setFocusNotice('定位失败');
                            return;
                        }
                        const result = await jumpAuditEntryToTrajectory(selected);
                        setFocusNotice(result.focused ? '已定位到轨迹' : result.opened ? '已切到轨迹页（未找到精确锚点）' : '打开轨迹失败');
                    }
                    catch {
                        setFocusNotice('定位失败');
                    }
                    finally {
                        setFocusBusy(false);
                    }
                };
                const json = JSON.stringify(selected, null, 2);
                return h('div', { className: 'audit-detail' }, h('div', { className: 'audit-detail-head' }, h('b', null, auditSummaryLine(selected)), h('span', { className: 'spacer' }), selected.sessionId
                    ? h('button', {
                        className: 'audit-jump',
                        disabled: focusBusy,
                        title: jumpTarget === undefined ? '切到该会话的轨迹页（本条没有 callId/turn/step 锚点）' : `在轨迹中定位：${jumpTarget}`,
                        onClick: onJump,
                    }, focusBusy ? '定位中…' : '在轨迹中定位')
                    : null, h('button', { className: 'linkbtn', onClick: () => copyAuditText(selected.id, setCopyNotice) }, '复制 ID'), copyNotice ? h('span', { className: 'audit-inline-note' }, copyNotice) : null, h('button', { className: 'audit-close', title: '关闭', onClick: () => { setSelectedId(null); setCopyNotice(''); } }, '×')), focusNotice ? h('div', { className: 'audit-jump-note' }, focusNotice) : null, h('div', { className: 'audit-kv' }, kv('事件', selected.id), kv('序号', selected.seq), kv('时间', fmtTime(selected.at)), kv('schema', selected.schemaVersion || '旧版'), sessionNode, kv('step', selected.step), kv('轨迹锚点', jumpTarget), kv('通道', `${auditChannelLabel(selected.channel)} / ${selected.kind}`), kv('阶段', selected.stage), kv('触发', selected.trigger), kv('phase', selected.phase), kv('原因', selected.reasonCode), kv('作用域', (selected.scopes || []).join(' → '))), selected.query ? h('div', { className: 'audit-sec' }, h('div', { className: 'audit-sec-title' }, '查询（已脱敏）'), h('div', null, selected.query.text || '（文本已脱敏/为空）'), h('div', { className: 'muted' }, `${selected.query.chars} 字符${selected.query.redacted ? ' · 命中凭据脱敏' : ''}${selected.query.hash ? ` · ${selected.query.hash}` : ''}`)) : null, selected.filter ? h('div', { className: 'audit-sec' }, h('div', { className: 'audit-sec-title' }, '检索与过滤'), h('div', { className: 'audit-kv' }, kv('原始命中', selected.filter.rawHits), kv('标签过滤', selected.filter.tagFiltered), kv('退役排除', selected.filter.supersededExcluded), kv('最终候选', selected.filter.candidates), kv('图增强多跳', selected.graph && selected.graph.expanded !== undefined ? selected.graph.expanded : undefined))) : null, h('div', { className: 'audit-sec' }, h('div', { className: 'audit-sec-title' }, '选择与省略'), h('div', { className: 'audit-kv' }, kv('候选', selected.candidates), kv('选中', selectedIds.length), kv('新增', selected.selected && selected.selected.newlyAddedIds ? selected.selected.newlyAddedIds.length : '—'), kv('hint', hintIds.length), kv('省略', omitted.length), kv('去重跳过', selected.dedup ? selected.dedup.skipped : '—')), idGroup(selected.channel === 'rules' ? '选中规则' : '选中正文', selectedIds, '', '没有选中 ID'), (() => {
                    const graphIds = selected.graph && Array.isArray(selected.graph.ids) ? selected.graph.ids : [];
                    return graphIds.length > 0 ? idGroup('图增强联想（补召回）', graphIds, '', '无') : null;
                })(), h('div', { className: 'audit-id-sub' }, '候选中的可枚举 ID = 选中 + 省略；标签过滤 / 退役排除只在上方计数里。'), newlyAddedIds.length > 0 && !sameIdSet(newlyAddedIds, selectedIds)
                    ? idGroup('本次新增到消息', newlyAddedIds, '', '无')
                    : null, hintIds.length > 0 ? idGroup('标签索引（只给 ID，未注入正文）', hintIds, '', '无') : null, ...Array.from(omitGroups.entries()).map(([reason, items]) => idGroup(`省略 · ${AUDIT_OMIT_LABEL[reason] || reason}`, items.map((item) => item.id), 'omit', '无', (id) => {
                    const item = items.find((entry) => entry.id === id);
                    return `${id}${item && item.tags && item.tags.length > 0 ? ` · ${item.tags.join(', ')}` : ''}`;
                })), dedupIds.length > 0 ? idGroup('去重跳过', dedupIds, 'dedup', '无') : null, selectedIds.length + hintIds.length + omitted.length + dedupIds.length === 0
                    ? h('div', { className: 'audit-id-sub' }, '这条事件没有可枚举的记忆 ID。')
                    : null), budgetRows.length > 0 ? h('div', { className: 'audit-sec' }, h('div', { className: 'audit-sec-title' }, '预算'), ...budgetRows) : null, selected.delivery ? h('div', { className: 'audit-sec' }, h('div', { className: 'audit-sec-title' }, '投递'), h('div', { className: 'audit-kv' }, kv('状态', delivery.label + delivery.detail), kv('appended', selected.delivery.appended === null ? '未知' : String(selected.delivery.appended)), kv('抑制原因', selected.delivery.suppressedBy), kv('字符数', selected.delivery.textChars), kv('内容 hash', selected.delivery.textHash))) : null, selected.error ? h('div', { className: 'audit-sec' }, h('div', { className: 'audit-sec-title' }, '失败'), h('div', null, `${selected.error.stage} / ${selected.error.code}`), h('div', { className: 'muted' }, '审计只保留稳定错误码，不包含堆栈或异常原文。')) : null, selected.signal ? h('div', { className: 'audit-sec' }, h('div', { className: 'audit-sec-title' }, '信号'), h('div', { className: 'audit-kv' }, kv('key', selected.signal.key), kv('reason', selected.signal.reason), kv('tool', selected.signal.tool), kv('tag', selected.signal.tag), kv('errorClass', selected.signal.errorClass), kv('source', selected.signal.source))) : null, h('details', { className: 'audit-sec' }, h('summary', { className: 'audit-sec-title' }, '原始结构化事件'), h('pre', { className: 'audit-json' }, json), h('div', { className: 'row' }, h('button', { className: 'linkbtn', onClick: () => copyAuditText(json, setCopyNotice) }, '复制 JSON'), copyNotice ? h('span', { className: 'audit-inline-note' }, copyNotice) : null)));
            })() : null;
            const listHeader = h('div', { className: 'audit-table-head' }, h('span', null, '时间'), h('span', null, '通道 / 事件'), h('span', null, '触发 / 阶段'), h('span', null, '候选 / 选中 / 省略'), h('span', null, '预算'), h('span', null, '投递'), h('span', null, '结果'));
            const listBody = loading
                ? h('div', { className: 'audit-empty' }, '加载审计事件…')
                : entries.length === 0
                    ? h('div', { className: 'audit-empty' }, error ? '加载失败。' : '当前筛选没有审计事件。', error ? null : h('div', { className: 'muted' }, '开始一轮任务后，这里会出现注入评估与投递记录。'), error ? h('div', { className: 'err' }, error) : null, error ? h('div', null, h('button', { onClick: () => setReloadTick((n) => n + 1) }, '重试')) : null)
                    : h('div', { className: 'audit-list' }, listHeader, entries.map(row));
            const listArea = h('div', { className: 'audit-list-wrap' }, listBody);
            const tipNode = tip === null ? null : (() => {
                if (tip.type === 'session') {
                    const summary = tip.summary || {};
                    const title = summary.title || summary.name || sessionShortId(tip.id);
                    return h('div', { className: 'audit-tip', style: { left: tip.x, top: tip.y }, onMouseEnter: cancelHideTip, onMouseLeave: hideTip, onClick: () => openSessionId(tip.id) }, h('div', { className: 'audit-tip-head' }, h('span', null, '会话'), h('span', { className: 'audit-tip-title' }, title)), h('div', { className: 'audit-tip-meta' }, auditPill(`${sessionShortId(tip.id)}…`, 'mute'), summary.running === true ? auditPill('运行中', 'ok') : null, summary.archived === true ? auditPill('已归档', 'warn') : null), summary.cwd ? h('div', { className: 'audit-tip-content' }, summary.cwd) : null, h('div', { className: 'audit-tip-content' }, `ID ${tip.id}`), summary.updatedAt ? h('div', { className: 'audit-tip-foot' }, `更新于 ${fmtTime(summary.updatedAt)}`) : null, h('div', { className: 'audit-tip-foot' }, '点击打开会话'));
                }
                const record = tip.record;
                return h('div', { className: 'audit-tip', style: { left: tip.x, top: tip.y }, onMouseEnter: cancelHideTip, onMouseLeave: hideTip, onClick: () => openMemoryId(tip.id) }, h('div', { className: 'audit-tip-head' }, h('span', null, '记忆'), h('span', { className: 'audit-tip-title' }, record ? record.id : tip.id)), record
                    ? h('div', null, h('div', { className: 'audit-tip-meta' }, auditPill(record.kind, 'mute'), auditPill(record.scope, 'mute'), auditPill(`重要度 ${Number(record.importance ?? 0).toFixed(2)}`, 'mute')), record.tags && record.tags.length > 0
                        ? h('div', { className: 'audit-flat' }, record.tags.map((tag) => h('span', { className: 'tag', key: tag }, tag)))
                        : null, h('div', { className: 'audit-tip-content' }, String(record.content || '')))
                    : h('div', { className: 'audit-tip-content' }, tip.loading ? '加载记录…' : '记录未找到（可能已删除或不在已加载作用域）'), h('div', { className: 'audit-tip-foot' }, '点击跳转到「记录」页并展开'));
            })();
            return h('div', { className: 'audit' }, ...banner, h('div', { className: 'audit-stats' }, h('div', { className: 'audit-stat' }, h('b', null, String(total)), h('span', null, '筛选内事件')), h('div', { className: 'audit-stat' }, h('b', null, String(prepared)), h('span', null, '本页已准备（投递未确认）')), h('div', { className: 'audit-stat' }, h('b', null, String(suppressed)), h('span', null, '本页被抑制/未尝试')), h('div', { className: 'audit-stat' }, h('b', null, String(failed)), h('span', null, '本页失败')), h('div', { className: 'audit-stat' }, h('b', null, dropped > 0 ? String(dropped) : '0'), h('span', null, capacity === null ? '已丢弃' : `已丢弃 / 容量 ${capacity}`))), toolbar, error && entries.length > 0 ? h('div', { className: 'err' }, error) : null, h('div', { className: 'audit-split' + (selected ? ' has-detail' : '') }, listArea, detail), h('div', { className: 'audit-pager' }, h('button', { disabled: loading || cursorStack.length === 0, onClick: () => {
                    const stack = cursorStack.slice();
                    const prev = stack.pop() || '';
                    setCursorStack(stack);
                    load(prev, stack);
                } }, '上一页'), h('span', null, `${total} 条${nextCursor ? '' : ' · 已到末页'}`), h('button', { disabled: loading || !nextCursor, onClick: () => {
                    const stack = cursorStack.concat(cursor || '');
                    setCursorStack(stack);
                    load(nextCursor, stack);
                } }, '下一页')), tipNode);
        }
        const PENDING_POLL_LIMIT = 300;
        function HealthCard({ api, onChanged }) {
            const [health, setHealth] = React.useState(null);
            const [conflicts, setConflicts] = React.useState([]);
            const [busy, setBusy] = React.useState(false);
            const [msg, setMsg] = React.useState('');
            const refresh = async () => {
                try {
                    const [h, c] = await Promise.all([api('health'), api('conflicts')]);
                    setHealth(h);
                    setConflicts(Array.isArray(c.conflicts) ? c.conflicts : []);
                }
                catch (e) {
                    setMsg(`健康度读取失败：${String(e.message || e)}`);
                }
            };
            React.useEffect(() => { void refresh(); }, []);
            const resolveOne = async (id) => {
                setBusy(true);
                setMsg('');
                try {
                    const res = await api('conflicts/resolve', { id });
                    setMsg(`已处理：${res.action}（${res.reason}）`);
                    await refresh();
                    if (typeof onChanged === 'function')
                        onChanged();
                }
                catch (e) {
                    setMsg(`处理失败：${String(e.message || e)}`);
                }
                finally {
                    setBusy(false);
                }
            };
            const resolveAll = async () => {
                setBusy(true);
                setMsg('');
                let done = 0;
                try {
                    for (const item of conflicts.slice(0, 20)) {
                        try {
                            await api('conflicts/resolve', { id: item.id });
                            done += 1;
                        }
                        catch (error) { noteClientError('client', error); }
                    }
                    setMsg(`已自动处理 ${done} 条冲突`);
                    await refresh();
                    if (typeof onChanged === 'function')
                        onChanged();
                }
                catch (e) {
                    setMsg(`批量处理失败：${String(e.message || e)}`);
                }
                finally {
                    setBusy(false);
                }
            };
            if (health === null) {
                return h('div', { className: 'server' }, h('div', { className: 'server-head' }, h('b', null, '记忆健康'), h('span', { className: 'muted' }, msg || '读取中…')));
            }
            const pct = (v) => `${Math.round((Number(v) || 0) * 100)}%`;
            const scoreColor = health.score >= 80 ? '#059669' : health.score >= 50 ? '#d97706' : '#dc2626';
            return h('div', { className: 'server' }, h('div', { className: 'server-head' }, h('b', null, '记忆健康'), h('span', { style: { color: scoreColor, fontWeight: 700, fontSize: '15px' } }, `${Math.round(health.score)} / 100`), h('span', { className: 'muted' }, `${health.live} 活跃 · ${health.total} 总量`), h('span', { className: 'server-spacer' }), health.duplicateRate > 0.05
                ? h('button', {
                    disabled: busy,
                    title: '把同簇重复记忆合并成一条稳定结论（旧记录保留为退役历史）',
                    onClick: async () => {
                        setBusy(true);
                        setMsg('');
                        try {
                            const out = await api('consolidate', {});
                            setMsg(`巩固完成：新建 ${Array.isArray(out.created) ? out.created.length : 0} 条，合并 ${out.merged ?? 0} 条`);
                            await refresh();
                            if (typeof onChanged === 'function')
                                onChanged();
                        }
                        catch (e) {
                            setMsg(`巩固失败：${String(e.message || e)}`);
                        }
                        finally {
                            setBusy(false);
                        }
                    },
                }, busy ? '处理中…' : `去重巩固（${Math.round(Number(health.duplicateRate) * 100)}%）`)
                : null, h('button', { disabled: busy, onClick: () => void refresh() }, '重新体检')), h('div', { className: 'stats', style: { marginTop: '8px' } }, h('div', { className: 'stat' }, h('b', null, pct(health.conflictRate)), h('span', null, '冲突率')), h('div', { className: 'stat' }, h('b', null, pct(health.duplicateRate)), h('span', null, `重复率(抽样 ${health.duplicateSampled})`)), h('div', { className: 'stat' }, h('b', null, pct(health.invalidRate)), h('span', null, '失效率')), h('div', { className: 'stat' }, h('b', null, String(health.quarantined)), h('span', null, '待复核隔离')), h('div', { className: 'stat' }, h('b', null, pct(health.pendingEmbedRate)), h('span', null, '待嵌入')), h('div', { className: 'stat' }, h('b', null, String(Number(health.avgStability || 0).toFixed(1))), h('span', null, '平均稳定天数'))), conflicts.length > 0
                ? h('div', { className: 'maint-row', style: { alignItems: 'flex-start' } }, h('span', { className: 'grow' }, `冲突中心：${conflicts.length} 条待处理`), h('button', { disabled: busy, onClick: () => void resolveAll() }, busy ? '处理中…' : '全部自动解决'))
                : h('div', { className: 'hint' }, '没有待处理冲突。'), conflicts.slice(0, 8).map((item) => h('div', { key: item.id, className: 'maint-row' }, h('span', { className: 'grow', title: item.content }, `${item.content.slice(0, 48)}${item.content.length > 48 ? '…' : ''}`), h('span', { className: 'muted' }, `置信度 ${Number(item.conflictConfidence || 0).toFixed(2)}`), h('button', { disabled: busy, onClick: () => void resolveOne(item.id) }, '自动解决'))), msg ? h('div', { className: 'hint' }, msg) : null, h('div', { className: 'hint' }, '健康度 = 100 −（冲突/失效/重复/隔离/墓碑/休眠/待嵌入 的加权扣分）；重复率是抽样估计。'));
        }
        const A_REL_STATUS = [['suggested', '推荐'], ['pending_review', '待确认'], ['confirmed', '已确认'], ['rejected', '已拒绝'], ['ignored', '已忽略']];
        const A_CF_STATUS = [['new', '新发现'], ['pending_review', '待确认'], ['confirmed', '已确认'], ['resolved', '已解决'], ['ignored', '已忽略']];
        const A_STRENGTH = { strong: '强关联', medium: '中等关联', weak: '弱关联', unverified: '待验证' };
        const A_REL_TYPE = { semantic: '语义关联', entity: '实体关联', temporal: '时间关联', reasoning: '推理关联', manual: '手动关系' };
        const entityLabelOf = (id) => {
            const text = String(id ?? '');
            const i = text.indexOf(':');
            if (i <= 0)
                return text;
            const meta = KG_TYPE_META[text.slice(0, i)];
            return meta ? `${meta.label} · ${text.slice(i + 1)}` : text.slice(i + 1);
        };
        function AnalysisTab({ api, records, scopes }) {
            const [overview, setOverview] = React.useState(null);
            const [task, setTask] = React.useState(null);
            const [history, setHistory] = React.useState([]);
            const [view, setView] = React.useState('overview');
            const [relStatus, setRelStatus] = React.useState('suggested');
            const [relations, setRelations] = React.useState([]);
            const [checked, setChecked] = React.useState(new Set());
            const [expanded, setExpanded] = React.useState(null);
            const [cfStatus, setCfStatus] = React.useState('new');
            const [conflicts, setConflicts] = React.useState([]);
            const [graph, setGraph] = React.useState(null);
            const [clusters, setClusters] = React.useState([]);
            const [tracks, setTracks] = React.useState([]);
            const [visual, setVisual] = React.useState('network');
            const [paths, setPaths] = React.useState([]);
            const [pathFrom, setPathFrom] = React.useState('');
            const [pathTo, setPathTo] = React.useState('');
            const [scope, setScope] = React.useState('');
            const [entityType, setEntityType] = React.useState('');
            const [sinceDays, setSinceDays] = React.useState(0);
            const [busy, setBusy] = React.useState(false);
            const [msg, setMsg] = React.useState('');
            const recordById = new Map();
            for (const rec of records ?? [])
                recordById.set(rec.id, rec);
            const safe = async (fn) => { try {
                return await fn();
            }
            catch (e) {
                setMsg(String(e.message || e));
                return null;
            } };
            const loadOverview = async () => {
                const data = await safe(() => api('analysis/overview'));
                if (data)
                    setOverview(data);
                const latest = await safe(() => api('analysis/tasks/latest'));
                if (latest !== null)
                    setTask(latest);
                const hist = await safe(() => api('analysis/history?limit=10'));
                if (hist)
                    setHistory(hist.tasks ?? []);
            };
            const loadRelations = async () => { const data = await safe(() => api(`analysis/relations?status=${encodeURIComponent(relStatus)}&limit=200`)); if (data)
                setRelations(data.relations ?? []); };
            const loadConflicts = async () => { const data = await safe(() => api(`analysis/conflicts?status=${encodeURIComponent(cfStatus)}&limit=200`)); if (data)
                setConflicts(data.conflicts ?? []); };
            const loadVisual = async () => {
                const [g, c, e] = await Promise.all([safe(() => api('analysis/graph')), safe(() => api('analysis/clusters')), safe(() => api('analysis/evolution?limit=200'))]);
                if (g)
                    setGraph(g);
                if (c)
                    setClusters(c.clusters ?? []);
                if (e)
                    setTracks(e.tracks ?? []);
            };
            React.useEffect(() => { void loadOverview(); }, []);
            React.useEffect(() => { void loadRelations(); }, [relStatus]);
            React.useEffect(() => { void loadConflicts(); }, [cfStatus]);
            React.useEffect(() => { if (view === 'visual')
                void loadVisual(); }, [view]);
            React.useEffect(() => {
                if (task === null || (task.status !== 'running' && task.status !== 'queued'))
                    return undefined;
                const timer = setInterval(() => { void loadOverview(); }, 1500);
                return () => clearInterval(timer);
            }, [task?.status]);
            const run = async (mode) => {
                setBusy(true);
                setMsg('');
                try {
                    const body = { mode, ...(scope !== '' ? { scopes: [scope] } : {}), ...(entityType !== '' ? { entityTypes: [entityType] } : {}), ...(sinceDays > 0 ? { since: Date.now() - sinceDays * 86400000 } : {}) };
                    const started = await api('analysis/run', body);
                    setTask(started);
                    setMsg(mode === 'full' ? '全量分析已启动' : '增量分析已启动');
                }
                catch (e) {
                    setMsg(`启动失败：${String(e.message || e)}`);
                }
                finally {
                    setBusy(false);
                }
            };
            const pause = async () => { try {
                await api('analysis/pause', {});
                setMsg('已请求暂停');
            }
            catch (e) {
                setMsg(String(e.message || e));
            } };
            const relAction = async (id, action) => { try {
                await api('analysis/relations/action', { id, action });
                setMsg('关系状态已更新');
                await loadOverview();
                await loadRelations();
            }
            catch (e) {
                setMsg(String(e.message || e));
            } };
            const batch = async (action) => { const ids = [...checked]; if (ids.length === 0) {
                setMsg('先勾选关系');
                return;
            } for (const id of ids) {
                try {
                    await api('analysis/relations/action', { id, action });
                }
                catch (error) { noteClientError('client', error); }
            } setChecked(new Set()); setMsg(`批量处理 ${ids.length} 条`); await loadOverview(); await loadRelations(); };
            const cfAction = async (id, action) => { try {
                await api('analysis/conflicts/action', { id, action });
                setMsg('冲突状态已更新');
                await loadOverview();
                await loadConflicts();
            }
            catch (e) {
                setMsg(String(e.message || e));
            } };
            const findPaths = async () => {
                if (pathFrom === '' || pathTo === '') {
                    setMsg('请选择起点和终点');
                    return;
                }
                try {
                    const data = await api(`analysis/paths?from=${encodeURIComponent(pathFrom)}&to=${encodeURIComponent(pathTo)}&maxHops=3`);
                    setPaths(data.paths ?? []);
                }
                catch (e) {
                    setMsg(String(e.message || e));
                }
            };
            const confirmPath = async (path) => {
                const labels = Array.isArray(path.labels) ? path.labels : (path.hops ?? []).map((hop) => hop.label ?? hop.entityId);
                try {
                    await api('analysis/relations/create', { sourceEntityId: path.fromEntityId, targetEntityId: path.toEntityId, relationshipType: 'reasoning', evidenceText: `多跳推理：${labels.join(' → ')}`, sourceMemoryIds: path.sourceMemoryIds ?? [] });
                    setMsg('已根据推理路径建立关系');
                    await loadOverview();
                }
                catch (e) {
                    setMsg(String(e.message || e));
                }
            };
            const running = task !== null && (task.status === 'running' || task.status === 'queued');
            const cards = [['已分析记忆', overview?.analyzedMemories ?? 0], ['已建立关系', overview?.relations ?? 0], ['潜在关系', overview?.suggested ?? 0], ['待确认冲突', overview?.conflictsPending ?? 0], ['知识簇', overview?.clusters ?? 0], ['分析版本', overview?.analysisVersion ?? '—']];
            const nodeOptions = (graph?.nodes ?? []).map((node) => ({ value: node.id, label: node.label }));
            const renderNetwork = () => {
                if ((graph?.nodes ?? []).length === 0)
                    return h('div', { className: 'ana-empty' }, '还没有关系图谱，先运行分析。');
                return h(NetworkGraph, { nodes: graph.nodes, edges: graph.edges ?? [], meta: KG_TYPE_META });
            };
            const renderClusters = () => {
                if (clusters.length === 0)
                    return h('div', { className: 'ana-empty' }, '还没有知识簇，先运行分析。');
                return h('div', { className: 'ana-clusters' }, clusters.map((cluster) => h('section', { key: cluster.id, className: 'ana-cluster' }, h('div', { className: 'ana-cluster-head' }, h('b', null, cluster.topic), h('span', { className: 'muted' }, `${cluster.count} 条记忆`)), h('div', { className: 'ana-chips' }, (cluster.topEntities ?? []).map((entity) => h('span', { key: entity.id, className: 'ana-chip' }, entity.label))), (cluster.memoryIds ?? []).slice(0, 5).map((id) => h('div', { key: id, className: 'ana-memory-row' }, h('span', { className: 'muted' }, id.slice(0, 6)), h('span', { className: 'ana-memory-text' }, recordById.get(id)?.content ?? id))))));
            };
            const renderTimeline = () => {
                if (tracks.length === 0)
                    return h('div', { className: 'ana-empty' }, '还没有演化数据，先运行分析。');
                const kindText = { created: '新增', updated: '更新', superseded: '被替代', invalidated: '失效', decision: '决策' };
                return h('div', { className: 'ana-timeline' }, tracks.map((track) => h('section', { key: track.entityId, className: 'ana-track' }, h('h4', null, track.label ?? track.entityLabel ?? entityLabelOf(track.entityId), h('span', { className: 'muted' }, ` ${(track.events ?? []).length} 个节点`)), h('div', { className: 'ana-events' }, (track.events ?? []).map((event, index) => h('div', { key: `${track.entityId}:${index}`, className: 'ana-event' }, h('span', { className: 'ana-event-dot ' + (event.type ?? event.kind) }), h('span', { className: 'ana-event-date' }, fmtTime(event.at)), h('span', { className: 'ana-event-kind ' + (event.type ?? event.kind) }, kindText[event.type ?? event.kind] ?? event.type ?? event.kind), h('span', { className: 'ana-event-text' }, recordById.get(event.memoryId)?.content ?? event.detail ?? event.memoryId)))))));
            };
            const renderPaths = () => h('div', { className: 'ana-paths' }, h('div', { className: 'ana-console-row' }, h(Dropdown, { items: [{ value: '', label: '起点实体' }, ...nodeOptions], value: pathFrom, onChange: setPathFrom }), h(Dropdown, { items: [{ value: '', label: '终点实体' }, ...nodeOptions], value: pathTo, onChange: setPathTo }), h('button', { onClick: () => void findPaths() }, '查找路径')), paths.length === 0 ? h('div', { className: 'ana-empty' }, '选择两个实体，查找 2~3 跳推理路径。') : null, paths.map((path) => {
                const labels = Array.isArray(path.labels) ? path.labels : (path.hops ?? []).map((hop) => hop.label ?? hop.entityId);
                const confidence = Number(path.confidence ?? path.confidenceScore) || 0;
                return h('div', { key: path.id, className: 'ana-path' }, h('div', { className: 'ana-path-hops' }, labels.join(' → ')), h('div', { className: 'muted' }, `置信度 ${Math.round(confidence * 100)}%${path.inferred ? ' · 推断（非事实）' : ''}`), h('div', { className: 'ana-relation-actions' }, h('button', { onClick: () => void confirmPath(path) }, '确认并建立关系')));
            }));
            return h('div', { className: 'ana' }, h('div', { className: 'ana-overview' }, cards.map(([label, value]) => h('div', { key: label, className: 'ana-card' }, h('b', null, String(value)), h('span', null, label)))), h('div', { className: 'ana-meta' }, h('span', null, `最近分析：${overview?.lastAnalyzedAt ? fmtTime(overview.lastAnalyzedAt) : '尚未分析'}`), running ? h('span', { className: 'muted' }, ` · ${task.status} ${task.analyzed ?? 0}/${task.total ?? 0}`) : null, msg !== '' ? h('span', { className: 'ana-msg' }, ` · ${msg}`) : null), h('div', { className: 'ana-console' }, h('div', { className: 'ana-console-row' }, h('button', { className: 'ana-primary', disabled: busy || running, onClick: () => void run('incremental') }, '增量分析'), h('button', { disabled: busy || running, onClick: () => void run('full') }, '全量分析'), h('button', { disabled: !running, onClick: () => void pause() }, '暂停'), h('span', { className: 'spacer' }), h('span', { className: 'muted' }, '范围'), h(Dropdown, { items: [{ value: '', label: '全部作用域' }, ...(scopes ?? []).map((entry) => ({ value: entry.scope, label: entry.label ?? entry.scope }))], value: scope, onChange: setScope }), h(Dropdown, { items: [{ value: '', label: '全部实体' }, ...Object.entries(KG_TYPE_META).map(([value, meta]) => ({ value, label: meta.label }))], value: entityType, onChange: setEntityType }), h(Dropdown, { items: [{ value: 0, label: '全部时间' }, { value: 7, label: '近 7 天' }, { value: 30, label: '近 30 天' }], value: sinceDays, onChange: setSinceDays })), running ? h('div', { className: 'ana-progress' }, h('div', { className: 'ana-progress-bar', style: { width: `${Math.round((Number(task.progress) || 0) * 100)}%` } }), h('span', null, `${Math.round((Number(task.progress) || 0) * 100)}% · ${task.mode === 'full' ? '全量' : '增量'}分析中`)) : null, h('details', { className: 'ana-history' }, h('summary', null, `分析历史（${history.length}）`), history.map((item) => h('div', { key: item.id, className: 'ana-history-row' }, h('span', { className: `ana-status ${item.status}` }, item.status), h('span', null, item.mode === 'full' ? '全量' : '增量'), h('span', { className: 'muted' }, fmtTime(item.startedAt)), h('span', { className: 'muted' }, item.error ? `失败：${item.error}` : `${item.analyzed ?? 0}/${item.total ?? 0}`))))), h('div', { className: 'ana-views' }, [['overview', '分析概览'], ['relations', '关系发现'], ['conflicts', '冲突中心'], ['visual', '可视化']].map(([value, label]) => h('button', { key: value, className: 'ana-viewtab' + (view === value ? ' on' : ''), onClick: () => setView(value) }, label))), view === 'overview' ? h('div', { className: 'ana-section ana-overview-detail' }, h('div', null, h('b', null, '关系发现'), h('p', { className: 'muted' }, '基于语义相似、实体共现、时间相关性与来源可信度给出推荐；语义相似不等于真实关系，推荐需人工确认。')), h('div', null, h('b', null, '冲突检测'), h('p', { className: 'muted' }, '区分信息更新、真实冲突与不同语境；不确定的标记为待确认，绝不自动删除旧记忆。')), h('div', null, h('b', null, '安全机制'), h('p', { className: 'muted' }, '推断关系与事实关系分开存储；原始记忆不可被静默覆盖；确认/拒绝/忽略全部留痕。'))) : null, view === 'relations' ? h('div', { className: 'ana-section' }, h('div', { className: 'ana-chips' }, A_REL_STATUS.map(([value, label]) => h('button', { key: value, className: 'kchip' + (relStatus === value ? ' on' : ' off'), onClick: () => setRelStatus(value) }, label)), h('span', { className: 'spacer' }), h('button', { disabled: checked.size === 0, onClick: () => void batch('confirm') }, `批量确认（${checked.size}）`), h('button', { disabled: checked.size === 0, onClick: () => void batch('reject') }, '批量拒绝')), relations.length === 0 ? h('div', { className: 'ana-empty' }, '该状态下没有关系。') : null, relations.map((relation) => h('div', { key: relation.id, className: 'ana-relation' }, h('input', { type: 'checkbox', checked: checked.has(relation.id), onChange: () => setChecked((prev) => { const next = new Set(prev); if (next.has(relation.id))
                    next.delete(relation.id);
                else
                    next.add(relation.id); return next; }) }), h('div', { className: 'ana-relation-main' }, h('div', { className: 'ana-relation-title' }, h('b', null, entityLabelOf(relation.sourceEntityId)), h('span', { className: 'ana-arrow' }, '⇄'), h('b', null, entityLabelOf(relation.targetEntityId)), h('span', { className: 'ana-badge' }, A_REL_TYPE[relation.relationshipType] ?? relation.relationshipType), h('span', { className: 'ana-badge strong' }, A_STRENGTH[relation.strength] ?? relation.strength), h('span', { className: 'ana-badge' }, `${Math.round((Number(relation.confidenceScore) || 0) * 100)}%`), h('span', { className: `ana-status ${relation.status}` }, relation.status)), (relation.evidence ?? []).slice(0, 2).map((evidence, index) => h('div', { key: index, className: 'ana-evidence' }, `• ${evidence.text}`)), expanded === relation.id ? h('div', { className: 'ana-detail' }, (relation.sourceMemoryIds ?? []).slice(0, 6).map((id) => h('div', { key: id, className: 'ana-memory-row' }, h('span', { className: 'muted' }, id.slice(0, 8)), h('span', { className: 'ana-memory-text' }, recordById.get(id)?.content ?? id)))) : null), h('div', { className: 'ana-relation-actions' }, h('button', { onClick: () => void relAction(relation.id, 'confirm') }, '确认'), h('button', { onClick: () => void relAction(relation.id, 'reject') }, '拒绝'), h('button', { onClick: () => void relAction(relation.id, 'ignore') }, '忽略'), h('button', { className: 'linkbtn', onClick: () => setExpanded((current) => current === relation.id ? null : relation.id) }, '详情'))))) : null, view === 'conflicts' ? h('div', { className: 'ana-section' }, h('div', { className: 'ana-chips' }, A_CF_STATUS.map(([value, label]) => h('button', { key: value, className: 'kchip' + (cfStatus === value ? ' on' : ' off'), onClick: () => setCfStatus(value) }, label))), conflicts.length === 0 ? h('div', { className: 'ana-empty' }, '该状态下没有冲突。') : null, conflicts.map((conflict) => {
                const oldRec = recordById.get(conflict.oldMemoryId), newRec = recordById.get(conflict.newMemoryId);
                return h('div', { key: conflict.id, className: 'ana-conflict' }, h('div', { className: 'ana-conflict-head' }, h('span', { className: 'ana-badge update' }, conflict.kind === 'update' ? '信息更新' : conflict.kind === 'contradiction' ? '真实冲突' : conflict.kind === 'context' ? '不同语境' : '未知'), h('span', { className: 'ana-badge' }, `相似 ${Math.round((Number(conflict.similarity) || 0) * 100)}%`), h('span', { className: 'ana-badge' }, `矛盾 ${Math.round((Number(conflict.contradiction) || 0) * 100)}%`), h('span', { className: `ana-status ${conflict.status}` }, conflict.status)), h('div', { className: 'ana-conflict-pair' }, h('div', null, h('span', { className: 'muted' }, '旧：'), oldRec ? oldRec.content : conflict.oldMemoryId), h('div', null, h('span', { className: 'muted' }, '新：'), newRec ? newRec.content : conflict.newMemoryId)), h('div', { className: 'muted' }, conflict.summary ?? ''), h('div', { className: 'ana-relation-actions' }, h('button', { onClick: () => void cfAction(conflict.id, 'confirmed') }, '确认冲突'), h('button', { onClick: () => void cfAction(conflict.id, 'resolved') }, '标记已解决'), h('button', { onClick: () => void cfAction(conflict.id, 'ignored') }, '忽略')));
            })) : null, view === 'visual' ? h('div', { className: 'ana-section' }, h('div', { className: 'ana-chips' }, [['network', '关系网络'], ['clusters', '知识聚类'], ['timeline', '演化时间轴'], ['paths', '多跳推理']].map(([value, label]) => h('button', { key: value, className: 'kchip' + (visual === value ? ' on' : ' off'), onClick: () => setVisual(value) }, label))), visual === 'network' ? renderNetwork() : visual === 'clusters' ? renderClusters() : visual === 'timeline' ? renderTimeline() : renderPaths()) : null);
        }
        function MemoryPanel({ openSession, sessionInfo, audience = 'panel', lockSession } = {}) {
            const [records, setRecords] = React.useState([]);
            const [scopes, setScopes] = React.useState([]);
            const [embedServer, setEmbedServer] = React.useState(null);
            const [embedBusy, setEmbedBusy] = React.useState(false);
            const [embedNotice, setEmbedNotice] = React.useState('');
            const [installRequested, setInstallRequested] = React.useState(false);
            const [dangerAsk, setDangerAsk] = React.useState('');
            const [scopeFilter, setScopeFilter] = React.useState('');
            const [supersededFilter, setSupersededFilter] = React.useState('hide');
            const [q, setQ] = React.useState('');
            const [semantic, setSemantic] = React.useState(false);
            const [searchInfo, setSearchInfo] = React.useState(null);
            const [focusRecord, setFocusRecord] = React.useState(null);
            const [focusRecordData, setFocusRecordData] = React.useState(null);
            const [loading, setLoading] = React.useState(true);
            const [error, setError] = React.useState('');
            const [tab, setTab] = React.useState('data');
            const [dataView, setDataView] = React.useState('memories');
            const [scopeQuery, setScopeQuery] = React.useState('');
            const [showArchived, setShowArchived] = React.useState(false);
            const [editingScope, setEditingScope] = React.useState('');
            const [scopeDraftDescription, setScopeDraftDescription] = React.useState('');
            const [scopeDraftName, setScopeDraftName] = React.useState('');
            const [scopeBusy, setScopeBusy] = React.useState(false);
            const [scopeError, setScopeError] = React.useState('');
            const [scopeSaved, setScopeSaved] = React.useState('');
            const [pendingTick, setPendingTick] = React.useState(0);
            const [creating, setCreating] = React.useState(false);
            React.useEffect(() => {
                const sync = () => { if (peekAuditFocus(audience) !== null)
                    setTab('audit'); };
                sync();
                try {
                    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function')
                        window.addEventListener(AUDIT_FOCUS_EVENT, sync);
                }
                catch (error) { noteClientError('client', error); }
                return () => {
                    try {
                        if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function')
                            window.removeEventListener(AUDIT_FOCUS_EVENT, sync);
                    }
                    catch (error) { noteClientError('client', error); }
                };
            }, [audience]);
            const load = async (query, scopeF, semanticF, extraF) => {
                setLoading(true);
                setError('');
                try {
                    const params = new URLSearchParams();
                    const qq = query !== undefined ? query : q;
                    const ss = scopeF !== undefined ? scopeF : scopeFilter;
                    const sem = semanticF !== undefined ? semanticF : semantic;
                    const withArchived = extraF?.archived !== undefined ? extraF.archived : showArchived;
                    const semanticSearch = sem && qq.trim() !== '';
                    if (ss)
                        params.set('scope', ss);
                    if (qq.trim())
                        params.set('q', qq.trim());
                    if (withArchived)
                        params.set('archived', '1');
                    const suffix = params.toString() ? `?${params}` : '';
                    const [listVal, status] = await Promise.all([
                        api(`${semanticSearch ? 'search' : 'records'}${suffix}`),
                        api('status'),
                    ]);
                    setRecords(semanticSearch ? listVal.hits : listVal.records);
                    setSearchInfo(semanticSearch
                        ? {
                            mode: listVal.mode === 'vector' ? 'vector' : 'lexical',
                            reason: listVal.reason,
                            embedded: Number(listVal.embedded) || 0,
                            total: Number(listVal.total) || 0,
                            query: qq.trim(),
                        }
                        : null);
                    setScopes(status.scopes);
                    setEmbedServer(status.embedServer ?? null);
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                setLoading(false);
            };
            React.useEffect(() => { load('', ''); }, []);
            const openRecord = (id, scope, record = null) => {
                setFocusRecord(id);
                setFocusRecordData(record && record.id ? record : null);
                setTab('data');
                setDataView('memories');
                setQ('');
                setSemantic(false);
                setSearchInfo(null);
                const nextScope = scope || '';
                setScopeFilter(nextScope);
                load('', nextScope, false);
            };
            const openScopeRecords = (scope) => {
                setDataView('memories');
                setScopeFilter(scope);
                setQ('');
                setSupersededFilter('hide');
                setSemantic(false);
                setSearchInfo(null);
                load('', scope, false);
            };
            const beginScopeEdit = (row) => {
                setEditingScope(row.scope);
                setScopeDraftDescription(row.descriptionSource === 'custom' ? row.description : '');
                setScopeDraftName(row.name === undefined ? '' : row.name);
                setScopeError('');
                setScopeSaved('');
            };
            const cancelScopeEdit = () => {
                setEditingScope('');
                setScopeError('');
            };
            const saveScopeEdit = async (row) => {
                setScopeBusy(true);
                setScopeError('');
                setScopeSaved('');
                try {
                    await api('scope-meta', {
                        scope: row.scope,
                        description: scopeDraftDescription.trim(),
                        ...(row.canAlias ? { name: scopeDraftName.trim() } : {}),
                    });
                    setEditingScope('');
                    setScopeSaved(row.scope);
                    await load();
                }
                catch (e) {
                    setScopeError(String(e.message || e));
                }
                finally {
                    setScopeBusy(false);
                }
            };
            const restoreArchivedScope = async (scope) => {
                setScopeBusy(true);
                setScopeError('');
                setScopeSaved('');
                try {
                    await api('archive', { scope, restore: true });
                    setScopeSaved(scope);
                    await load();
                }
                catch (e) {
                    setScopeError(String(e.message || e));
                }
                finally {
                    setScopeBusy(false);
                }
            };
            React.useEffect(() => {
                const applyFocus = () => {
                    const target = takeRecordFocus();
                    if (!target || typeof target.id !== 'string' || target.id === '')
                        return;
                    openRecord(target.id, target.scope, target.record || null);
                };
                applyFocus();
                if (typeof window === 'undefined' || typeof window.addEventListener !== 'function')
                    return undefined;
                window.addEventListener(RECORD_FOCUS_EVENT, applyFocus);
                return () => window.removeEventListener(RECORD_FOCUS_EVENT, applyFocus);
            }, []);
            React.useEffect(() => {
                if (typeof window === 'undefined' || typeof window.addEventListener !== 'function')
                    return undefined;
                const onRefresh = () => { load('', ''); };
                window.addEventListener('dsh-memory:refresh', onRefresh);
                return () => window.removeEventListener('dsh-memory:refresh', onRefresh);
            }, []);
            const embedAction = async (action, body = {}) => {
                setEmbedBusy(true);
                setEmbedNotice('');
                try {
                    const value = await api(`embed/${action}`, body);
                    setEmbedServer(value.embedServer ? { ...value.embedServer } : value);
                    if (action === 'install') {
                        setInstallRequested(true);
                    }
                    else if (action === 'install/cancel') {
                        setInstallRequested(false);
                        setEmbedNotice('已请求取消下载');
                    }
                    else if (action === 'start') {
                        setEmbedNotice(value.state === 'disabled'
                            ? '未配置自启(spawn.enabled),无法启动'
                            : value.reachable ? `已启动(pid ${value.pid ?? '?'})` : '已请求启动,但健康检查未通过,请看 llama-server.log');
                    }
                    else {
                        setEmbedNotice(value.stopped
                            ? '已停止'
                            : value.reason === 'EXTERNAL_INSTANCE'
                                ? '这是应用外部启动的实例,不受本应用管理,未关闭'
                                : '当前没有由本应用管理的进程');
                    }
                }
                catch (e) {
                    setEmbedNotice(`操作失败: ${String(e.message || e)}`);
                }
                setEmbedBusy(false);
            };
            const maintenanceAction = async (which) => {
                if (dangerAsk !== which) {
                    setDangerAsk(which);
                    setEmbedNotice('');
                    return;
                }
                setDangerAsk('');
                setEmbedBusy(true);
                setEmbedNotice('');
                try {
                    const value = which === 'uninstall'
                        ? await api('embed/uninstall', {})
                        : which === 'reindex'
                            ? await api('embed/reindex', {})
                            : await api('data/wipe', { confirm: 'delete' });
                    setEmbedServer(value.embedServer ? { ...value.embedServer } : value);
                    if (which === 'uninstall') {
                        setEmbedNotice(value.removed
                            ? `已卸载向量服务，释放约 ${((value.freedBytes ?? 0) / 1048576).toFixed(1)} MB。向量检索已关闭，词法检索照常。`
                            : value.reason === 'EXTERNAL_BACKEND'
                                ? '当前后端不在本插件管理的目录里（是你自己装的），没有删除任何东西。'
                                : '没有找到本插件安装的向量服务文件。');
                    }
                    else if (which === 'reindex') {
                        setPendingTick(0);
                        setEmbedNotice(`已开始重建 ${value.records ?? 0} 条的向量；「待嵌入向量」会逐步下降，期间检索暂时只用词法。`);
                    }
                    else {
                        setEmbedNotice(`已清空 ${value.removed ?? 0} 条记忆（${(value.scopes ?? []).length} 个作用域）。`);
                    }
                    await load('', '');
                }
                catch (e) {
                    setEmbedNotice(`操作失败: ${String(e.message || e)}`);
                }
                setEmbedBusy(false);
            };
            const install = (embedServer && embedServer.install) || null;
            const maintenance = (embedServer && embedServer.maintenance) || null;
            const usageMb = maintenance ? (maintenance.usageBytes / 1048576).toFixed(1) : '0.0';
            const installPhase = install && install.phase ? install.phase : 'idle';
            const installRunning = installPhase !== 'idle' && installPhase !== 'done' && installPhase !== 'error';
            const installBusy = installRunning;
            const installed = Boolean(install && install.installed);
            const shouldPoll = shouldPollInstall(installPhase, installRequested);
            React.useEffect(() => {
                if (!shouldPoll)
                    return undefined;
                const timer = setInterval(() => { load('', ''); }, 1500);
                return () => clearInterval(timer);
            }, [shouldPoll]);
            React.useEffect(() => {
                if (installRequested && (installPhase === 'done' || installPhase === 'error'))
                    setInstallRequested(false);
            }, [installRequested, installPhase]);
            const total = scopes.reduce((n, s) => n + s.records, 0);
            const pending = scopes.reduce((n, s) => n + s.pendingEmbeds, 0);
            React.useEffect(() => {
                if (pending === 0 || pendingTick >= PENDING_POLL_LIMIT)
                    return undefined;
                if (!configured || !vectorEnabled)
                    return undefined;
                const timer = setTimeout(() => {
                    setPendingTick((n) => n + 1);
                    load();
                }, 1500);
                return () => clearTimeout(timer);
            }, [pendingTick, pending]);
            const labels = {};
            for (const s of scopes)
                if (s && s.scope && typeof s.label === 'string')
                    labels[s.scope] = s.label;
            const mode = embedServer && embedServer.mode
                ? embedServer.mode
                : (embedServer && embedServer.baseUrl ? 'managed' : 'off');
            const vectorEnabled = embedServer ? Boolean(embedServer.enabled) : false;
            const configured = Boolean(embedServer && (embedServer.configured !== undefined
                ? embedServer.configured
                : mode !== 'off'));
            const serverOn = Boolean(embedServer && embedServer.reachable);
            const managed = mode === 'managed';
            const canToggle = Boolean(embedServer) && managed && vectorEnabled;
            const toggleTitle = !embedServer
                ? '当前 provider 未提供向量服务管理'
                : mode === 'external' ? '这是外部服务（云端或你自己跑的），不由本应用启停'
                    : !vectorEnabled ? '向量检索已在配置里关闭'
                        : serverOn ? '点击关闭向量服务' : '点击启动向量服务';
            const mb = (n) => (n / 1048576).toFixed(1);
            const installPercent = install && install.totalBytes ? Math.min(100, Math.round((install.receivedBytes / install.totalBytes) * 100)) : null;
            const dotClass = serverOn ? 'dot on' : 'dot off';
            let stateText;
            if (!embedServer)
                stateText = '不可用';
            else if (mode === 'off')
                stateText = installBusy ? '正在安装' : installed ? '检测到本地文件' : '未配置';
            else if (!vectorEnabled)
                stateText = '已在配置里关闭';
            else if (serverOn)
                stateText = '运行中';
            else
                stateText = managed ? '已停止' : '未连接';
            const endpoint = embedServer ? String(embedServer.baseUrl || embedServer.endpoint || '') : '';
            const endpointLabel = (() => {
                if (!endpoint)
                    return '';
                try {
                    return new URL(endpoint).host;
                }
                catch {
                    return endpoint.replace(/^https?:\/\//, '').split('/')[0];
                }
            })();
            const endpointTitle = [endpoint, embedServer && embedServer.pid ? `pid ${embedServer.pid}` : '', embedServer && embedServer.model ? `模型 ${embedServer.model}` : ''].filter(Boolean).join(' · ');
            const actions = [];
            if (installBusy) {
                actions.push(h('span', { className: 'muted', key: 'prog' }, `${install.message || install.phase}${installPercent === null ? '' : ` ${installPercent}%`}`
                    + (install.totalBytes ? `（${mb(install.receivedBytes)}/${mb(install.totalBytes)} MB）` : '')));
                actions.push(h('button', { key: 'cancel', disabled: embedBusy, onClick: () => embedAction('install/cancel') }, '取消'));
            }
            else if (install && install.phase === 'error') {
                actions.push(h('button', { key: 'retry', disabled: embedBusy, onClick: () => embedAction('install') }, '重试下载'));
            }
            else if (canToggle) {
                actions.push(h('button', {
                    key: 'toggle',
                    className: serverOn ? 'toggle on' : 'toggle',
                    role: 'switch',
                    'aria-checked': serverOn,
                    disabled: embedBusy,
                    title: toggleTitle,
                    onClick: () => embedAction(serverOn ? 'stop' : 'start'),
                }, h('span', { className: 'toggle-track' }, h('span', { className: 'toggle-knob' })), h('span', null, embedBusy ? '处理中…' : serverOn ? '已开启' : '已关闭')));
            }
            let notice = null;
            if (mode !== 'off' && !vectorEnabled) {
                notice = h('div', { className: 'hint' }, '配置里关掉了向量检索（', h('code', null, 'retrieval.vector.enabled'), ' 改回 true 并重启即可）。');
            }
            else if (install && install.phase === 'error') {
                notice = h('div', { className: 'hint err' }, `安装失败：${install.error || install.message}`);
            }
            const filtering = q.trim() !== '' || scopeFilter !== '' || supersededFilter !== 'hide';
            const statsCard = h('div', { className: 'stats' }, h('div', { className: 'stat' }, h('b', null, String(total)), h('span', null, '条记忆')), h('div', { className: 'stat' }, h('b', null, String(scopes.length)), h('span', null, '个作用域')), configured && vectorEnabled
                ? h('div', { className: 'stat' }, h('b', null, String(pending)), h('span', null, '待嵌入向量'))
                : h('div', { className: 'stat' }, h('b', null, '—'), h('span', null, '向量未启用')));
            const serverCard = h('div', { className: 'server' }, h('div', { className: 'server-head' }, h('span', { className: dotClass }), h('b', null, '向量服务'), h('span', { className: 'muted' }, stateText), endpointLabel ? h('span', { className: 'mono', title: endpointTitle }, endpointLabel) : null, configured && vectorEnabled ? h('span', { className: 'pill' }, managed ? '由本应用托管' : '外部服务') : null, h('span', { className: 'server-spacer' }), actions), notice, embedNotice ? h('div', { className: 'muted' }, embedNotice) : null, h(ProviderPicker, { status: embedServer, api, onChanged: () => load() }), h(SelfCheck, { status: embedServer, api }), h(ModelPicker, {
                busy: embedBusy,
                installing: installBusy || installRequested,
                installedBackend: installed,
                current: embedServer
                    ? { presetId: embedServer.presetId, variantId: embedServer.variantId, model: embedServer.model, modelLabel: embedServer.modelLabel, dims: embedServer.dims, pooling: embedServer.pooling, flavor: embedServer.flavor }
                    : null,
                onInstall: (override) => embedAction('install', override),
            }));
            const canReindex = Boolean(embedServer && embedServer.enabled && (embedServer.configured === undefined ? Boolean(embedServer.baseUrl) : embedServer.configured));
            const [maintMsg, setMaintMsg] = React.useState('');
            const [bakMsg, setBakMsg] = React.useState('');
            const runBackup = async () => {
                setBakMsg('备份中…');
                try {
                    const out = await api('backups', {});
                    setBakMsg(`已备份：${out.name}（${out.records} 条 / ${(Number(out.bytes) / 1024).toFixed(1)} KB）`);
                    setTimeout(() => setBakMsg(''), 6000);
                }
                catch (e) {
                    setBakMsg(`备份失败：${String(e.message || e)}`);
                }
            };
            const runRestoreBackup = async () => {
                if (!window.confirm('从最近一次本地备份恢复？\n恢复只做「补齐缺失记录」，不会覆盖现有记忆。'))
                    return;
                setBakMsg('恢复中…');
                try {
                    const out = await api('backups/restore', {});
                    setBakMsg(`已从 ${out.restoredFrom} 恢复：新增 ${out.imported}，跳过 ${out.skipped}`);
                    setTimeout(() => { setBakMsg(''); if (typeof load === 'function')
                        load(); }, 1500);
                }
                catch (e) {
                    setBakMsg(`恢复失败：${String(e.message || e)}`);
                }
            };
            const runConsolidate = async () => {
                setMaintMsg('巩固中…');
                try {
                    const out = await api('consolidate', {});
                    setMaintMsg(`巩固完成：新增 ${Array.isArray(out.created) ? out.created.length : 0} 条，合并 ${out.merged ?? 0} 条`);
                    setTimeout(() => setMaintMsg(''), 4000);
                }
                catch (e) {
                    setMaintMsg(`巩固失败：${String(e.message || e)}`);
                }
            };
            const maintenanceCard = maintenance
                ? h('div', { className: 'maint' }, h('div', { className: 'maint-row' }, h('b', null, '维护'), h('span', { className: 'muted' }, '卸载插件不会移除已配置的向量服务与记忆文件')), h('div', { className: 'maint-row' }, h('span', { className: 'grow' }, `向量服务：${usageMb} MB`), maintenance.usageBytes > 0
                    ? (dangerAsk === 'uninstall'
                        ? [h('button', { key: 'ok', className: 'danger', disabled: embedBusy, onClick: () => maintenanceAction('uninstall') }, `确认卸载（释放 ${usageMb} MB）`),
                            h('button', { key: 'no', disabled: embedBusy, onClick: () => setDangerAsk('') }, '取消')]
                        : h('button', { key: 'ask', disabled: embedBusy, onClick: () => maintenanceAction('uninstall') }, '卸载向量服务'))
                    : h('span', { className: 'muted' }, '未安装')), h('div', { className: 'maint-row' }, h('span', { className: 'grow' }, `向量索引：${maintenance.records} 条`), canReindex
                    ? (maintenance.records > 0
                        ? (dangerAsk === 'reindex'
                            ? [h('button', { key: 'ok', className: 'danger', disabled: embedBusy, onClick: () => maintenanceAction('reindex') }, `确认重建 ${maintenance.records} 条的向量`),
                                h('button', { key: 'no', disabled: embedBusy, onClick: () => setDangerAsk('') }, '取消')]
                            : h('button', { key: 'ask', disabled: embedBusy, onClick: () => maintenanceAction('reindex') }, '重建全部向量'))
                        : h('span', { className: 'muted' }, '无'))
                    : h('span', { className: 'muted' }, '向量未启用')), h('div', { className: 'maint-row' }, h('span', { className: 'grow' }, `记忆巩固：${maintMsg || '把同簇的零散记忆合并成一条稳定结论'}`), h('button', { onClick: runConsolidate }, '立即巩固')), h('div', { className: 'maint-row' }, h('span', { className: 'grow' }, bakMsg || '本地备份：固定目录 <storeDir>/backups（gzip JSONL，可随时恢复）'), h('button', { onClick: runBackup }, '立即备份'), h('button', { onClick: runRestoreBackup }, '恢复最近备份')), h('div', { className: 'maint-row' }, h('span', { className: 'grow' }, `记忆数据：${maintenance.records} 条`), maintenance.storeDir ? h('span', { className: 'muted path', title: maintenance.storeDir }, maintenance.storeDir) : null, maintenance.records > 0
                    ? (dangerAsk === 'wipe'
                        ? [h('button', { key: 'ok', className: 'danger', disabled: embedBusy, onClick: () => maintenanceAction('wipe') }, `确认清空 ${maintenance.records} 条（不可恢复）`),
                            h('button', { key: 'no', disabled: embedBusy, onClick: () => setDangerAsk('') }, '取消')]
                        : h('button', { key: 'ask', disabled: embedBusy, onClick: () => maintenanceAction('wipe') }, '清空记忆数据'))
                    : h('span', { className: 'muted' }, '无')))
                : null;
            const toolbar = h('div', { className: 'row toolbar' }, h('input', {
                type: 'text',
                placeholder: semantic ? '描述你要找的记忆，回车语义检索' : '搜索内容、类型或标签',
                value: q,
                onChange: (e) => setQ(e.target.value),
                onKeyDown: (e) => { if (e.key === 'Enter')
                    load(q, scopeFilter); },
            }), h('button', {
                type: 'button',
                className: 'toggle semantic' + (semantic ? ' on' : ''),
                role: 'switch',
                'aria-checked': semantic,
                disabled: !(configured && vectorEnabled),
                title: configured && vectorEnabled
                    ? (semantic ? '语义检索已开启：按语义相似度排序，点击切回关键词过滤' : '按语义相似度检索（向量 + 词法；未命中时结果会标注已回退）')
                    : '需要先在「服务」页配置并启用向量检索',
                onClick: () => {
                    const next = !semantic;
                    setSemantic(next);
                    if (q.trim() !== '')
                        load(q, scopeFilter, next);
                },
            }, h('span', { className: 'toggle-track' }, h('span', { className: 'toggle-knob' })), h('span', { className: 'semantic-label' }, '语义检索'), h('span', { className: 'semantic-state' }, semantic ? '已开启' : '已关闭')), h(Dropdown, {
                items: [
                    { value: '', label: '全部作用域' },
                    ...scopes.map((s) => ({ value: s.scope, label: s.label || scopeLabel(s.scope) })),
                ],
                value: scopeFilter,
                disabled: loading,
                onChange: (next) => { setScopeFilter(next); load(q, next); },
            }), h(Dropdown, {
                items: [
                    { value: 'hide', label: '隐藏已修正' },
                    { value: 'all', label: '显示全部' },
                    { value: 'only', label: '只看已修正' },
                ],
                value: supersededFilter,
                disabled: loading,
                title: '是否被修正：默认隐藏已被新版本取代的旧记录',
                onChange: setSupersededFilter,
            }), h('button', { onClick: () => setCreating((v) => !v), disabled: loading }, creating ? '收起' : '新建'), h('button', {
                className: 'linkbtn' + (showArchived ? ' on' : ''),
                title: '已归档作用域（会话归档 / 工作区已移除）里的记录默认不列出来；勾上才显示',
                onClick: () => { const next = !showArchived; setShowArchived(next); load(q, scopeFilter, semantic, { archived: next }); },
            }, showArchived ? '隐藏已归档' : '显示已归档'), h('button', { onClick: () => load(q, scopeFilter), disabled: loading }, loading ? '刷新中…' : '刷新'), filtering ? h('button', { className: 'linkbtn', onClick: () => { setQ(''); setScopeFilter(''); setSupersededFilter('hide'); setSearchInfo(null); load('', '', semantic); } }, '清空筛选') : null);
            const fallbackReason = {
                'vector-disabled': '向量检索未启用',
                'no-vectors': '记录尚未嵌入向量',
                'no-records': '没有可检索的记录',
                'embed-failed': '向量服务没有响应',
                'provider-lexical': '当前 provider 不支持语义检索',
            };
            const searchNoteNode = searchInfo
                ? h('div', { className: 'search-note' }, h('span', { className: 'pill' }, searchInfo.mode === 'vector' ? '语义排序' : '关键词回退'), h('b', null, `「${excerpt(searchInfo.query, 28)}」`), h('span', null, `命中 ${records.length} 条`), searchInfo.mode === 'vector'
                    ? h('span', { className: 'muted' }, `向量覆盖 ${searchInfo.embedded}/${searchInfo.total} 条`)
                    : h('span', { className: 'muted' }, searchInfo.reason === 'no-records'
                        ? '该作用域没有记录'
                        : `${fallbackReason[searchInfo.reason] || '向量不可用'}，本次按关键词排序`))
                : semantic
                    ? h('div', { className: 'search-note' }, h('span', { className: 'muted' }, '输入一句话描述你要找的记忆，按回车开始语义检索。'))
                    : null;
            const createForm = creating
                ? h(CreateForm, {
                    scopes,
                    onCancel: () => setCreating(false),
                    onCreated: () => {
                        setCreating(false);
                        setPendingTick(0);
                        setQ('');
                        setSemantic(false);
                        setSearchInfo(null);
                        load('', '', false);
                    },
                })
                : null;
            const emptyText = searchInfo ? '没有语义相关的记忆' : filtering ? '没有匹配的记忆' : '还没有记忆';
            const supersededRecords = supersededFilter === 'all'
                ? records
                : supersededFilter === 'only'
                    ? records.filter((rec) => Boolean(rec.supersededBy))
                    : records.filter((rec) => !rec.supersededBy);
            const displayRecords = focusRecordData !== null && !supersededRecords.some((rec) => rec.id === focusRecordData.id)
                ? [focusRecordData, ...supersededRecords]
                : supersededRecords;
            const listBody = !loading && !error && displayRecords.length === 0
                ? h('div', { className: 'empty' }, emptyText, searchInfo ? h('div', { className: 'muted' }, '换个说法试试；刚写入的记录可能还没嵌入向量。') : null)
                : h('div', { className: 'list' }, displayRecords.map((rec) => h(RecordCard, { key: rec.id, rec, score: rec.score, focus: focusRecord === rec.id, vectorOn: configured && vectorEnabled, labels: labels, onSaved: () => { setPendingTick(0); load(); }, onDeleted: () => { setPendingTick(0); load(); } })));
            const footer = h('div', { className: 'footer' }, '觉得好用？', h('a', { href: 'https://github.com/HANPU5838/dsh-memory', target: '_blank', rel: 'noreferrer' }, '⭐ 去 GitHub 点个 Star'), ' · ', h('a', { href: 'https://github.com/HANPU5838/dsh-memory/issues/new', target: '_blank', rel: 'noreferrer' }, '💬 反馈建议 / 提 issue'), ' · ', h('a', { href: 'https://github.com/HANPU5838/dsh-memory#支持这个项目', target: '_blank', rel: 'noreferrer' }, '💛 赞赏作者'));
            const overviewBody = h('div', { className: 'memp-body' }, h(HealthCard, { api, onChanged: () => load() }), serverCard, maintenanceCard, footer);
            const scopeRows = (() => {
                const needle = scopeQuery.trim().toLowerCase();
                return scopes
                    .map((s) => ({
                    scope: s.scope,
                    label: scopeLabel(s.scope, labels),
                    description: typeof s.description === 'string' ? s.description.trim() : '',
                    descriptionSource: s.descriptionSource === 'custom' ? 'custom' : (s.descriptionSource === 'default' ? 'default' : 'none'),
                    name: typeof s.name === 'string' && s.name !== '' ? s.name : undefined,
                    canAlias: !(String(s.scope) === 'global' || String(s.scope).startsWith('session:')),
                    records: Number(s.records) || 0,
                    pendingEmbeds: Number(s.pendingEmbeds) || 0,
                    updatedAt: Number(s.updatedAt) || 0,
                    archived: s.archived === true,
                    archivedKind: s.archivedKind === 'project' ? 'project' : (s.archivedKind === 'session' ? 'session' : undefined),
                }))
                    .filter((row) => showArchived || !row.archived)
                    .filter((row) => needle === ''
                    || row.label.toLowerCase().includes(needle)
                    || row.scope.toLowerCase().includes(needle)
                    || row.description.toLowerCase().includes(needle)
                    || (row.name !== undefined && row.name.toLowerCase().includes(needle)))
                    .sort((a, b) => b.records - a.records || b.updatedAt - a.updatedAt || a.label.localeCompare(b.label));
            })();
            const archivedCount = scopes.filter((s) => s.archived === true).length;
            const viewSwitch = h('div', { className: 'row' }, h('div', { className: 'subtabs' }, h('button', {
                className: 'subtab' + (dataView === 'memories' ? ' on' : ''),
                onClick: () => setDataView('memories'),
            }, '记忆'), h('button', {
                className: 'subtab' + (dataView === 'scopes' ? ' on' : ''),
                onClick: () => setDataView('scopes'),
            }, '作用域')));
            const scopeToolbar = h('div', { className: 'row toolbar' }, h('input', {
                type: 'text',
                placeholder: '搜索作用域名称 / 用途 / 键',
                value: scopeQuery,
                onChange: (e) => setScopeQuery(e.target.value),
            }), h('button', { onClick: () => load(), disabled: loading }, loading ? '刷新中…' : '刷新'), archivedCount > 0
                ? h('button', {
                    className: 'linkbtn' + (showArchived ? ' on' : ''),
                    title: '归档的作用域不参与检索与注入；勾上才能在清单里看到并解除归档',
                    onClick: () => setShowArchived((v) => !v),
                }, `${showArchived ? '隐藏' : '显示'}已归档 ${archivedCount}`)
                : null, scopeQuery.trim() !== '' ? h('button', { className: 'linkbtn', onClick: () => setScopeQuery('') }, '清空筛选') : null);
            const scopeListBody = !loading && !error && scopeRows.length === 0
                ? h('div', { className: 'empty' }, scopeQuery.trim() !== '' ? '没有匹配的作用域' : '还没有作用域')
                : h('div', { className: 'list' }, scopeRows.map((row) => {
                    const editing = editingScope === row.scope;
                    return h('div', { className: 'scope-row', key: row.scope }, h('div', { className: 'scope-row-head' }, h('span', { className: 'scope-row-name', title: scopeTitle(row.scope, row.label) }, row.label), h('span', { className: 'badge' }, `${row.records} 条记忆`), row.archived
                        ? h('span', {
                            className: 'badge',
                            title: row.archivedKind === 'project'
                                ? '所属工作区已从侧边栏移除（或手动归档）：作用域与记忆被冻结；工作区重新加入时自动恢复，也可在这里解除归档'
                                : '所属会话已归档：作用域与记忆被冻结，取消归档后自动恢复读写',
                        }, '已归档')
                        : null, row.pendingEmbeds > 0
                        ? h('span', { className: 'pending', title: '待嵌入向量：向量服务就绪后会自动补上' }, `待嵌入 ${row.pendingEmbeds}`)
                        : null, scopeSaved === row.scope ? h('span', { className: 'meta-done' }, '已保存') : null, h('span', {
                        className: 'time',
                        title: row.updatedAt > 0 ? `最近更新 ${fmtTime(row.updatedAt)}` : '还没有记录',
                    }, row.updatedAt > 0 ? fmtTime(row.updatedAt) : '—')), editing
                        ? h('div', { className: 'scope-edit' }, h('label', null, '用途'), h('textarea', {
                            rows: 2,
                            value: scopeDraftDescription,
                            placeholder: '一句话说明这个作用域放什么；留空保存 = 清空，回退到按类型的默认描述',
                            onChange: (e) => setScopeDraftDescription(e.target.value),
                        }), row.canAlias
                            ? h('label', null, '别名（可选）')
                            : h('div', { className: 'hint' }, 'global / session 作用域不支持别名：显示名跟随类型与会话 id。'), row.canAlias
                            ? h('input', {
                                type: 'text',
                                value: scopeDraftName,
                                placeholder: '只影响显示与引用；留空保存 = 移除别名。不改作用域键本身。',
                                onChange: (e) => setScopeDraftName(e.target.value),
                            })
                            : null, scopeError !== '' ? h('div', { className: 'err' }, scopeError) : null, h('div', { className: 'scope-edit-actions' }, h('button', { disabled: scopeBusy, onClick: () => saveScopeEdit(row) }, scopeBusy ? '保存中…' : '保存'), h('button', { disabled: scopeBusy, onClick: cancelScopeEdit }, '取消')))
                        : h('div', { className: 'scope-row-desc' }, row.description === '' ? '（未填写用途）' : row.description, row.descriptionSource === 'default' ? h('span', { className: 'muted' }, ' · 默认描述') : null), editing
                        ? null
                        : h('div', { className: 'scope-row-foot' }, h('span', { className: 'scope-row-key', title: '作用域键：工具参数直接用它（自定义作用域传裸名）' }, row.scope), h('span', { style: { flex: 1 } }), row.records > 0
                            ? h('button', {
                                className: 'linkbtn',
                                title: '切到「记忆」并只看这个作用域',
                                onClick: () => openScopeRecords(row.scope),
                            }, '查看记忆')
                            : null, h('button', {
                            className: 'linkbtn',
                            title: '编辑这个作用域的用途与别名（别名可选）',
                            onClick: () => beginScopeEdit(row),
                        }, '编辑'), row.archived && row.archivedKind === 'project'
                            ? h('button', {
                                className: 'linkbtn',
                                title: '解除归档：这个作用域的记忆立刻重新参与检索与注入',
                                onClick: () => restoreArchivedScope(row.scope),
                            }, '解除归档')
                            : null));
                }));
            const scopeDescriptionMissing = scopes.length > 0
                && scopes.every((s) => !(typeof s.description === 'string' && s.description.trim() !== ''));
            const dataBody = h('div', { className: 'memp-body' }, viewSwitch, statsCard, dataView === 'scopes' ? scopeToolbar : toolbar, dataView === 'scopes' ? null : searchNoteNode, dataView === 'scopes'
                ? (scopeDescriptionMissing
                    ? h('div', { className: 'hint' }, '当前 provider 没有返回作用域用途（升级 @hanpu5838/dsh-memory 后即可显示）。')
                    : null)
                : createForm, error ? h('div', { className: 'err' }, error) : null, h('div', {
                className: 'scroll' + ((dataView === 'scopes' ? scopeRows.length > 0 : records.length > 0) || loading ? '' : ' is-empty'),
            }, dataView === 'scopes' ? scopeListBody : listBody));
            const treeBody = h(MemoryTreeTab, {
                records,
                scopes,
                loading,
                error,
                onRefresh: () => { setPendingTick(0); load('', ''); },
            });
            return h('div', { className: 'memp' }, h('div', { className: 'tabs' }, h('button', { className: 'tab' + (tab === 'records' ? ' on' : ''), onClick: () => setTab('records') }, '服务'), h('button', { className: 'tab' + (tab === 'data' ? ' on' : ''), onClick: () => { if (tab !== 'data')
                    load(); setTab('data'); } }, '记录'), h('button', {
                className: 'tab' + (tab === 'tree' ? ' on' : ''),
                onClick: () => { if (tab !== 'tree')
                    load('', ''); setTab('tree'); },
            }, '记忆图'), h('button', {
                className: 'tab' + (tab === 'analysis' ? ' on' : ''),
                onClick: () => { if (tab !== 'analysis')
                    load('', ''); setTab('analysis'); },
            }, '关系分析'), h('button', {
                className: 'tab' + (tab === 'hooks' ? ' on' : ''),
                onClick: () => setTab('hooks'),
                title: '随规则记忆保存的校验脚本：保存前校验 / 保存后观察 / 注入前解析',
            }, '规则代码'), h('button', { className: 'tab' + (tab === 'settings' ? ' on' : ''), onClick: () => setTab('settings') }, '设置'), h('button', { className: 'tab' + (tab === 'audit' ? ' on' : ''), onClick: () => setTab('audit') }, '审计')), tab === 'analysis'
                ? h(AnalysisTab, { api, records, scopes })
                : tab === 'settings'
                    ? h(SettingsTab, {})
                    : tab === 'hooks'
                        ? h(HooksTab, {})
                        : tab === 'data'
                            ? dataBody
                            : tab === 'tree'
                                ? treeBody
                                : tab === 'audit'
                                    ? h(AuditTab, {
                                        scopes,
                                        records,
                                        openRecord,
                                        openSession,
                                        sessionInfo,
                                        audience,
                                        lockSession,
                                    })
                                    : overviewBody);
        }
        function SessionRecordsTab({ sessionId }) {
            const [records, setRecords] = React.useState([]);
            const [scopes, setScopes] = React.useState([]);
            const [blockedCount, setBlockedCount] = React.useState(0);
            const [workspaceKey, setWorkspaceKey] = React.useState('');
            const [showBlocked, setShowBlocked] = React.useState(false);
            const [loading, setLoading] = React.useState(true);
            const [error, setError] = React.useState('');
            const [notice, setNotice] = React.useState('');
            const labels = {};
            for (const entry of scopes) {
                if (entry && typeof entry.scope === 'string' && typeof entry.label === 'string')
                    labels[entry.scope] = entry.label;
            }
            const load = async (withBlocked) => {
                const wantBlocked = withBlocked !== undefined ? withBlocked : showBlocked;
                setLoading(true);
                setError('');
                try {
                    const params = new URLSearchParams({ session: sessionId });
                    if (wantBlocked)
                        params.set('blocked', '1');
                    const value = await api(`session-records?${params}`);
                    setRecords(Array.isArray(value.records) ? value.records : []);
                    setScopes(Array.isArray(value.scopes) ? value.scopes : []);
                    setBlockedCount(Number(value.blockedCount) || 0);
                    setWorkspaceKey(typeof value.workspace === 'string' ? value.workspace : '');
                }
                catch (e) {
                    setError(String(e.message || e));
                }
                setLoading(false);
            };
            React.useEffect(() => { load(false); }, [sessionId]);
            const unblock = async (rec) => {
                const level = rec.blockedLevel === 'workspace' ? 'workspace' : 'session';
                const workspace = workspaceKey !== ''
                    ? workspaceKey
                    : (typeof rec.scope === 'string' && rec.scope.startsWith('project:') ? rec.scope : '');
                const value = await api('blocks', {
                    level,
                    session: sessionId,
                    workspace,
                    scope: rec.scope,
                    ...(typeof rec.blockedId === 'string' && rec.blockedId !== '' ? { id: rec.blockedId } : {}),
                    restore: true,
                });
                const removed = Array.isArray(value?.removed) ? value.removed.reduce((sum, item) => sum + (Number(item?.removed) || 0), 0) : 0;
                setNotice(removed > 0 ? '已解除屏蔽' : '这条屏蔽已经不在了');
                setTimeout(() => setNotice(''), 2200);
                await load();
            };
            const scopeRows = scopes
                .filter((s) => s && typeof s.scope === 'string')
                .sort((a, b) => (Number(b.records) || 0) - (Number(a.records) || 0) || a.scope.localeCompare(b.scope));
            return h('div', { className: 'mem-recs' }, h('div', { className: 'mem-recs-toolbar' }, h('span', { className: 'muted' }, `本会话可见 ${scopeRows.length} 个作用域 · ${records.length} 条记忆`), h('span', { className: 'spacer' }), blockedCount > 0
                ? h('button', {
                    className: 'linkbtn' + (showBlocked ? ' on' : ''),
                    title: '被 Agent 屏蔽的记录不参与检索与注入；勾上才显示，并可在卡片里解除',
                    onClick: () => { const next = !showBlocked; setShowBlocked(next); load(next); },
                }, `${showBlocked ? '隐藏' : '显示'}已屏蔽 ${blockedCount}`)
                : null, h('button', { onClick: () => load(), disabled: loading }, loading ? '刷新中…' : '刷新'), notice !== '' ? h('span', { className: 'meta-done' }, notice) : null), scopeRows.length > 0
                ? h('div', { className: 'mem-recs-scopes' }, scopeRows.map((row) => h('span', {
                    key: row.scope,
                    className: 'badge scope' + (row.blocked ? ' blocked' : ''),
                    title: scopeTitle(row.scope, scopeLabel(row.scope, labels))
                        + (row.blocked ? `\n已屏蔽（${row.blockedLevel === 'workspace' ? '工作区级' : '会话级'}）：本会话不会检索 / 注入它` : ''),
                }, `${scopeLabel(row.scope, labels)} · ${Number(row.records) || 0}`)))
                : null, error ? h('div', { className: 'err' }, error) : null, h('div', { className: 'mem-recs-scroll' + (records.length > 0 || loading ? '' : ' is-empty') }, records.length === 0 && !loading
                ? h('div', { className: 'empty' }, error === '' ? '这个会话的可见域里还没有记忆' : '加载失败')
                : h('div', { className: 'list' }, records.map((rec) => h(RecordCard, {
                    key: rec.id,
                    rec,
                    labels,
                    vectorOn: false,
                    onSaved: () => load(),
                    onDeleted: () => load(),
                    onUnblock: unblock,
                })))));
        }
        function MemoryAuditView({ sessionId, openView, sessionInfo }) {
            const [view, setView] = React.useState('records');
            const openTrajectory = (focus) => {
                try {
                    if (typeof openView === 'function') {
                        openView('trajectory', focus);
                        return { opened: true, focused: focus !== undefined };
                    }
                }
                catch (error) { noteClientError('client', error); }
                return { opened: false, focused: false };
            };
            return h('div', {
                className: 'memp mem-view',
                'data-conversation-composer-overlay': '',
            }, h('div', { className: 'mem-view-head' }, h('div', { className: 'subtabs' }, h('button', {
                className: 'subtab' + (view === 'records' ? ' on' : ''),
                onClick: () => setView('records'),
            }, '记录'), h('button', {
                className: 'subtab' + (view === 'audit' ? ' on' : ''),
                onClick: () => setView('audit'),
            }, '审计')), h('span', { className: 'muted' }, view === 'records'
                ? '本会话权限范围内的记忆；被屏蔽的可以点开「显示已屏蔽」再解除。'
                : '本会话的注入评估、投递与记忆工具调用；选中一条可在轨迹里精确定位。'), h('span', { className: 'spacer' }), h('button', {
                className: 'linkbtn',
                onClick: () => openMemoryAuditPanel({ sessionId }),
            }, '打开完整面板')), h('div', { className: 'mem-view-body' }, view === 'records'
                ? h(SessionRecordsTab, { sessionId })
                : h(AuditTab, {
                    scopes: [],
                    records: [],
                    sessionInfo,
                    lockSession: sessionId,
                    audience: 'view',
                    openTrajectory,
                })));
        }
        function TrajectoryMemoryBadge() {
            const [badge, setBadge] = React.useState(null);
            const cache = React.useRef(new Map());
            React.useEffect(() => {
                let disposed = false;
                let raf = 0;
                const rafFn = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : ((fn) => setTimeout(fn, 16));
                const cancelFn = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : ((id) => clearTimeout(id));
                const schedule = () => {
                    if (disposed || raf !== 0)
                        return;
                    raf = rafFn(() => { raf = 0; tick(); });
                };
                const tick = () => {
                    try {
                        if (typeof document === 'undefined' || typeof window === 'undefined')
                            return;
                        const row = document.querySelector('tr[data-selected="true"][data-trajectory-row-key]');
                        const callId = trajectoryRowCallId(row);
                        const sessionId = currentSessionId();
                        if (!row || callId === undefined || sessionId === undefined) {
                            setBadge(null);
                            return;
                        }
                        const rect = row.getBoundingClientRect();
                        const clip = trajectoryRowClip(row);
                        if (clip !== null && (rect.top < clip.top - 0.5 || rect.bottom > clip.bottom + 0.5)) {
                            setBadge(null);
                            return;
                        }
                        const position = {
                            top: Math.max(4, rect.top + 4),
                            left: Math.max(8, Math.min(window.innerWidth - 132, rect.right - 122)),
                        };
                        const key = `${sessionId}|${callId}`;
                        const cached = cache.current.get(key);
                        const now = Date.now();
                        if (cached && cached.pending === true)
                            return;
                        if (cached && now - cached.at < 4000) {
                            setBadge(cached.entries.length === 0 ? null : { ...position, sessionId, callId, entries: cached.entries });
                            return;
                        }
                        cache.current.set(key, { at: now, pending: true, entries: [] });
                        api(`audit?session=${encodeURIComponent(sessionId)}&operation=${encodeURIComponent(callId)}&limit=20`)
                            .then((value) => {
                            const entries = value && Array.isArray(value.entries) ? value.entries : [];
                            cache.current.set(key, { at: Date.now(), pending: false, entries });
                            if (!disposed)
                                schedule();
                        })
                            .catch(() => {
                            cache.current.set(key, { at: Date.now(), pending: false, entries: [] });
                        });
                    }
                    catch (error) { noteClientError('client', error); }
                };
                let observer = null;
                try {
                    observer = new MutationObserver(schedule);
                    observer.observe(document.body, {
                        childList: true,
                        subtree: true,
                        attributes: true,
                        attributeFilter: ['data-selected'],
                    });
                }
                catch {
                    observer = null;
                }
                const onScroll = () => schedule();
                let onResize = onScroll;
                try {
                    window.addEventListener('scroll', onScroll, true);
                    window.addEventListener('resize', onResize);
                }
                catch (error) { noteClientError('client', error); }
                schedule();
                return () => {
                    disposed = true;
                    if (raf !== 0)
                        cancelFn(raf);
                    try {
                        observer?.disconnect();
                    }
                    catch (error) { noteClientError('client', error); }
                    try {
                        window.removeEventListener('scroll', onScroll, true);
                        window.removeEventListener('resize', onResize);
                    }
                    catch (error) { noteClientError('client', error); }
                };
            }, []);
            if (badge === null)
                return null;
            return h('button', {
                className: 'mem-traj-chip',
                style: { top: badge.top, left: badge.left },
                title: '这次工具调用有记忆审计记录；点击在记忆面板里查看',
                onClick: () => {
                    openMemoryAuditPanel({
                        sessionId: badge.sessionId,
                        callId: badge.callId,
                        ...(badge.entries[0]?.id ? { entryId: badge.entries[0].id } : {}),
                    });
                    setBadge(null);
                },
            }, h('span', { className: 'dot' }), `记忆 ${badge.entries.length}`);
        }
        function TrajectoryMemoryMarks() {
            const [marks, setMarks] = React.useState([]);
            const cacheRef = React.useRef(new Map());
            React.useEffect(() => {
                let disposed = false;
                let raf = 0;
                const rafFn = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : ((fn) => setTimeout(fn, 16));
                const cancelFn = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : ((id) => clearTimeout(id));
                const same = (a, b) => a.length === b.length && a.every((mark, index) => {
                    const other = b[index];
                    return other !== undefined
                        && mark.callId === other.callId
                        && Math.abs(mark.top - other.top) < 1
                        && Math.abs(mark.left - other.left) < 1
                        && mark.count === other.count;
                });
                const tick = () => {
                    try {
                        if (disposed || typeof document === 'undefined' || typeof window === 'undefined')
                            return;
                        const sessionId = currentSessionId();
                        if (sessionId === undefined) {
                            setMarks((prev) => prev.length === 0 ? prev : []);
                            return;
                        }
                        const rows = [...document.querySelectorAll('tr[data-trajectory-row-key]')];
                        if (rows.length === 0) {
                            setMarks((prev) => prev.length === 0 ? prev : []);
                            return;
                        }
                        const visible = new Map();
                        for (const row of rows) {
                            const callId = trajectoryRowCallId(row);
                            if (callId === undefined)
                                continue;
                            const rect = row.getBoundingClientRect();
                            if (rect.bottom < 0 || rect.top > window.innerHeight || rect.height <= 0)
                                continue;
                            const clip = trajectoryRowClip(row);
                            if (clip !== null && (rect.top < clip.top - 0.5 || rect.bottom > clip.bottom + 0.5))
                                continue;
                            visible.set(callId, rect);
                        }
                        if (visible.size === 0) {
                            setMarks((prev) => prev.length === 0 ? prev : []);
                            return;
                        }
                        const cached = cacheRef.current.get(sessionId);
                        const now = Date.now();
                        if (cached && cached.pending === true)
                            return;
                        if (!cached || now - cached.at > 3000) {
                            cacheRef.current.set(sessionId, { at: now, pending: true, byOp: new Map() });
                            api(`audit?session=${encodeURIComponent(sessionId)}&limit=200`)
                                .then((value) => {
                                const byOp = new Map();
                                const entries = value && Array.isArray(value.entries) ? value.entries : [];
                                for (const entry of entries) {
                                    const callId = auditEntryCallId(entry);
                                    if (callId !== undefined)
                                        byOp.set(callId, (byOp.get(callId) ?? 0) + 1);
                                }
                                cacheRef.current.set(sessionId, { at: Date.now(), pending: false, byOp });
                                if (!disposed)
                                    schedule();
                            })
                                .catch(() => {
                                cacheRef.current.set(sessionId, { at: Date.now(), pending: false, byOp: new Map() });
                            });
                            if (!cached)
                                return;
                        }
                        const byOp = cached && cached.byOp instanceof Map ? cached.byOp : null;
                        if (byOp === null)
                            return;
                        const next = [];
                        for (const [callId, rect] of visible) {
                            const count = byOp.get(callId);
                            if (count === undefined)
                                continue;
                            next.push({
                                callId,
                                count,
                                top: Math.max(2, rect.top + (rect.height - 16) / 2),
                                left: Math.max(2, rect.left + 22),
                                sessionId,
                            });
                        }
                        setMarks((prev) => same(prev, next) ? prev : next);
                    }
                    catch (error) { noteClientError('client', error); }
                };
                const schedule = () => {
                    if (disposed || raf !== 0)
                        return;
                    raf = rafFn(() => { raf = 0; tick(); });
                };
                let observer = null;
                try {
                    observer = new MutationObserver(schedule);
                    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-selected'] });
                }
                catch {
                    observer = null;
                }
                const onScroll = () => schedule();
                let timer = null;
                try {
                    window.addEventListener('scroll', onScroll, true);
                    window.addEventListener('resize', onScroll);
                    timer = setInterval(tick, 800);
                }
                catch (error) { noteClientError('client', error); }
                schedule();
                return () => {
                    disposed = true;
                    if (raf !== 0)
                        cancelFn(raf);
                    if (timer !== null)
                        clearInterval(timer);
                    try {
                        observer?.disconnect();
                    }
                    catch (error) { noteClientError('client', error); }
                    try {
                        window.removeEventListener('scroll', onScroll, true);
                        window.removeEventListener('resize', onScroll);
                    }
                    catch (error) { noteClientError('client', error); }
                };
            }, []);
            if (marks.length === 0)
                return null;
            return h(React.Fragment, null, marks.map((mark) => h('button', {
                key: `${mark.sessionId}:${mark.callId}`,
                className: 'mem-traj-mark',
                style: { top: mark.top, left: mark.left },
                title: `这次调用有 ${mark.count} 条记忆审计；点击在记忆面板里查看`,
                onClick: (event) => {
                    try {
                        event.stopPropagation();
                    }
                    catch (error) { noteClientError('client', error); }
                    openMemoryAuditPanel({ sessionId: mark.sessionId, callId: mark.callId });
                },
            }, h('svg', { width: 12, height: 12, viewBox: NAV_VIEW_BOX, fill: 'none', 'aria-hidden': 'true' }, h('rect', { ...NAV_FRAME, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 }), h('path', { d: NAV_RING, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' })))));
        }
        function TrajectoryDetailAudit() {
            const [layout, setLayout] = React.useState({
                visible: false, tabTop: 0, tabLeft: 0, tabWidth: 88, paneTop: 0, paneLeft: 0, paneWidth: 0, paneHeight: 0,
            });
            const [open, setOpen] = React.useState(false);
            const [callId, setCallId] = React.useState(undefined);
            const [sessionId, setSessionId] = React.useState(undefined);
            const [entries, setEntries] = React.useState([]);
            const [loading, setLoading] = React.useState(false);
            const [error, setError] = React.useState('');
            const layoutRef = React.useRef(layout);
            const openRef = React.useRef(false);
            const keyRef = React.useRef('');
            const cacheRef = React.useRef(new Map());
            const setOpenBoth = (value) => { openRef.current = value; setOpen(value); };
            const loadAudit = (sid, cid) => {
                const key = `${sid}|${cid}`;
                const cached = cacheRef.current.get(key);
                if (cached && cached.pending === true)
                    return;
                if (cached && Date.now() - cached.at < 4000) {
                    setEntries(cached.entries);
                    setLoading(false);
                    setError('');
                    return;
                }
                cacheRef.current.set(key, { at: Date.now(), pending: true, entries: [] });
                setLoading(true);
                setError('');
                api(`audit?session=${encodeURIComponent(sid)}&operation=${encodeURIComponent(cid)}&limit=50`)
                    .then((value) => {
                    const list = value && Array.isArray(value.entries) ? value.entries : [];
                    cacheRef.current.set(key, { at: Date.now(), pending: false, entries: list });
                    if (keyRef.current === key) {
                        setEntries(list);
                        setLoading(false);
                    }
                })
                    .catch((reason) => {
                    cacheRef.current.set(key, { at: Date.now(), pending: false, entries: [] });
                    if (keyRef.current === key) {
                        setEntries([]);
                        setLoading(false);
                        setError(String(reason?.message || reason));
                    }
                });
            };
            React.useEffect(() => {
                let disposed = false;
                let raf = 0;
                const rafFn = typeof requestAnimationFrame === 'function' ? requestAnimationFrame : ((fn) => setTimeout(fn, 16));
                const cancelFn = typeof cancelAnimationFrame === 'function' ? cancelAnimationFrame : ((id) => clearTimeout(id));
                const apply = (next) => {
                    const prev = layoutRef.current;
                    if (prev.visible === next.visible
                        && Math.abs(prev.tabTop - next.tabTop) < 1
                        && Math.abs(prev.tabLeft - next.tabLeft) < 1
                        && Math.abs(prev.paneTop - next.paneTop) < 1
                        && Math.abs(prev.paneLeft - next.paneLeft) < 1
                        && Math.abs(prev.paneWidth - next.paneWidth) < 1
                        && Math.abs(prev.paneHeight - next.paneHeight) < 1)
                        return;
                    layoutRef.current = next;
                    setLayout(next);
                };
                const hide = () => {
                    apply({ visible: false, tabTop: 0, tabLeft: 0, tabWidth: 88, paneTop: 0, paneLeft: 0, paneWidth: 0, paneHeight: 0 });
                    keyRef.current = '';
                };
                const tick = () => {
                    try {
                        if (disposed || typeof document === 'undefined' || typeof window === 'undefined')
                            return;
                        const details = document.querySelector('[class*="_details"]');
                        if (details === null) {
                            hide();
                            return;
                        }
                        const tabs = details.querySelector('[class*="_detailTabs"]');
                        const body = details.querySelector('[class*="_detailBody"]');
                        const row = document.querySelector('tr[data-selected="true"][data-trajectory-row-key]');
                        if (tabs === null || body === null || row === null) {
                            hide();
                            return;
                        }
                        const detailsRect = details.getBoundingClientRect();
                        const tabsRect = tabs.getBoundingClientRect();
                        if (detailsRect.width < 220 || detailsRect.height < 120 || tabsRect.height === 0) {
                            hide();
                            return;
                        }
                        const sid = currentSessionId();
                        if (sid === undefined) {
                            hide();
                            return;
                        }
                        if (tabs.style.paddingRight !== '96px')
                            tabs.style.paddingRight = '96px';
                        const cid = trajectoryRowCallId(row);
                        const key = `${sid}|${cid ?? ''}`;
                        if (key !== keyRef.current) {
                            keyRef.current = key;
                            setCallId(cid);
                            setSessionId(sid);
                            setOpenBoth(false);
                            if (cid === undefined) {
                                setEntries([]);
                                setLoading(false);
                                setError('');
                            }
                            else {
                                loadAudit(sid, cid);
                            }
                        }
                        const tabWidth = 88;
                        const tabTop = tabsRect.top + 4;
                        const tabLeft = Math.max(0, tabsRect.right - tabWidth - 4);
                        const paneTop = tabsRect.bottom;
                        const paneLeft = detailsRect.left;
                        const paneWidth = detailsRect.width;
                        const composerSeat = document.querySelector('[class*="_composerSeat"]');
                        const composerRect = composerSeat ? composerSeat.getBoundingClientRect() : null;
                        const paneBottom = composerRect !== null && composerRect.height > 0
                            ? Math.min(detailsRect.bottom, composerRect.top)
                            : detailsRect.bottom;
                        const paneHeight = Math.max(0, paneBottom - tabsRect.bottom);
                        apply({ visible: true, tabTop, tabLeft, tabWidth, paneTop, paneLeft, paneWidth, paneHeight });
                    }
                    catch (error) { noteClientError('client', error); }
                };
                const schedule = () => {
                    if (disposed || raf !== 0)
                        return;
                    raf = rafFn(() => { raf = 0; tick(); });
                };
                let observer = null;
                try {
                    observer = new MutationObserver(schedule);
                    observer.observe(document.body, {
                        childList: true,
                        subtree: true,
                        attributes: true,
                        attributeFilter: ['data-selected', 'class', 'style'],
                    });
                }
                catch {
                    observer = null;
                }
                const onScroll = () => schedule();
                let timer = null;
                try {
                    window.addEventListener('scroll', onScroll, true);
                    window.addEventListener('resize', onScroll);
                    timer = setInterval(tick, 700);
                }
                catch (error) { noteClientError('client', error); }
                const onDocClick = (event) => {
                    try {
                        const target = event.target;
                        if (!target || typeof target.closest !== 'function')
                            return;
                        if (target.closest('.mem-traj-audit-tab') || target.closest('.mem-traj-audit-pane'))
                            return;
                        if (target.closest('[class*="_detailTab"]'))
                            setOpenBoth(false);
                    }
                    catch (error) { noteClientError('client', error); }
                };
                try {
                    document.addEventListener('click', onDocClick, true);
                }
                catch (error) { noteClientError('client', error); }
                schedule();
                return () => {
                    disposed = true;
                    if (raf !== 0)
                        cancelFn(raf);
                    if (timer !== null)
                        clearInterval(timer);
                    try {
                        observer?.disconnect();
                    }
                    catch (error) { noteClientError('client', error); }
                    try {
                        window.removeEventListener('scroll', onScroll, true);
                        window.removeEventListener('resize', onScroll);
                        document.removeEventListener('click', onDocClick, true);
                    }
                    catch (error) { noteClientError('client', error); }
                };
            }, []);
            if (!layout.visible)
                return null;
            const toggle = () => setOpenBoth(!openRef.current);
            const close = () => setOpenBoth(false);
            const openInPanel = (entryId) => {
                openMemoryAuditPanel({
                    sessionId,
                    ...(callId !== undefined ? { callId } : {}),
                    ...(entryId !== undefined ? { entryId } : {}),
                });
            };
            const rowView = (entry) => {
                const ids = entry.selected && Array.isArray(entry.selected.contentIds) ? entry.selected.contentIds : [];
                const outcome = auditOutcomeMeta(entry.outcome);
                return h('button', {
                    key: entry.id,
                    className: 'mem-traj-audit-row',
                    title: `${fmtTime(entry.at)} · ${entry.trigger || entry.stage || ''}`,
                    onClick: () => openInPanel(entry.id),
                }, h('div', { className: 'mem-traj-audit-row-top' }, h('span', { className: 't' }, shortTime(entry.at)), h('span', { className: 'ch' }, `${auditChannelLabel(entry.channel)} · ${entry.kind || 'event'}`), h('span', { className: 'spacer' }), h('span', { className: `audit-pill ${outcome.tone}` }, outcome.label)), h('div', { className: 'mem-traj-audit-row-meta' }, `${entry.trigger || '—'}${entry.stage ? ` / ${entry.stage}` : ''}`
                    + (entry.delivery ? ` · ${auditDeliveryMeta(entry).label}` : '')
                    + (entry.candidates !== undefined ? ` · 候选 ${entry.candidates}` : '')
                    + (entry.selected && entry.selected.count !== undefined ? ` · 选中 ${entry.selected.count}` : '')), ids.length > 0
                    ? h('div', { className: 'mem-traj-audit-row-ids' }, ids.slice(0, 4).map((id) => h('span', { className: 'audit-id', key: id }, String(id).length > 14 ? `${String(id).slice(0, 10)}…` : String(id))), ids.length > 4 ? h('span', { className: 'audit-id-sub' }, `+${ids.length - 4}`) : null)
                    : null);
            };
            return h(React.Fragment, null, h('button', {
                className: 'mem-traj-audit-tab' + (open ? ' on' : ''),
                style: { top: layout.tabTop, left: layout.tabLeft, width: layout.tabWidth },
                title: callId === undefined ? '这条记录没有 callId 锚点，可打开本会话记忆审计' : `查看这次调用的记忆审计（${callId}）`,
                onClick: toggle,
            }, `记忆审计${entries.length > 0 ? ` ${entries.length}` : ''}`), open
                ? h('div', {
                    className: 'memp mem-traj-audit-pane',
                    style: {
                        top: layout.paneTop,
                        left: layout.paneLeft,
                        width: layout.paneWidth,
                        height: layout.paneHeight,
                    },
                }, h('div', { className: 'mem-traj-audit-pane-head' }, h('b', null, '记忆审计'), callId !== undefined ? h('span', { className: 'mono', title: callId }, callId.length > 20 ? `${callId.slice(0, 18)}…` : callId) : null, h('span', { className: 'spacer' }), h('button', { className: 'linkbtn', onClick: close }, '返回轨迹')), h('div', { className: 'mem-traj-audit-pane-body' }, loading
                    ? h('div', { className: 'mem-traj-audit-empty' }, '加载审计…')
                    : error
                        ? h('div', { className: 'mem-traj-audit-empty' }, `加载失败：${error}`)
                        : entries.length === 0
                            ? h('div', { className: 'mem-traj-audit-empty' }, callId === undefined
                                ? '这条轨迹记录没有 callId 锚点，无法精确过滤；可以打开本会话记忆审计，按轮次/步骤查找。'
                                : '这次调用没有记忆审计记录（可能发生在审计开启前，或已被容量策略淘汰）。')
                            : entries.map(rowView)), h('div', { className: 'mem-traj-audit-pane-foot' }, h('span', { className: 'muted' }, entries.length > 0 ? `${entries.length} 条` : ''), h('span', { className: 'spacer' }), h('button', { onClick: () => openInPanel(entries[0]?.id) }, '打开本会话记忆审计')))
                : null);
        }
        const inject = ['slots'];
        function MemoryPage({ openSession, sessionInfo } = {}) {
            return h('div', { className: 'mem-page' }, h('div', { className: 'mem-page-head' }, h('h2', null, '记忆系统')), h(MemoryPanel, { openSession, sessionInfo, audience: 'panel' }));
        }
        const NAV_ICON_NS = 'http://www.w3.org/2000/svg';
        const NAV_VIEW_BOX = '0 0 16 16';
        const NAV_RING = 'M7.35 6.87 A1.52 1.52 0 0 1 9.51 7.13 A1.96 1.96 0 0 1 9.09 9.89 A2.41 2.41 0 0 1 5.72 9.31 A2.85 2.85 0 0 1 6.46 5.34 A3.29 3.29 0 0 1 11.04 6.24 A3.74 3.74 0 0 1 9.98 11.43 A4.18 4.18 0 0 1 4.19 10.20';
        const NAV_FRAME = { x: 1.65, y: 1.65, width: 12.7, height: 12.7, rx: 3.8 };
        function NavLineIcon({ size = 16 } = {}) {
            return h('svg', { width: size, height: size, viewBox: NAV_VIEW_BOX, fill: 'none', 'aria-hidden': 'true' }, h('rect', { ...NAV_FRAME, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 }), h('path', { d: NAV_RING, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3, strokeLinecap: 'round', strokeLinejoin: 'round' }));
        }
        function MemoryVisibilityButton({ sessionId } = {}) {
            const [open, setOpen] = React.useState(false);
            const [loading, setLoading] = React.useState(false);
            const [busy, setBusy] = React.useState(false);
            const [error, setError] = React.useState('');
            const [data, setData] = React.useState(null);
            const [level, setLevel] = React.useState('normal');
            const [entries, setEntries] = React.useState({});
            const [savedEntries, setSavedEntries] = React.useState({});
            const [pendingRevoke, setPendingRevoke] = React.useState({});
            const [perms, setPerms] = React.useState({});
            const [bound, setBound] = React.useState({});
            const [bindBusy, setBindBusy] = React.useState('');
            const [defaultBound, setDefaultBound] = React.useState({});
            const [catalog, setCatalog] = React.useState([]);
            const [search, setSearch] = React.useState('');
            const [anchor, setAnchor] = React.useState(null);
            const [grants, setGrants] = React.useState([]);
            const [grantBusy, setGrantBusy] = React.useState('');
            const [grantError, setGrantError] = React.useState('');
            const wrapRef = React.useRef(null);
            const popRef = React.useRef(null);
            React.useEffect(() => {
                if (!open)
                    return undefined;
                if (typeof document === 'undefined' || typeof document.addEventListener !== 'function')
                    return undefined;
                const inside = (node, target) => Boolean(node && typeof node.contains === 'function' && node.contains(target));
                const onDown = (event) => {
                    try {
                        const target = event ? event.target : null;
                        if (inside(wrapRef.current, target) || inside(popRef.current, target))
                            return;
                        setOpen(false);
                    }
                    catch (error) { noteClientError('client', error); }
                };
                const onKey = (event) => { if (event && event.key === 'Escape')
                    setOpen(false); };
                document.addEventListener('mousedown', onDown);
                document.addEventListener('keydown', onKey);
                return () => {
                    try {
                        document.removeEventListener('mousedown', onDown);
                        document.removeEventListener('keydown', onKey);
                    }
                    catch (error) { noteClientError('client', error); }
                };
            }, [open]);
            const applyPayload = (value) => {
                if (!value || typeof value !== 'object')
                    return;
                setData(value);
                const config = (value.override && typeof value.override === 'object' && !Array.isArray(value.override))
                    ? value.override
                    : (value.effective && typeof value.effective === 'object' && !Array.isArray(value.effective) ? value.effective : null);
                setLevel(config && (config.level === 'absolute' || config.level === 'none') ? config.level : 'normal');
                const selected = new Set();
                const selectedRules = config && Array.isArray(config.scopes) ? config.scopes : [];
                for (const rule of selectedRules) {
                    const scope = typeof rule === 'string' ? rule : rule && typeof rule.scope === 'string' ? rule.scope : '';
                    if (scope !== '')
                        selected.add(scope);
                }
                if (selected.size === 0 && Array.isArray(value.defaults)) {
                    for (const scope of value.defaults)
                        if (typeof scope === 'string' && scope !== '')
                            selected.add(scope);
                }
                const nextCatalog = [];
                const seen = new Set();
                for (const item of Array.isArray(value.scopes) ? value.scopes : []) {
                    if (!item || typeof item.scope !== 'string' || item.scope === '' || seen.has(item.scope))
                        continue;
                    seen.add(item.scope);
                    nextCatalog.push(item);
                }
                for (const scope of selected) {
                    if (seen.has(scope))
                        continue;
                    seen.add(scope);
                    nextCatalog.push({ scope, label: scopeDisplayName(scope), records: 0 });
                }
                if (selected.size === 0) {
                    for (const item of nextCatalog) {
                        if (item.scope === 'global' || item.scope.startsWith('session:') || item.scope.startsWith('project:')) {
                            selected.add(item.scope);
                        }
                    }
                }
                const nextEntries = {};
                for (const item of nextCatalog)
                    nextEntries[item.scope] = selected.has(item.scope);
                const ruleByScope = new Map();
                for (const rule of selectedRules) {
                    const scope = typeof rule === 'string' ? rule : rule && typeof rule.scope === 'string' ? rule.scope : '';
                    if (scope !== '' && !ruleByScope.has(scope))
                        ruleByScope.set(scope, rule);
                }
                const boundSet = new Set((Array.isArray(value.bindings) ? value.bindings : [])
                    .filter((scope) => typeof scope === 'string' && scope !== ''));
                const defaultSet = new Set((Array.isArray(value.defaultScopes)
                    ? value.defaultScopes
                    : (Array.isArray(value.defaults) ? value.defaults : []).filter((scope) => typeof scope === 'string'
                        && (scope === 'global' || scope.startsWith('session:') || scope.startsWith('project:'))))
                    .filter((scope) => typeof scope === 'string' && scope !== ''));
                const nextPerms = {};
                const nextBound = {};
                const nextDefaultBound = {};
                for (const item of nextCatalog) {
                    const rule = ruleByScope.get(item.scope);
                    nextPerms[item.scope] = {
                        read: rule ? rule.read !== false : item.read !== false,
                        write: rule ? rule.write !== false : item.write !== false,
                    };
                    nextBound[item.scope] = boundSet.has(item.scope);
                    nextDefaultBound[item.scope] = defaultSet.has(item.scope) || item.defaultBound === true;
                }
                setCatalog(nextCatalog);
                setEntries(nextEntries);
                setSavedEntries({ ...nextEntries });
                setPerms(nextPerms);
                setBound(nextBound);
                setDefaultBound(nextDefaultBound);
            };
            const load = () => {
                setLoading(true);
                setError('');
                api(`visibility?session=${encodeURIComponent(sessionId)}`)
                    .then(applyPayload)
                    .catch((e) => setError(String((e && e.message) || e)))
                    .finally(() => setLoading(false));
            };
            React.useEffect(() => {
                if (typeof sessionId !== 'string' || sessionId === '')
                    return;
                load();
            }, [sessionId]);
            const toggle = (event) => {
                if (open) {
                    setOpen(false);
                    return;
                }
                let nextAnchor = null;
                try {
                    const rect = event && event.currentTarget && event.currentTarget.getBoundingClientRect
                        ? event.currentTarget.getBoundingClientRect()
                        : null;
                    if (rect)
                        nextAnchor = { left: rect.left, top: rect.top };
                }
                catch {
                    nextAnchor = null;
                }
                setAnchor(nextAnchor);
                setSearch('');
                setOpen(true);
                load();
            };
            const loadGrants = () => {
                if (typeof sessionId !== 'string' || sessionId === '')
                    return;
                api(`grants?session=${encodeURIComponent(sessionId)}`)
                    .then((value) => {
                    setGrants(Array.isArray(value.grants) ? value.grants : []);
                    setGrantError('');
                })
                    .catch((e) => setGrantError(String((e && e.message) || e)));
            };
            React.useEffect(() => {
                if (typeof sessionId !== 'string' || sessionId === '')
                    return undefined;
                setGrants([]);
                loadGrants();
                if (typeof setInterval !== 'function')
                    return undefined;
                const timer = setInterval(() => {
                    if (typeof document !== 'undefined' && document.hidden)
                        return;
                    loadGrants();
                }, 3000);
                return () => clearInterval(timer);
            }, [sessionId]);
            React.useEffect(() => {
                if (open)
                    return;
                setPendingRevoke((prev) => (Object.keys(prev).length === 0 ? prev : {}));
                setGrantError((prev) => (prev === '' ? prev : ''));
                setEntries((prev) => {
                    const keys = Object.keys(prev);
                    const next = {};
                    let changed = false;
                    for (const scope of keys) {
                        next[scope] = Boolean(savedEntries[scope]);
                        if (next[scope] !== prev[scope])
                            changed = true;
                    }
                    return changed ? next : prev;
                });
            }, [open, savedEntries]);
            const revokeGrant = (grant) => {
                if (!grant || grant.inherited === true)
                    return Promise.resolve();
                const id = typeof grant.id === 'string' ? grant.id : '';
                if (id === '')
                    return Promise.resolve();
                const owner = typeof grant.ownerSession === 'string' && grant.ownerSession !== '' ? grant.ownerSession : sessionId;
                setGrantBusy(id);
                setGrantError('');
                return api('grants', { session: owner, id, view: sessionId })
                    .then((value) => setGrants(Array.isArray(value.grants) ? value.grants : []))
                    .catch((e) => setGrantError(String((e && e.message) || e)))
                    .finally(() => setGrantBusy(''));
            };
            const toggleScope = (scope) => {
                const grant = grantsByScope.get(scope);
                if (!grant) {
                    setEntries((prev) => ({ ...prev, [scope]: !prev[scope] }));
                    return;
                }
                if (grant.inherited === true) {
                    setEntries((prev) => ({ ...prev, [scope]: true }));
                    setGrantError('继承自父会话的授权需要到父会话撤销');
                    return;
                }
                const pending = Boolean(pendingRevoke[scope]);
                setPendingRevoke((prev) => {
                    const next = { ...prev };
                    if (pending)
                        delete next[scope];
                    else
                        next[scope] = true;
                    return next;
                });
                setEntries((prev) => ({ ...prev, [scope]: pending ? Boolean(savedEntries[scope]) : false }));
            };
            const togglePerm = (scope, key) => {
                setPerms((prev) => {
                    const current = prev[scope] ?? { read: true, write: true };
                    return { ...prev, [scope]: { ...current, [key]: !current[key] } };
                });
            };
            const toggleBound = (scope) => {
                if (typeof sessionId !== 'string' || sessionId === '')
                    return;
                if (bindBusy !== '')
                    return;
                if (defaultBound[scope] || String(scope).startsWith('session:'))
                    return;
                const previous = { ...bound };
                const nextBound = { ...bound, [scope]: !bound[scope] };
                const bindings = catalog
                    .filter((item) => nextBound[item.scope] && !defaultBound[item.scope] && !String(item.scope).startsWith('session:'))
                    .map((item) => item.scope);
                setBound(nextBound);
                setBindBusy(scope);
                setError('');
                api('bindings', { session: sessionId, bindings })
                    .then((value) => {
                    const saved = Array.isArray(value && value.bindings) ? value.bindings : bindings;
                    const confirmed = {};
                    for (const item of catalog) {
                        confirmed[item.scope] = defaultBound[item.scope] === true || saved.includes(item.scope);
                    }
                    setBound(confirmed);
                    setData((prev) => (prev && typeof prev === 'object' ? { ...prev, bindings: saved } : prev));
                })
                    .catch((e) => {
                    setBound(previous);
                    setError(String((e && e.message) || e));
                })
                    .finally(() => setBindBusy(''));
            };
            const selectAll = () => {
                setEntries((prev) => {
                    const next = { ...prev };
                    for (const key of Object.keys(next))
                        next[key] = true;
                    return next;
                });
                setPendingRevoke({});
            };
            const clearAll = () => {
                setEntries((prev) => {
                    const next = { ...prev };
                    for (const key of Object.keys(next))
                        next[key] = false;
                    return next;
                });
                const next = {};
                let inherited = 0;
                for (const grant of Array.isArray(grants) ? grants : []) {
                    if (!grant || typeof grant.scope !== 'string' || grant.scope === '')
                        continue;
                    if (grant.inherited === true) {
                        inherited += 1;
                        continue;
                    }
                    next[grant.scope] = true;
                }
                setPendingRevoke(next);
                if (inherited > 0)
                    setGrantError('继承自父会话的授权需要到父会话撤销');
            };
            const save = (config, revokeFirst) => {
                setBusy(true);
                setError('');
                const bindings = catalog
                    .filter((item) => bound[item.scope] && !defaultBound[item.scope] && !String(item.scope).startsWith('session:'))
                    .map((item) => item.scope);
                let chain = Promise.resolve();
                for (const grant of Array.isArray(revokeFirst) ? revokeFirst : []) {
                    chain = chain.then(() => revokeGrant(grant));
                }
                chain
                    .then(() => api('visibility', { session: sessionId, visibility: config, bindings }))
                    .then((value) => {
                    applyPayload(value);
                    setPendingRevoke({});
                    setOpen(false);
                })
                    .catch((e) => setError(String((e && e.message) || e)))
                    .finally(() => setBusy(false));
            };
            const saveDraft = () => {
                const scopes = catalog.filter((item) => entries[item.scope]).map((item) => ({
                    scope: item.scope,
                    read: perms[item.scope]?.read !== false,
                    write: perms[item.scope]?.write !== false,
                }));
                if (scopes.length === 0) {
                    setError('至少选择一个可见范围');
                    return;
                }
                const pendingGrants = Object.keys(pendingRevoke)
                    .filter((scope) => pendingRevoke[scope])
                    .map((scope) => grantsByScope.get(scope))
                    .filter(Boolean);
                save({ scopes, level }, pendingGrants);
            };
            if (typeof sessionId !== 'string' || sessionId === '')
                return null;
            const override = data && data.override && typeof data.override === 'object' && !Array.isArray(data.override)
                ? data.override
                : null;
            const hasOverride = override !== null;
            const effectiveConfig = override
                ?? (data && data.effective && typeof data.effective === 'object' && !Array.isArray(data.effective) ? data.effective : null);
            const selectedCount = catalog.filter((item) => entries[item.scope]).length;
            const needle = search.trim().toLowerCase();
            const grantList = Array.isArray(grants) ? grants : [];
            const grantsByScope = new Map();
            for (const grant of grantList) {
                if (!grant || typeof grant.scope !== 'string' || grant.scope === '')
                    continue;
                if (!grantsByScope.has(grant.scope))
                    grantsByScope.set(grant.scope, grant);
            }
            const isChecked = (scope) => Boolean(entries[scope])
                || (grantsByScope.has(scope) && !pendingRevoke[scope]);
            const savedChecked = (scope) => Boolean(savedEntries[scope]) || grantsByScope.has(scope);
            const currentSessionScope = (typeof sessionId === 'string' && sessionId !== '') ? `session:${sessionId}` : '';
            const displayName = (scope, label) => (currentSessionScope !== '' && scope === currentSessionScope)
                ? scopeDisplayName(scope, '当前会话')
                : (typeof label === 'string' && label !== '' ? label : scopeDisplayName(scope));
            const matches = (label, scope) => !needle
                || displayName(scope, label).toLowerCase().includes(needle) || String(scope).toLowerCase().includes(needle);
            const visibleScopes = catalog.filter((item) => matches(item.label || item.scope, item.scope));
            const catalogScopes = new Set(catalog.map((item) => item.scope));
            const orphanGrants = grantList.filter((grant) => grant && typeof grant.scope === 'string' && grant.scope !== ''
                && !catalogScopes.has(grant.scope) && matches(grant.label || grant.scope, grant.scope));
            const rows = [
                ...visibleScopes.map((item) => ({ scope: item.scope, name: displayName(item.scope, item.label), item })),
                ...orphanGrants.map((grant) => ({ scope: grant.scope, name: displayName(grant.scope, grant.label), grant })),
            ];
            rows.sort((a, b) => (Number(savedChecked(b.scope)) - Number(savedChecked(a.scope)))
                || a.name.localeCompare(b.name, 'zh-Hans-CN', { sensitivity: 'base', numeric: true })
                || a.scope.localeCompare(b.scope));
            const grantTag = (grant, scope) => {
                const pending = Boolean(pendingRevoke[scope]);
                return h('span', {
                    className: `mem-scope-ai${grant.inherited === true ? ' inherited' : ''}${pending ? ' pending' : ''}`,
                    title: pending
                        ? `Agent 申请的范围外授权（${grantPermissionText(grant.permissions)}）；点「保存」后撤销`
                        : (grant.inherited === true
                            ? `Agent 申请的范围外授权（${grantPermissionText(grant.permissions)}）· 继承自父会话，要到父会话撤销`
                            : `Agent 申请的范围外授权（${grantPermissionText(grant.permissions)}）；取消勾选后点「保存」即撤销`),
                }, pending ? 'AI·待撤销' : (grant.inherited === true ? 'AI·继承' : 'AI'));
            };
            let popStyle = {};
            if (anchor) {
                const width = 340;
                const margin = 8;
                const viewportW = (typeof window !== 'undefined' && Number(window.innerWidth)) || 1024;
                const viewportH = (typeof window !== 'undefined' && Number(window.innerHeight)) || 768;
                popStyle = {
                    left: Math.min(Math.max(margin, anchor.left), Math.max(margin, viewportW - width - margin)),
                    bottom: Math.max(margin, viewportH - anchor.top + 8),
                };
            }
            const levelMeta = [
                { value: 'absolute', label: '绝对限制', hint: '范围外查不到' },
                { value: 'normal', label: '普通限制', hint: '范围外需审批' },
                { value: 'none', label: '无限制', hint: '不限制读写' },
            ];
            const buttonLevel = effectiveConfig && (effectiveConfig.level === 'absolute' || effectiveConfig.level === 'none')
                ? effectiveConfig.level
                : 'normal';
            const buttonLevelLabel = (levelMeta.find((item) => item.value === buttonLevel) ?? levelMeta[1]).label;
            const sourceText = data && data.source === 'inherited'
                ? '继承自父会话'
                : hasOverride ? '本会话已设置' : '本会话使用默认';
            const effectiveScopeKeys = effectiveConfig && Array.isArray(effectiveConfig.scopes)
                ? effectiveConfig.scopes
                    .map((rule) => (typeof rule === 'string' ? rule : rule && typeof rule.scope === 'string' ? rule.scope : ''))
                    .filter((scope) => scope !== '')
                : (data && Array.isArray(data.defaults) ? data.defaults.filter((scope) => typeof scope === 'string') : []);
            const accessibleCount = new Set([
                ...effectiveScopeKeys,
                ...grantList.filter((grant) => grant && typeof grant.scope === 'string' && grant.scope !== '')
                    .map((grant) => grant.scope),
            ]).size;
            const orphanChecked = grantList.filter((grant) => grant && typeof grant.scope === 'string'
                && grant.scope !== '' && !catalogScopes.has(grant.scope) && !pendingRevoke[grant.scope]).length;
            const checkedCount = catalog.filter((item) => isChecked(item.scope)).length + orphanChecked;
            const scopeCountText = `${accessibleCount} 个作用域`;
            const portalTarget = typeof document !== 'undefined' && document !== null && document.body ? document.body : null;
            const popover = open ? h('div', { className: 'mem-scope-pop', ref: popRef, style: popStyle, role: 'dialog', 'aria-label': '记忆权限' }, h('div', { className: 'mem-scope-head' }, h('h4', null, '记忆权限'), h('span', { className: 'spacer' }), h('span', { className: 'mem-scope-count' }, `已选 ${checkedCount}`)), data && data.inherited
                ? h('div', { className: 'hint' }, '当前继承自父会话；保存后在本会话独立生效。')
                : null, h('div', { className: 'mem-scope-level', role: 'radiogroup', 'aria-label': '限制等级' }, levelMeta.map((item) => h('button', {
                key: item.value,
                type: 'button',
                role: 'radio',
                'aria-checked': level === item.value,
                className: `mem-scope-level-btn${level === item.value ? ' on' : ''}`,
                onClick: () => setLevel(item.value),
                title: item.hint,
            }, h('b', null, item.label), h('span', null, item.hint)))), level === 'none'
                ? h('div', { className: 'mem-scope-note' }, '无限制：范围选择会保存，但暂不参与读取限制。')
                : null, h('div', { className: 'mem-scope-search' }, h('input', {
                type: 'search',
                placeholder: '搜索作用域…',
                value: search,
                'aria-label': '搜索作用域',
                onChange: (event) => setSearch(event.target.value),
            }), h('button', { type: 'button', className: 'linkbtn', onClick: selectAll }, '全选'), h('button', { type: 'button', className: 'linkbtn', onClick: clearAll }, '取消全选')), h('div', { className: 'hint' }, '「绑定」点一下立即保存（工作区级）；勾选范围与可读 / 可写点「保存」后生效。'), loading && data === null
                ? h('div', { className: 'hint' }, '读取中…')
                : h('div', { className: 'mem-scope-list' }, rows.length === 0
                    ? h('div', { className: 'hint' }, needle ? '没有匹配的作用域。' : '还没有可选的范围。')
                    : rows.map((row) => {
                        const item = row.item;
                        const grant = item ? grantsByScope.get(row.scope) : row.grant;
                        const checked = isChecked(row.scope);
                        const aiOnly = Boolean(grant) && !entries[row.scope];
                        const toggleFromCard = (event) => {
                            const target = event && event.target;
                            if (target && typeof target.closest === 'function'
                                && target.closest('button,input,textarea,select,a,label'))
                                return;
                            toggleScope(row.scope);
                        };
                        const shownName = displayName(row.scope, item ? item.label : row.grant.label);
                        return h('div', {
                            className: `mem-scope-item${checked ? ' on' : ''}${aiOnly ? ' ai' : ''}`,
                            key: row.scope,
                            onClick: toggleFromCard,
                        }, h('div', { className: 'mem-scope-row' }, h('button', {
                            type: 'button',
                            role: 'checkbox',
                            'aria-checked': checked,
                            className: `mem-scope-check${checked ? ' on' : ''}${aiOnly ? ' ai' : ''}`,
                            onClick: () => toggleScope(row.scope),
                            'aria-label': checked ? '取消选择' : '选择',
                            title: grant
                                ? (grant.inherited === true
                                    ? 'AI 申请的授权（继承自父会话，要到父会话撤销）'
                                    : (pendingRevoke[row.scope] ? '已标记撤销，点「保存」生效' : '取消勾选后点「保存」撤销 AI 申请的这条授权'))
                                : null,
                        }, h('span', { className: 'box' }, checked ? h('svg', { width: 11, height: 11, viewBox: '0 0 12 12', 'aria-hidden': 'true' }, h('path', { d: 'M2 6.2 4.7 9 10 3.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' })) : null)), h('button', {
                            type: 'button',
                            className: 'mem-scope-label',
                            title: item ? scopeTitle(row.scope, shownName) : `${row.scope}（目录中已不可见）`,
                            onClick: () => toggleScope(row.scope),
                        }, shownName), grant ? grantTag(grant, row.scope) : null, h('span', { className: 'cnt' }, item ? `${item.records ?? 0}` : '目录中已不可见')), shownName === String(row.scope)
                            ? null
                            : h('div', { className: 'mem-scope-key', title: String(row.scope) }, String(row.scope)), item
                            ? h('div', { className: 'mem-scope-state-row' }, h('button', {
                                type: 'button',
                                className: `mem-scope-state bind${defaultBound[item.scope] || bound[item.scope] ? ' on' : ''}${defaultBound[item.scope] ? ' locked' : ''}`,
                                'aria-pressed': Boolean(defaultBound[item.scope] || bound[item.scope]),
                                'aria-busy': bindBusy === item.scope,
                                disabled: Boolean(defaultBound[item.scope]) || bindBusy !== '',
                                title: defaultBound[item.scope]
                                    ? '默认可见范围已包含（会话 + 项目 + global 默认绑定），无需再绑定'
                                    : (bound[item.scope]
                                        ? '已绑定到当前工作区（点一下立即解除绑定）：本工作区新会话的默认可见范围会包含它'
                                        : '绑定到当前工作区（点一下立即保存，不用再点「保存」）：本工作区新会话的默认可见范围会包含它'),
                                onClick: () => { if (!defaultBound[item.scope])
                                    toggleBound(item.scope); },
                            }, '绑定'), h('span', { className: 'mem-scope-sep', 'aria-hidden': 'true' }), h('button', {
                                type: 'button',
                                className: `mem-scope-state read${perms[item.scope]?.read !== false ? ' on' : ''}`,
                                'aria-pressed': perms[item.scope]?.read !== false,
                                disabled: !entries[item.scope],
                                title: entries[item.scope]
                                    ? (perms[item.scope]?.read !== false ? '可读：搜索 / 读取会命中该作用域' : '不可读：搜索 / 读取会跳过该作用域')
                                    : (grant ? '这条勾选来自 AI 授权，权限由审批决定；你自己勾选后可改' : '先勾选该作用域再调整可读 / 可写'),
                                onClick: () => togglePerm(item.scope, 'read'),
                            }, '可读'), h('button', {
                                type: 'button',
                                className: `mem-scope-state write${perms[item.scope]?.write !== false ? ' on' : ''}`,
                                'aria-pressed': perms[item.scope]?.write !== false,
                                disabled: !entries[item.scope],
                                title: entries[item.scope]
                                    ? (perms[item.scope]?.write !== false ? '可写：保存 / 删除会作用到该作用域' : '不可写：保存 / 删除会被拒绝并告知原因')
                                    : (grant ? '这条勾选来自 AI 授权，权限由审批决定；你自己勾选后可改' : '先勾选该作用域再调整可读 / 可写'),
                                onClick: () => togglePerm(item.scope, 'write'),
                            }, '可写'))
                            : null);
                    })), grantError ? h('div', { className: 'mem-scope-err' }, grantError) : null, error ? h('div', { className: 'mem-scope-err' }, error) : null, h('div', { className: 'mem-scope-foot' }, h('button', {
                type: 'button',
                className: 'mem-scope-reset',
                disabled: busy || !data || data.override === null,
                onClick: () => save(null),
            }, '恢复默认'), h('span', { className: 'spacer' }), h('button', {
                type: 'button',
                className: 'mem-scope-save',
                disabled: busy || selectedCount === 0,
                onClick: saveDraft,
            }, busy ? '保存中…' : '保存'))) : null;
            return h('span', { className: 'mem-scope-wrap', ref: wrapRef }, h('button', {
                type: 'button',
                className: `mem-scope-btn is-${buttonLevel}`,
                title: `${sourceText}记忆权限：${scopeCountText} · ${buttonLevelLabel}`,
                'aria-label': `${sourceText}记忆权限，${scopeCountText}，${buttonLevelLabel}`,
                'aria-expanded': open,
                onMouseDown: (event) => { try {
                    event.preventDefault();
                }
                catch (error) { noteClientError('client', error); } },
                onClick: toggle,
            }, h(NavLineIcon, { size: 14 }), data === null ? null : h('span', null, String(accessibleCount))), popover === null
                ? null
                : (createPortal !== null && portalTarget !== null ? createPortal(popover, portalTarget) : popover));
        }
        const APPROVAL_PRESENCE_POLL_MS = 1500;
        let approvalPresenceSync = null;
        function installApprovalPresence(ctx) {
            if (ctx === null || typeof ctx !== 'object' || typeof ctx.inject !== 'function')
                return;
            try {
                ctx.inject(['uiSession'], (scope) => {
                    const uiSession = scope.uiSession;
                    if (uiSession === null || typeof uiSession !== 'object'
                        || typeof uiSession.registerPendingInteraction !== 'function')
                        return;
                    const publish = uiSession.registerPendingInteraction(() => 0);
                    if (typeof publish !== 'function')
                        return;
                    const live = new Map();
                    let active = true;
                    const sync = async () => {
                        let value;
                        try {
                            value = await api('approvals?summary=1');
                        }
                        catch {
                            return;
                        }
                        if (!active)
                            return;
                        const list = value && Array.isArray(value.approvals) ? value.approvals : [];
                        const seen = new Set();
                        for (const item of list) {
                            if (item === null || typeof item !== 'object')
                                continue;
                            const id = typeof item.id === 'string' ? item.id : '';
                            const sessionId = typeof item.sessionId === 'string' ? item.sessionId : '';
                            if (id === '' || sessionId === '' || seen.has(id))
                                continue;
                            seen.add(id);
                            if (live.has(id))
                                continue;
                            try {
                                const remove = publish({
                                    sessionId,
                                    kind: 'approval',
                                    key: `memory-approval:${id}`,
                                    toolName: typeof item.tool === 'string' && item.tool !== '' ? item.tool : 'memory',
                                }, () => { });
                                if (typeof remove === 'function')
                                    live.set(id, remove);
                            }
                            catch (error) { noteClientError('client', error); }
                        }
                        for (const [id, remove] of [...live]) {
                            if (seen.has(id))
                                continue;
                            live.delete(id);
                            try {
                                remove();
                            }
                            catch (error) { noteClientError('client', error); }
                        }
                    };
                    approvalPresenceSync = () => { void sync(); };
                    void sync();
                    let timer;
                    if (typeof setInterval === 'function') {
                        timer = setInterval(() => {
                            if (typeof document !== 'undefined' && document.hidden)
                                return;
                            void sync();
                        }, APPROVAL_PRESENCE_POLL_MS);
                        if (timer && typeof timer.unref === 'function')
                            timer.unref();
                    }
                    const stop = () => {
                        if (!active)
                            return;
                        active = false;
                        if (timer !== undefined)
                            clearInterval(timer);
                        timer = undefined;
                        approvalPresenceSync = null;
                        for (const remove of live.values()) {
                            try {
                                remove();
                            }
                            catch (error) { noteClientError('client', error); }
                        }
                        live.clear();
                    };
                    try {
                        scope.effect(() => stop, 'dsh-memory: approval presence');
                    }
                    catch (error) { noteClientError('client', error); }
                });
            }
            catch (error) { noteClientError('client', error); }
        }
        function MemoryApprovalDock({ sessionId } = {}) {
            const [approvals, setApprovals] = React.useState([]);
            const [busy, setBusy] = React.useState('');
            const [error, setError] = React.useState('');
            const [picked, setPicked] = React.useState({});
            const [collapsed, setCollapsed] = React.useState({});
            const activeRef = React.useRef(true);
            const sessionRef = React.useRef(sessionId);
            sessionRef.current = sessionId;
            React.useEffect(() => {
                activeRef.current = true;
                return () => { activeRef.current = false; };
            }, []);
            const refresh = () => {
                const session = sessionRef.current;
                if (typeof session !== 'string' || session === '')
                    return;
                api(`approvals?session=${encodeURIComponent(session)}`)
                    .then((value) => {
                    if (!activeRef.current)
                        return;
                    const list = Array.isArray(value.approvals) ? value.approvals : [];
                    setApprovals(list.filter((item) => item && (item.sessionId === undefined || item.sessionId === '' || item.sessionId === session)));
                })
                    .catch(() => { });
            };
            React.useEffect(() => {
                setApprovals([]);
                setPicked({});
                setCollapsed({});
                setError('');
                setBusy('');
                if (typeof sessionId !== 'string' || sessionId === '')
                    return undefined;
                refresh();
                if (typeof setInterval !== 'function')
                    return undefined;
                const timer = setInterval(() => {
                    if (typeof document !== 'undefined' && document.hidden)
                        return;
                    refresh();
                }, 1500);
                return () => clearInterval(timer);
            }, [sessionId]);
            const pending = approvals.length > 0 ? approvals[0] : null;
            if (pending === null)
                return null;
            const action = pending.action === 'write' || pending.action === 'delete' ? pending.action : 'read';
            const grantMode = pending.mode === 'grant';
            const blockMode = pending.mode === 'block';
            const hookMode = pending.mode === 'hook';
            const actionLabel = hookMode ? '运行代码' : blockMode ? '屏蔽' : grantMode ? '访问' : action === 'write' ? '写入' : action === 'delete' ? '删除' : '读取';
            const actionHint = hookMode
                ? 'Agent 提交了一段脚本，批准后它会在 DSH 进程里运行（在沙箱内，无网络 / 文件访问）。请先逐行看清下面的代码和运行时机，再决定是否允许。代码改动后会再次征求你的同意。'
                : blockMode
                    ? 'Agent 想把下列记忆从检索、注入与作用域目录里藏起来（不删除、可随时解除）。按作用域屏蔽、工作区级屏蔽，或目标是硬性规则时都需要你确认。'
                    : grantMode
                        ? 'Agent 申请访问可见域外的作用域。勾选要授予的权限（默认只读）；授权仅在本会话有效，子 Agent 会继承。'
                        : action === 'write'
                            ? 'Agent 想把一条记忆写入可见域外的作用域。允许只对本次调用生效；拒绝则不写入。'
                            : action === 'delete'
                                ? 'Agent 想删除可见域外的记忆。允许只对本次调用生效；拒绝则不删除。'
                                : '以下记忆不在本会话的可见域内。勾选要允许的条目（默认全选）；允许只对本次调用生效，其余条目不会返回。';
            const items = Array.isArray(pending.items) ? pending.items : [];
            const description = typeof pending.description === 'string' ? pending.description.trim() : '';
            const allIds = items.map((item) => item.id);
            const defaultIds = grantMode
                ? items.filter((item) => item.grantPermission !== 'write').map((item) => item.id)
                : allIds;
            const selectable = grantMode ? allIds.length > 0 : blockMode ? allIds.length > 1 : action === 'read' && allIds.length > 1;
            const stored = Array.isArray(picked[pending.id]) ? picked[pending.id].filter((id) => allIds.includes(id)) : null;
            const selectedIds = stored === null ? defaultIds : stored;
            const selectedSet = new Set(selectedIds);
            const selectedCount = selectedIds.length;
            const toggle = (itemId) => {
                setPicked((prev) => {
                    const current = Array.isArray(prev[pending.id]) ? prev[pending.id].filter((id) => allIds.includes(id)) : [...defaultIds];
                    const next = current.includes(itemId) ? current.filter((id) => id !== itemId) : [...current, itemId];
                    return { ...prev, [pending.id]: next };
                });
            };
            const isCollapsed = collapsed[pending.id] === true;
            const toggleCollapse = () => setCollapsed((prev) => ({ ...prev, [pending.id]: !prev[pending.id] }));
            const selectAll = () => setPicked((prev) => ({ ...prev, [pending.id]: [...allIds] }));
            const clearAll = () => setPicked((prev) => ({ ...prev, [pending.id]: [] }));
            const answer = (outcome, ids) => {
                if (busy === pending.id)
                    return;
                setBusy(pending.id);
                setError('');
                const body = { id: pending.id, outcome };
                if (outcome === 'allowed-once' && selectable && Array.isArray(ids) && ids.length > 0 && ids.length < allIds.length) {
                    body.allowedIds = ids;
                }
                api('approvals', body)
                    .then(() => {
                    setApprovals((prev) => prev.filter((item) => item.id !== pending.id));
                    setPicked((prev) => {
                        const next = { ...prev };
                        delete next[pending.id];
                        return next;
                    });
                    if (approvalPresenceSync !== null)
                        approvalPresenceSync();
                })
                    .catch((e) => setError(String((e && e.message) || e)))
                    .finally(() => setBusy(''));
            };
            const allow = () => {
                if (selectable && selectedCount === 0)
                    return;
                answer('allowed-once', selectable ? allIds.filter((id) => selectedSet.has(id)) : undefined);
            };
            const keydown = (event) => {
                if (event.defaultPrevented || busy === pending.id)
                    return;
                const target = event.target;
                if (target && typeof target.closest === 'function') {
                    if (target.closest('input, textarea, select, [contenteditable="true"], [contenteditable=""]') !== null)
                        return;
                    if (event.key === 'Enter' && target.closest('button, a[href], [role="button"]') !== null)
                        return;
                }
                if (event.key !== 'Enter' && event.key !== 'Escape')
                    return;
                if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)
                    return;
                event.preventDefault();
                event.stopPropagation();
                if (event.key === 'Escape') {
                    answer('rejected');
                    return;
                }
                allow();
            };
            const allowLabel = busy === pending.id
                ? '处理中…'
                : hookMode
                    ? '批准这段代码'
                    : blockMode
                        ? selectable && selectedCount !== allIds.length
                            ? `屏蔽选中的 ${selectedCount} 项`
                            : '确认屏蔽'
                        : grantMode && selectable && selectedCount !== allIds.length
                            ? `允许选中的 ${selectedCount} 项（本会话）`
                            : grantMode
                                ? '允许授权（本会话）'
                                : selectable && selectedCount !== allIds.length
                                    ? `允许选中的 ${selectedCount} 条`
                                    : '允许一次';
            return h('div', {
                className: 'mem-approval',
                'data-approval-id': pending.id,
                onKeyDown: keydown,
            }, h('div', { className: 'mem-approval-card', role: 'dialog', 'aria-label': hookMode ? '规则代码运行审批' : blockMode ? '记忆屏蔽审批' : grantMode ? '记忆访问授权审批' : `记忆${actionLabel}审批`, 'aria-busy': busy === pending.id }, h('div', { className: 'mem-approval-strip' }, h('span', { className: 'mem-approval-dot' }), h('span', null, busy === pending.id ? '处理中…' : '等待审批'), h('span', { className: 'mem-approval-tool' }, pending.tool || 'memory'), h('span', { className: 'spacer' }), selectable && isCollapsed ? h('span', { className: 'muted' }, `已选 ${selectedCount}/${allIds.length}`) : null, approvals.length > 1 ? h('span', { className: 'muted' }, `还有 ${approvals.length - 1} 个待审批`) : null, h('button', {
                type: 'button',
                className: 'mem-approval-toggle',
                'aria-expanded': !isCollapsed,
                'aria-label': isCollapsed ? '展开审批详情' : '折叠审批详情',
                title: isCollapsed ? '展开审批详情' : '折叠审批详情（折叠后仍可直接允许 / 拒绝）',
                onClick: toggleCollapse,
            }, isCollapsed ? '展开' : '折叠')), isCollapsed
                ? null
                : h('div', { className: 'mem-approval-body' }, h('div', { className: 'mem-approval-headline' }, hookMode
                    ? `工具 ${pending.tool || 'memory'} 提交了一段规则代码，需要你批准后才能运行`
                    : blockMode
                        ? `工具 ${pending.tool || 'memory'} 请求屏蔽这些记忆 / 作用域`
                        : grantMode
                            ? `工具 ${pending.tool || 'memory'} 申请访问可见域外的作用域`
                            : `工具 ${pending.tool || 'memory'} 请求${actionLabel}可见域外的记忆`), h('div', { className: 'mem-approval-hint' }, actionHint), h('div', { className: 'mem-approval-command' }, blockMode
                    ? `屏蔽目标：${pending.query || '（未提供）'}`
                    : grantMode
                        ? `申请理由：${pending.query || '（未提供）'}`
                        : `Agent 查询：${pending.query || '（未提供）'}`), description !== ''
                    ? h('div', { className: 'mem-approval-desc', title: description }, `Agent 说明：${description}`)
                    : null, selectable
                    ? h('div', { className: 'mem-approval-bulk' }, h('span', null, `已选 ${selectedCount} / ${allIds.length}`), h('span', { className: 'spacer' }), h('button', {
                        type: 'button',
                        disabled: busy === pending.id || selectedCount === allIds.length,
                        onClick: selectAll,
                    }, '全选'), h('button', {
                        type: 'button',
                        disabled: busy === pending.id || selectedCount === 0,
                        onClick: clearAll,
                    }, '取消全选'))
                    : null, h('div', { className: 'mem-approval-list' }, items.map((item) => {
                    const checked = !selectable || selectedSet.has(item.id);
                    return h('div', {
                        className: 'mem-approval-item'
                            + (selectable && !checked ? ' is-off' : '')
                            + (selectable ? ' is-clickable' : ''),
                        key: item.id,
                        ...(selectable
                            ? {
                                onClick: () => toggle(item.id),
                                title: checked ? '点击取消选择这条记忆' : '点击选择这条记忆',
                            }
                            : {}),
                    }, selectable
                        ? h('button', {
                            type: 'button',
                            className: 'mem-approval-check' + (checked ? ' on' : ''),
                            role: 'checkbox',
                            'aria-checked': checked,
                            'aria-label': blockMode ? `屏蔽这项 ${item.id}` : grantMode ? `允许这项权限 ${item.id}` : `允许这条记忆 ${item.id}`,
                            onClick: (event) => {
                                if (event && typeof event.stopPropagation === 'function')
                                    event.stopPropagation();
                                toggle(item.id);
                            },
                        }, h('span', { className: 'box' }, checked ? h('span', { className: 'tick' }, '✓') : null))
                        : null, h('div', { className: 'mem-approval-item-body' }, h('div', { className: 'mem-approval-row' }, !grantMode && action === 'read'
                        ? h('button', {
                            type: 'button',
                            className: 'mem-approval-id',
                            title: '在记忆面板中查看并展开这条记忆',
                            'aria-label': `在记忆面板中查看记忆 ${item.id}`,
                            onClick: (event) => {
                                if (event && typeof event.stopPropagation === 'function')
                                    event.stopPropagation();
                                openMemoryRecordPanel(item.id, item.scope, item);
                            },
                        }, String(item.id).length > 12 ? `${item.id.slice(0, 8)}…${item.id.slice(-4)}` : String(item.id))
                        : h('span', { className: 'mem-approval-id', title: item.id }, blockMode && item.kind === 'scope'
                            ? '整个作用域'
                            : grantMode
                                ? (item.grantPermission === 'write' ? '可写' : '只读')
                                : (String(item.id).length > 12 ? `${item.id.slice(0, 8)}…${item.id.slice(-4)}` : String(item.id))), hookMode
                        ? null
                        : h('span', { className: 'audit-pill mute', title: scopeTitle(item.scope, scopeLabel(item.scope)) }, scopeLabel(item.scope)), hookMode
                        ? h('span', { className: 'audit-pill mute' }, '规则代码')
                        : grantMode
                            ? h('span', { className: 'audit-pill mute' }, item.grantPermission === 'write' ? '写入 / 删除' : '只读访问')
                            : h('span', { className: 'audit-pill mute' }, item.kind ? kindMeta(item.kind).label : '未知'), blockMode
                        ? h('span', { className: 'audit-pill warn' }, '屏蔽')
                        : grantMode
                            ? h('span', { className: 'audit-pill warn' }, '本会话授权')
                            : hookMode
                                ? h('span', { className: 'audit-pill warn' }, '待批准 · 批准后运行')
                                : item.reason === 'kind'
                                    ? h('span', { className: 'audit-pill warn' }, '类型受限')
                                    : h('span', { className: 'audit-pill warn' }, '范围外')), hookMode
                        ? h('pre', { className: 'mem-approval-code' }, String(item.content || ''))
                        : h('div', { className: 'mem-approval-summary' }, blockMode
                            ? '确认后它将不再出现在检索、注入与作用域目录里；数据不删除，随时可以解除。'
                            : grantMode
                                ? (item.grantPermission === 'write' ? '允许新增、修改与删除该作用域的记录' : '允许查询与读取该作用域的正文')
                                : String(item.content || '').replace(/\s+/g, ' ').slice(0, 180))));
                }))), error ? h('div', { className: 'mem-approval-err' }, error) : null, h('div', { className: 'mem-approval-actionrow' }, h('button', {
                type: 'button',
                className: 'mem-approval-reject',
                disabled: busy === pending.id,
                onClick: () => answer('rejected'),
            }, '拒绝'), h('button', {
                type: 'button',
                className: 'mem-approval-allow',
                disabled: busy === pending.id || (selectable && selectedCount === 0),
                onClick: allow,
            }, allowLabel))));
        }
        function apply(ctx) {
            try {
                const styleEl = document.createElement('style');
                styleEl.textContent = CSS;
                document.head.appendChild(styleEl);
                const stopNavWatch = wrapSettingsNav();
                ctx.effect(() => () => { styleEl.remove(); stopNavWatch(); }, 'dsh-memory: styles + nav icon');
                installApprovalPresence(ctx);
                const slots = ctx.get('slots');
                if (slots === undefined)
                    return;
                clientCtx = ctx;
                const workspaceService = () => {
                    try {
                        return ctx.get('uiWorkspace');
                    }
                    catch {
                        return undefined;
                    }
                };
                const openSession = (id) => {
                    try {
                        const workspace = workspaceService();
                        if (workspace && typeof workspace.openSession === 'function') {
                            workspace.openSession(id);
                            return;
                        }
                        if (typeof window !== 'undefined')
                            window.location.hash = `#/s/${encodeURIComponent(id)}`;
                    }
                    catch (error) {
                        console.warn('[dsh-memory] 打开会话失败:', error?.message);
                    }
                };
                const sessionInfo = (id) => {
                    try {
                        const workspace = workspaceService();
                        const summary = workspace?.sessions?.list?.getSnapshot?.()?.byId?.[id];
                        if (summary !== undefined)
                            return summary;
                        const session = ctx.get('sessions')?.get?.(id);
                        if (session === undefined)
                            return undefined;
                        return session.summary ?? session;
                    }
                    catch {
                        return undefined;
                    }
                };
                slots.inject('settings.section', () => slots.register({ name: 'settings.section', id: 'memory', order: 24, label: NAV_LABEL }, () => React.createElement(MemoryPanel, {
                    openSession,
                    sessionInfo,
                    audience: 'panel',
                })));
                let sidebarDisposers = null;
                const syncSidebar = () => {
                    api('settings').then((settings) => {
                        const want = Boolean(settings && settings.sidebar && settings.sidebar.enabled);
                        if (want === (sidebarDisposers !== null))
                            return;
                        if (!want) {
                            for (const dispose of sidebarDisposers ?? []) {
                                try {
                                    if (typeof dispose === 'function')
                                        dispose();
                                }
                                catch (error) { noteClientError('client', error); }
                            }
                            sidebarDisposers = null;
                            return;
                        }
                        try {
                            sidebarDisposers = [
                                slots.inject('main', () => slots.register({ name: 'main', key: 'memory' }, () => React.createElement(MemoryPage, {
                                    openSession,
                                    sessionInfo,
                                }))),
                                slots.inject('sidebar.panellist', () => slots.register({ name: 'sidebar.panellist', id: 'memory', order: 20, label: () => NAV_LABEL }, () => React.createElement(NavLineIcon))),
                            ];
                        }
                        catch (error) {
                            sidebarDisposers = null;
                            console.warn('[dsh-memory] 侧栏入口注册失败:', error?.message);
                        }
                    }).catch(() => { });
                };
                syncSidebar();
                if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
                    window.addEventListener('dsh-memory:settings', syncSidebar);
                    ctx.effect(() => () => window.removeEventListener('dsh-memory:settings', syncSidebar), 'dsh-memory: sidebar entry');
                }
                try {
                    slots.inject('conversation.view', () => slots.register({
                        name: 'conversation.view',
                        id: 'memory',
                        order: 20,
                        label: () => '记忆',
                        inject: (sessionId) => ({ sessionId, sessionInfo }),
                    }, MemoryAuditView));
                }
                catch (error) {
                    console.warn('[dsh-memory] 记忆审计视图注册失败:', error?.message);
                }
                try {
                    slots.inject('conversation.input.right', () => slots.register({
                        name: 'conversation.input.right',
                        id: 'memory-visibility',
                        order: 30,
                        label: () => '记忆权限',
                    }, MemoryVisibilityButton));
                }
                catch (error) {
                    console.warn('[dsh-memory] 记忆可见范围按钮注册失败:', error?.message);
                }
                try {
                    slots.inject('shell.overlay', () => slots.register({
                        name: 'shell.overlay',
                        id: 'memory-audit-marks',
                        order: 59,
                    }, () => React.createElement(TrajectoryMemoryMarks)));
                }
                catch (error) {
                    console.warn('[dsh-memory] 轨迹行记忆标记注册失败:', error?.message);
                }
                try {
                    slots.inject('shell.overlay', () => slots.register({
                        name: 'shell.overlay',
                        id: 'memory-audit-badge',
                        order: 60,
                    }, () => React.createElement(TrajectoryMemoryBadge)));
                }
                catch (error) {
                    console.warn('[dsh-memory] 轨迹记忆徽标注册失败:', error?.message);
                }
                try {
                    slots.inject('shell.overlay', () => slots.register({
                        name: 'shell.overlay',
                        id: 'memory-audit-detail',
                        order: 61,
                    }, () => React.createElement(TrajectoryDetailAudit)));
                }
                catch (error) {
                    console.warn('[dsh-memory] 轨迹详情记忆页签注册失败:', error?.message);
                }
                try {
                    slots.inject('conversation.input.dock', () => slots.register({
                        name: 'conversation.input.dock',
                        id: 'memory-access-approval',
                        order: 40,
                    }, MemoryApprovalDock));
                }
                catch (error) {
                    console.warn('[dsh-memory] 记忆访问审批卡注册失败:', error?.message);
                }
            }
            catch (error) {
                console.error('[dsh-memory] client apply 失败(已吞掉):', error?.message);
            }
        }
        const NAV_LABEL = '记忆系统';
        const NAV_DOM = [
            { tag: 'rect', attrs: { ...NAV_FRAME, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.3' } },
            { tag: 'path', attrs: { d: NAV_RING, fill: 'none', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'data-dsh-memory-logo': '1' } },
        ];
        function svgNode({ tag, attrs, children }) {
            const node = document.createElementNS(NAV_ICON_NS, tag);
            for (const [name, value] of Object.entries(attrs ?? {}))
                node.setAttribute(name, String(value));
            for (const child of children ?? [])
                node.appendChild(svgNode(child));
            return node;
        }
        function paintNavIcon(svg) {
            if (svg.querySelector('[data-dsh-memory-logo]') !== null)
                return;
            svg.setAttribute('viewBox', NAV_VIEW_BOX);
            svg.replaceChildren(...NAV_DOM.map(svgNode));
        }
        function wrapSettingsNav() {
            const mark = () => {
                try {
                    for (const cell of document.querySelectorAll('[class*="_navCell"]')) {
                        const label = (cell.textContent ?? '').trim();
                        if (label !== NAV_LABEL)
                            continue;
                        cell.classList?.add('dsh-memory-nav');
                        const icon = cell.querySelector('[class*="_navIcon"]');
                        if (icon)
                            paintNavIcon(icon);
                    }
                }
                catch (error) { noteClientError('client', error); }
            };
            mark();
            const observer = new MutationObserver(mark);
            observer.observe(document.body, { childList: true, subtree: true });
            return () => observer.disconnect();
        }
        exports.apply = apply;
        exports.inject = inject;
        function shouldPollInstall(phase, requested) {
            const running = phase !== 'idle' && phase !== 'done' && phase !== 'error';
            return running || (requested === true && phase === 'idle');
        }
        exports.__test = {
            RecordCard: RecordCard,
            MemoryPanel: MemoryPanel,
            MemoryTreeTab: MemoryTreeTab,
            AnalysisTab: AnalysisTab,
            NetworkGraph: NetworkGraph,
            SettingsTab: SettingsTab,
            AuditTab: AuditTab,
            MemoryVisibilityButton: MemoryVisibilityButton,
            MemoryApprovalDock: MemoryApprovalDock,
            installApprovalPresence: installApprovalPresence,
            approvalPresenceSync: () => approvalPresenceSync,
            openMemoryRecordPanel: openMemoryRecordPanel,
            requestRecordFocus: requestRecordFocus,
            takeRecordFocus: takeRecordFocus,
            buildMemoryTree: buildMemoryTree,
            kgStructuredLayout: kgStructuredLayout,
            clampTreeZoom: clampTreeZoom,
            TREE_ZOOM_MIN: TREE_ZOOM_MIN,
            TREE_ZOOM_MAX: TREE_ZOOM_MAX,
            sessionShortId: sessionShortId,
            scopeDisplayName: scopeDisplayName,
            scopeTypePrefix: scopeTypePrefix,
            scopeTitle: scopeTitle,
            scopeLabel: scopeLabel,
            KIND_META: KIND_META,
            CSS: CSS,
            shouldPollInstall: shouldPollInstall,
            NavLineIcon: NavLineIcon,
            NAV_DOM: NAV_DOM,
            paintNavIcon: paintNavIcon,
            MemoryAuditView: MemoryAuditView,
            SessionRecordsTab: SessionRecordsTab,
            TrajectoryMemoryBadge: TrajectoryMemoryBadge,
            TrajectoryMemoryMarks: TrajectoryMemoryMarks,
            TrajectoryDetailAudit: TrajectoryDetailAudit,
            auditEntryCallId: auditEntryCallId,
            trajectoryRowCallId: trajectoryRowCallId,
            requestAuditFocus: requestAuditFocus,
            takeAuditFocus: takeAuditFocus,
            conversationStoreFor: conversationStoreFor,
            setConversationView: setConversationView,
            setClientCtx: (value) => { clientCtx = value; },
        };
        return module.exports;
    },
});
