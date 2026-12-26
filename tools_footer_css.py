#!/usr/bin/env python3
"""Replace the footer CSS block with the rebuilt footer styles."""
import re, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
css = (ROOT / "assets/css/style.css").read_text(encoding="utf-8")

NEW_FOOTER = """/* ---------- footer ---------- */
.site-foot{background:var(--ink);color:rgba(255,255,255,.62);border-top:1px solid rgba(255,255,255,.08);padding:clamp(40px,5vw,64px) 0 26px;font-size:14px}
.site-foot__in{display:grid;grid-template-columns:minmax(0,1.6fr) repeat(4,minmax(0,1fr));gap:clamp(26px,3.2vw,50px);align-items:start}
.foot-brand{min-width:0}
.foot-brand__link{display:inline-flex;align-items:center;gap:12px}
.foot-brand img{width:44px;height:44px;flex:none}
.foot-brand__tag{margin:16px 0 0;max-width:32ch;font-size:13.5px;line-height:1.75;color:rgba(255,255,255,.6)}
.foot-social{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
.foot-ico{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:11px;border:1px solid rgba(255,255,255,.12);color:#9AA6B8;transition:color .18s ease,border-color .18s ease,background .18s ease}
.foot-ico svg{width:17px;height:17px;display:block}
.foot-ico:hover{color:var(--orange);border-color:rgba(248,113,21,.45);background:rgba(248,113,21,.08)}
.foot-col h4{margin:0 0 12px;font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--orange)}
html[lang="ar"] .foot-col h4{letter-spacing:0;font-size:13px;font-weight:800}
.foot-col ul{list-style:none;margin:0;padding:0;display:grid;gap:1px}
.foot-col a{display:inline-block;padding:6px 0;color:rgba(255,255,255,.7);transition:color .18s ease}
.foot-col a:hover{color:#fff}
.foot-bottom{margin-top:clamp(30px,3.6vw,46px);padding-top:18px;border-top:1px solid rgba(255,255,255,.1);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 18px;font-size:12.5px;line-height:1.6;color:rgba(255,255,255,.45)}
.foot-bottom__tag{color:rgba(255,255,255,.55)}
.foot-lang{display:inline-flex;align-items:center;gap:7px;padding:6px 13px;border:1px solid rgba(255,255,255,.16);border-radius:999px;color:rgba(255,255,255,.78);font-size:12px;font-weight:600;transition:color .18s ease,border-color .18s ease}
.foot-lang:hover{color:#fff;border-color:rgba(248,113,21,.5)}
@media (max-width:900px){
  .site-foot__in{grid-template-columns:repeat(2,minmax(0,1fr));gap:30px 22px}
  .foot-brand{grid-column:1 / -1}
  .foot-brand__tag{max-width:none}
}
@media (max-width:640px){
  .site-foot{padding:34px 0 22px;font-size:14.5px}
  .site-foot__in{gap:24px 18px}
  .foot-brand img{width:40px;height:40px}
  .foot-brand__tag{margin-top:12px;font-size:13.5px;line-height:1.65}
  .foot-social{margin-top:14px;gap:9px}
  .foot-ico{width:42px;height:42px;border-radius:12px}
  .foot-ico svg{width:18px;height:18px}
  .foot-col h4{margin-bottom:4px}
  .foot-col a{display:block;padding:7px 0;font-size:14.5px;line-height:1.35}
  .foot-bottom{margin-top:24px;padding-top:14px;display:block;font-size:12px}
  .foot-bottom span{display:block}
  .foot-bottom__tag{margin-top:4px;font-size:11.5px}
  .foot-lang{margin-top:14px}
}

/* ---------- reveal ---------- */"""

start = css.index("/* ---------- footer ---------- */")
end = css.index("/* ---------- reveal ---------- */")
css = css[:start] + NEW_FOOTER + css[end + len("/* ---------- reveal ---------- */"):]

# drop the old footer overrides that no longer have markup
dead = [
    "  .site-foot__in{flex-direction:column;align-items:flex-start}\n",
    ".foot-links a{transition:color .18s ease}\n",
    "/* footer social icons */\n",
    ".foot-links a.foot-ico{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;color:#9AA6B8;transition:color .18s ease,background .18s ease}\n",
    ".foot-links a.foot-ico svg{width:18px;height:18px;display:block}\n",
    ".foot-links a.foot-ico:hover{color:#F87115}\n",
    "@media (min-width:601px){.foot-links a.foot-ico{width:32px;height:32px}.foot-links a.foot-ico svg{width:17px;height:17px}}\n",
    ".foot-links .foot-social{display:inline-flex;align-items:center;gap:2px}\n",
]
for d in dead:
    if d not in css:
        print("NOT FOUND (skipped):", d[:60])
    css = css.replace(d, "")

# the footer is taller now; keep the offscreen hint honest
css = css.replace(
    ".site-foot,.contact{content-visibility:auto;contain-intrinsic-size:auto 460px}",
    ".site-foot,.contact{content-visibility:auto;contain-intrinsic-size:auto 460px}\n.site-foot{contain-intrinsic-size:auto 620px}\n@media (max-width:640px){.site-foot{contain-intrinsic-size:auto 760px}}",
)

(ROOT / "assets/css/style.css").write_text(css, encoding="utf-8")
print("css written, bytes:", len(css))
