#!/usr/bin/env python3
"""Rebuild the shared KOURA footer on every page + wrap mailto links in email_off."""
import re, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parent

SOCIAL = {
    "facebook": '<a class="foot-ico" href="https://www.facebook.com/share/1Dnbn1jvce/" target="_blank" rel="noopener" aria-label="{fb}" title="{fbt}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.6 21v-7.1h2.4l.4-2.9h-2.8V9.2c0-.8.2-1.4 1.5-1.4h1.4V5.2c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8.1v2.9h2.5V21h3z"/></svg></a>',
    "linkedin": '<a class="foot-ico" href="https://www.linkedin.com/in/mohmed-koura-56662b423" target="_blank" rel="noopener" aria-label="{li}" title="{lit}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.9 8.7H4.2V19h2.7V8.7zM5.5 4.4a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.2zM19.8 13.5c0-2.6-1.4-3.9-3.3-3.9-1.5 0-2.2.8-2.6 1.4V8.7H11V19h2.7v-5.6c0-1.2.5-1.9 1.5-1.9s1.4.7 1.4 1.9V19h2.7v-5.5z"/></svg></a>',
    "instagram": '<a class="foot-ico" href="https://www.instagram.com/kourasoftware" target="_blank" rel="noopener" aria-label="{ig}" title="{igt}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.2" y="4.2" width="15.6" height="15.6" rx="4.6" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16.7" cy="7.3" r="1.1" fill="currentColor"/></svg></a>',
    "x": '<a class="foot-ico" href="https://x.com/kourasoftware" target="_blank" rel="noopener" aria-label="{x}" title="{xt}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.6 4.5h4.2l3.6 4.8 4.1-4.8h2.6l-5.4 6.3 5.9 7.9h-4.2l-3.9-5.2-4.4 5.2H4.4l5.8-6.8L4.6 4.5z"/></svg></a>',
}

def social(lang):
    if lang == "ar":
        return "\n        ".join([
            SOCIAL["facebook"].format(fb="KOURA على فيسبوك", fbt="فيسبوك"),
            SOCIAL["linkedin"].format(li="KOURA على لينكدإن", lit="لينكدإن"),
            SOCIAL["instagram"].format(ig="KOURA على إنستجرام", igt="إنستجرام"),
            SOCIAL["x"].format(x="KOURA على إكس", xt="إكس"),
        ])
    return "\n        ".join([
        SOCIAL["facebook"].format(fb="KOURA on Facebook", fbt="Facebook"),
        SOCIAL["linkedin"].format(li="KOURA on LinkedIn", lit="LinkedIn"),
        SOCIAL["instagram"].format(ig="KOURA on Instagram", igt="Instagram"),
        SOCIAL["x"].format(x="KOURA on X", xt="X"),
    ])

def footer(lang, lang_href, lang_label, lang_hreflang, on_founder=False):
    if lang == "ar":
        cols = f"""    <nav class="foot-col" aria-label="الموقع">
      <h4>الموقع</h4>
      <ul>
        <li><a href="/ar/#about">من نحن</a></li>
        <li><a href="/ar/#services">الخدمات</a></li>
        <li><a href="/ar/#work">أعمالنا</a></li>
        <li><a href="/ar/#contact">تواصل</a></li>
      </ul>
    </nav>
    <nav class="foot-col" aria-label="الخدمات">
      <h4>الخدمات</h4>
      <ul>
        <li><a href="/ar/web-development/">تطوير المواقع</a></li>
        <li><a href="/ar/mobile-apps/">تطبيقات الموبايل</a></li>
        <li><a href="/ar/custom-software/">أنظمة مخصصة</a></li>
        <li><a href="/ar/ui-ux-design/">تصميم الواجهات</a></li>
        <li><a href="/ar/maintenance-support/">الصيانة والدعم</a></li>
      </ul>
    </nav>
    <nav class="foot-col" aria-label="الشركة">
      <h4>الشركة</h4>
      <ul>
        <li><a href="/ar/qoura/">Qoura</a></li>
        <li><a href="/ar/blog/">المدونة</a></li>
{"        " if on_founder else "        "}<li><a href="/ar/founder/">المدير التنفيذي</a></li>
      </ul>
    </nav>
    <nav class="foot-col" aria-label="روابط قانونية">
      <h4>قانوني</h4>
      <ul>
        <li><a href="/ar/privacy/">سياسة الخصوصية</a></li>
        <li><a href="/ar/terms/">شروط التعاقد</a></li>
      </ul>
    </nav>"""
        brand_name = "قوره للبرمجيات"
        tagline = "نحوّل الأفكار إلى حلول رقمية."
        aria_home = "KOURA — الصفحة الرئيسية"
        bottom_1 = "© 2026 KOURA (قوره للبرمجيات) — koura.top"
        bottom_2 = "Custom Software &amp; Apps in Egypt"
    else:
        cols = f"""    <nav class="foot-col" aria-label="Site">
      <h4>Site</h4>
      <ul>
        <li><a href="/en/#about">About</a></li>
        <li><a href="/en/#services">Services</a></li>
        <li><a href="/en/#work">Work</a></li>
        <li><a href="/en/#contact">Contact</a></li>
      </ul>
    </nav>
    <nav class="foot-col" aria-label="Services">
      <h4>Services</h4>
      <ul>
        <li><a href="/en/web-development/">Web Development</a></li>
        <li><a href="/en/mobile-apps/">Mobile Apps</a></li>
        <li><a href="/en/custom-software/">Custom Software</a></li>
        <li><a href="/en/ui-ux-design/">UI/UX Design</a></li>
        <li><a href="/en/maintenance-support/">Maintenance &amp; Support</a></li>
      </ul>
    </nav>
    <nav class="foot-col" aria-label="Company">
      <h4>Company</h4>
      <ul>
        <li><a href="/en/qoura/">Qoura</a></li>
        <li><a href="/en/blog/">Blog</a></li>
        <li><a href="/en/founder/">CEO</a></li>
      </ul>
    </nav>
    <nav class="foot-col" aria-label="Legal">
      <h4>Legal</h4>
      <ul>
        <li><a href="/en/privacy/">Privacy Policy</a></li>
        <li><a href="/en/terms/">Terms of Service</a></li>
      </ul>
    </nav>"""
        brand_name = "Software Solutions"
        tagline = "Turning Ideas Into Digital Solutions."
        aria_home = "KOURA — home"
        bottom_1 = "© 2026 KOURA (قوره للبرمجيات) — koura.top"
        bottom_2 = "Custom Software &amp; Apps in Egypt"

    if on_founder:
        # the page you are on is not linked from the footer
        cols = cols.replace('<li><a href="/ar/founder/">المدير التنفيذي</a></li>\n', "")
        cols = cols.replace('<li><a href="/en/founder/">CEO</a></li>\n', "")

    return f"""<footer class="site-foot">
  <div class="wrap site-foot__in">
    <div class="foot-brand">
      <a class="foot-brand__link" href="/{lang}/" aria-label="{aria_home}">
        <img src="/assets/img/badge-64.png" alt="" width="44" height="44" loading="lazy" decoding="async">
        <span class="foot-brand__txt"><b>KOURA</b><span class="sep" aria-hidden="true"></span><small>{brand_name}</small></span>
      </a>
      <p class="foot-brand__tag">{tagline}</p>
      <div class="foot-social">
        {social(lang)}
      </div>
    </div>
{cols}
  </div>
  <div class="wrap foot-bottom">
    <span>{bottom_1}</span>
    <span class="foot-bottom__tag">{bottom_2}</span>
    <a class="foot-lang" href="{lang_href}" hreflang="{lang_hreflang}" lang="{lang_hreflang}">{lang_label}</a>
  </div>
</footer>"""

FOOTER_RE = re.compile(r'<footer class="site-foot">.*?</footer>', re.S)
MAILTO_RE = re.compile(r'<a\b[^>]*href="mailto:koura\.software@gmail\.com"[^>]*>.*?</a>', re.S)

def web_path(f):
    rel = f.relative_to(ROOT).as_posix()
    if rel.endswith("index.html"):
        rel = rel[: -len("index.html")]
    return "/" + rel

def counterpart(f):
    wp = web_path(f)          # e.g. /ar/blog/
    if wp.startswith("/ar/"):
        other = "/en/" + wp[4:]
    elif wp.startswith("/en/"):
        other = "/ar/" + wp[4:]
    else:
        return None
    if (ROOT / other.strip("/") / "index.html").exists():
        return other
    return None

changed = []
for f in sorted(ROOT.rglob("*.html")):
    if ".git" in f.parts:
        continue
    txt = f.read_text(encoding="utf-8")
    if 'class="site-foot"' not in txt:
        continue
    lang = "ar" if f.relative_to(ROOT).as_posix().startswith("ar/") else "en"
    on_founder = "/founder/" in web_path(f)
    cp = counterpart(f) or ("/en/" if lang == "ar" else "/ar/")
    if lang == "ar":
        lang_href, lang_label, lang_hreflang = cp, "English", "en"
    else:
        lang_href, lang_label, lang_hreflang = cp, "العربية", "ar"

    new = FOOTER_RE.sub(lambda m: footer(lang, lang_href, lang_label, lang_hreflang, on_founder), txt, count=1)
    # wrap every mailto anchor so Cloudflare does not obfuscate it
    new = MAILTO_RE.sub(lambda m: "<!--email_off-->" + m.group(0) + "<!--/email_off-->", new)
    # cache-bust the stylesheet
    new = new.replace("style.css?v=29", "style.css?v=30")
    if new != txt:
        f.write_text(new, encoding="utf-8")
        changed.append(f.relative_to(ROOT).as_posix())

print("updated", len(changed), "files")
for c in changed:
    print(" ", c)
