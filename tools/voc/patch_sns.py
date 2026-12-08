# 4回目:SNSの投稿の図(fig.type === "sns")と、理由のリスト(fig.type === "list")を足す
import pathlib
p = pathlib.Path('src/template.html')
s = p.read_text(encoding='utf-8')
if 'fig.type === "sns"' not in s:
    a = '    if (fig.type === "words") return `<div class="figure"><div class="wordbox">'
    assert s.count(a) == 1
    s = s.replace(a, '''    if (fig.type === "sns") {
      const line = (x) => `<li><span class="sns-no">${esc2(x.no)}</span><span class="sns-tx">${t(x.text, policy)}${x.photo ? `<span class="sns-photo">${t("{写真|しゃしん}", policy)}:${t(x.photo, policy)}</span>` : ""}</span></li>`;
      return `<div class="figure"><div class="snspost"><div class="sns-hd"><span class="sns-av">${esc2(fig.user.slice(0, 1))}</span><b>${t(fig.user, policy)}</b><span class="sns-time">${t(fig.time || "", policy)}</span></div><ol class="sns-body">${fig.lines.map(line).join("")}</ol><div class="sns-ft">♡ ${t("いいね", policy)} ${fig.likes || 0}　💬 ${t("コメント", policy)} ${fig.comments || 0}</div></div></div>`;
    }
    if (fig.type === "list") return `<div class="figure"><div class="figlist">${fig.items.map((w2) => `<div>${t(w2, policy)}</div>`).join("")}</div></div>`;
''' + a)
    s = s.replace('</style>', '''.snspost { width: 150mm; max-width: 100%; border: 0.5mm solid #8a9bb3; border-radius: 4mm; background: #fff; padding: 3mm 4mm 2.4mm; box-shadow: 0 0.8mm 0 #d7dde6; }
.sns-hd { display: flex; align-items: center; gap: 2.4mm; font-size: 4mm; border-bottom: 0.3mm solid #dfe4eb; padding-bottom: 2mm; margin-bottom: 1.6mm; }
.sns-av { width: 8mm; height: 8mm; border-radius: 50%; background: #cfe3f7; color: #2a5d8f; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; font-size: 4mm; }
.sns-time { margin-left: auto; color: #667; font-size: 3.4mm; }
.sns-body { list-style: none; margin: 0; padding: 0; }
.sns-body li { display: flex; gap: 2mm; font-size: 4.4mm; line-height: 1.75; padding: 0.6mm 0; }
.sns-no { flex: none; font-weight: 700; color: #2a5d8f; }
.sns-photo { display: block; margin: 1mm 0 0.4mm; padding: 2mm 3mm; border: 0.3mm dashed #8a9bb3; border-radius: 2mm; background: #f2f5f9; font-size: 3.8mm; line-height: 1.5; }
.sns-ft { border-top: 0.3mm solid #dfe4eb; margin-top: 1.4mm; padding-top: 1.4mm; color: #667; font-size: 3.4mm; }
.figlist { border: 0.4mm solid var(--ink); border-radius: 2mm; padding: 2mm 4mm; font-size: 4mm; line-height: 1.7; }
</style>''', 1)
    p.write_text(s, encoding='utf-8')
    s = p.read_text(encoding='utf-8')
    s = s.replace('  var CHANGES = [\n', '  var CHANGES = [\n' + '    { d: "26/12/08", t: "情報機器と情報モラルに「SNSの投稿を見直す」(まちがった投稿の下書きから、のせてはいけない文と理由を見つける)と「SNSにのせてよいかチェック」を追加", g: 26, unit: "s26-13", sub: 3, kind: "figure" },\n', 1)
    p.write_text(s, encoding='utf-8')
print('ok')

# ===== 5回目:内容べつのアイコン(職業のキャラクター・アイコンは assets/chara・assets/ui に入れた) =====
s = p.read_text(encoding='utf-8')
if '"{{UI:dm_kinro}}"' not in s:
    s = s.replace('  var DOMAIN_ICON = {};', '  var DOMAIN_ICON = { "勤労の意義": "{{UI:dm_kinro}}", "職業": "{{UI:dm_shokugyo}}", "情報機器の活用": "{{UI:dm_joho}}", "産業現場等における実習": "{{UI:dm_jisshu}}" };')
    s = s.replace('  var CHANGES = [\n', '  var CHANGES = [\n' + '    { d: "26/12/08", t: "職業プリントのキャラクター(ヘルメットとエプロンの子)と、内容べつのアイコンを入れました", g: 26, unit: "s26-01", sub: 1, kind: "word" },\n', 1)
    p.write_text(s, encoding='utf-8')
