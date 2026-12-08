# 6回目:本物に近い図(レシート・ラベル)を足す
import pathlib
p = pathlib.Path('src/template.html')
s = p.read_text(encoding='utf-8')
if 'fig.type === "receipt"' not in s:
    a = '    if (fig.type === "sns") {'
    assert s.count(a) == 1
    s = s.replace(a, '''    if (fig.type === "receipt") {
      const yen3 = (n2) => (n2 == null ? "?" : "¥" + Number(n2).toLocaleString("ja-JP"));
      const rows2 = fig.items.map((it) => `<tr><td>${t(it.name, policy)}${it.qty > 1 ? `<div class="rc-sub">${it.qty}${t("{個|こ}", policy)} × ${yen3(it.price)}</div>` : ""}${it.off ? `<div class="rc-sub">${t("{値引|ねび}き", policy)} −${yen3(it.off)}</div>` : ""}</td><td class="rc-r">${yen3(it.price * (it.qty || 1) - (it.off || 0))}</td></tr>`).join("");
      return `<div class="figure"><div class="rcpt"><div class="rc-shop">${t(fig.shop, policy)}</div><div class="rc-date">${t(fig.date, policy)}</div><div class="rc-ttl">${t("{領収書|りょうしゅうしょ}(レシート)", policy)}</div><table>${rows2}</table><div class="rc-sum"><span>${t("{合計|ごうけい}", policy)}</span><span>${fig.hideTotal ? "?" : yen3(fig.total)}</span></div>${fig.paid ? `<div class="rc-pay"><span>${t("お{預|あず}かり", policy)}</span><span>${yen3(fig.paid)}</span></div><div class="rc-pay"><span>${t("おつり", policy)}</span><span>?</span></div>` : ""}${fig.note ? `<div class="rc-note">${t(fig.note, policy)}</div>` : ""}</div></div>`;
    }
    if (fig.type === "labels") return `<div class="figure"><div class="lbls">${fig.items.map((it) => `<div class="lbl"><div class="lbl-no">${esc2(it.no)}</div><table>${it.rows.map(([k2, v2]) => `<tr><th>${t(k2, policy)}</th><td>${t(v2, policy)}</td></tr>`).join("")}</table></div>`).join("")}</div></div>`;
''' + a)
    s = s.replace('</style>', '''.rcpt { width: 78mm; background: #fff; border: 0.3mm solid #999; padding: 4mm 5mm; font-size: 3.8mm; line-height: 1.5; box-shadow: 0.8mm 0.8mm 0 #ddd; }
.rc-shop { text-align: center; font-weight: 700; font-size: 4.8mm; }
.rc-date { text-align: center; color: #555; font-size: 3.3mm; }
.rc-ttl { text-align: center; margin: 1.4mm 0; border-top: 0.3mm dashed #999; border-bottom: 0.3mm dashed #999; padding: 0.6mm 0; font-size: 3.4mm; }
.rcpt table { width: 100%; border-collapse: collapse; }
.rcpt td { padding: 0.5mm 0; vertical-align: top; }
.rc-r { text-align: right; white-space: nowrap; }
.rc-sub { font-size: 3.2mm; color: #555; padding-left: 3mm; }
.rc-sum, .rc-pay { display: flex; justify-content: space-between; }
.rc-sum { border-top: 0.4mm solid #333; margin-top: 1.2mm; padding-top: 1mm; font-weight: 700; font-size: 4.4mm; }
.rc-note { margin-top: 1.2mm; font-size: 3.2mm; color: #555; }
.lbls { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3mm; width: 100%; }
.lbl { border: 0.5mm solid #333; border-radius: 1.6mm; padding: 1.4mm 2mm 1.6mm; background: #fff; }
.lbl-no { font-weight: 700; font-size: 4.4mm; color: #7A4EA8; }
.lbl table { border-collapse: collapse; width: 100%; font-size: 3.6mm; line-height: 1.5; }
.lbl th { text-align: left; font-weight: 400; color: #555; white-space: nowrap; padding-right: 1.6mm; }
.lbl td { font-weight: 700; }
</style>''', 1)
    p.write_text(s, encoding='utf-8')
s = p.read_text(encoding='utf-8')
if '作業の数・計量・照合(袋づめ' not in s:
    s = s.replace('  var CHANGES = [\n', '  var CHANGES = [\n' + '    { d: "26/12/08", t: "本物に近い場面の問題を追加:作業の数・計量・照合(袋づめ・計量記録表・ラベルの照合)、給料のやりくり(やりくり表・レシート・定期券)", g: 26, unit: "s26-10", sub: 2, kind: "figure" },\n', 1)
    p.write_text(s, encoding='utf-8')
print('ok')
