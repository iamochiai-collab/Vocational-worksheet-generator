# 社会プリントの template.html を 職業プリント 用に書きかえる(1回だけ使う)
import pathlib, re
p = pathlib.Path('src/template.html')
s = p.read_text(encoding='utf-8')


def R(a, b, n=None):
    global s
    c = s.count(a)
    assert c >= 1 and (n is None or c == n), (c, a[:90])
    s = s.replace(a, b)


V = '第1版(2026-12-08)'
R('第2版(2026-11-26)', V)
R('<title>社会プリント</title>', '<title>職業プリント</title>')
R('小学3年から中学(地理・歴史・公民)まで、単元ごとの社会プリントを作って印刷できます。', '特別支援学校(知的障害)高等部の「職業」の学習プリントを、学習指導要領の段階・内容ごとに作って印刷できます。')
R('content="社会プリント"', 'content="職業プリント"')
R('Social-worksheet-generator', 'Vocational-worksheet-generator')
R('alt="社会プリント"', 'alt="職業プリント"')
R('<h1>社会プリント</h1>', '<h1>職業プリント</h1>')
R('<span class="subtitle" id="subtitle">小学校3〜6年 社会</span>', '<span class="subtitle" id="subtitle">特別支援学校 高等部 職業</span>')
R('社会プリント.html を長押し', '職業プリント.html を長押し')
R('<footer class="site-footer">社会プリント', '<footer class="site-footer">職業プリント')
R('(社会プリントでは、まだヒントのある問題はほとんどありません)', '(職業プリントでは、まだヒントのある問題はほとんどありません)')
R('<span class="xsite-a on" style="--xc:#A87F00" aria-current="page">社会</span>',
  '<a class="xsite-a" style="--xc:#A87F00" href="https://iamochiai-collab.github.io/Social-worksheet-generator/">社会</a><span class="xsite-a on" style="--xc:#7A4EA8" aria-current="page">職業</span>')
# 使い方の「特別支援学校の段階」
i = s.index('    <li><b>特別支援学校の段階</b>')
j = s.index('</li>', i)
s = s[:i] + '    <li><b>段階と内容</b> 知的障害の特別支援学校 高等部「職業」の学習指導要領の段階(1段階・2段階)と内容(A 職業生活〈ア 勤労の意義・イ 職業〉、B 情報機器の活用、C 産業現場等における実習)にそって単元をならべています。プリントの上には、生徒が読む「めあて」(つけたい力)が出ます。段階の名前はプリントに書きません。人の名前や会社名は、すべて架空のものです。' + s[j:]
R('<li><b>習っていない漢字は使わない</b> 上の学年の漢字はもともとひらがなです。これをつけると、その学年で習う漢字もひらがなにします。まだ習っていない時期に使ってください(小学校のプリントだけ)。</li>',
  '<li><b>習っていない漢字は使わない</b> 小学校6年までに習う漢字だけを使い、それより上の漢字はひらがなにします。</li>')

# 種類の名前(drill = 計算、figure = 表の読みとり)
R('drill: { label: "一問一答", sheetLabel: "{一問一答|いちもんいっとう}", counts: [10, 15, 20], defaultCount: 10 },', 'drill: { label: "計算問題", sheetLabel: "{計算|けいさん}{問題|もんだい}", counts: [6, 10, 15], defaultCount: 6 },')
R('figure: { label: "地図・資料", sheetLabel: "{地図|ちず}・{資料|しりょう}", counts: [1, 2, 3, 4], defaultCount: 2 },', 'figure: { label: "表・資料", sheetLabel: "{表|ひょう}・{資料|しりょう}", counts: [1, 2, 3], defaultCount: 2 },')
R('var SUB_KIND = { drill: "一問一答", word: "基本", figure: "地図・資料", yoji: "え" };', 'var SUB_KIND = { drill: "計算", word: "基本", figure: "表・資料", yoji: "え" };')
R('var KIND_SHORT = { practice: "練習プリント", drill: "一問一答", word: "基本問題", figure: "地図・資料",', 'var KIND_SHORT = { practice: "練習プリント", drill: "計算問題", word: "基本問題", figure: "表・資料",')

# 学年:ふつうの学年はなく、高等部1段階(26)・2段階(27)だけ
i = s.index('  var GRADES = Object.fromEntries(')
j = s.index('\n', i)
s = s[:i] + '  var GRADES = {};' + s[j:]
R('$("subtitle").textContent = gN >= 21 ? "特別支援学校(知的障害) ・ 学習指導要領の段階と内容(生活・社会)"', '$("subtitle").textContent = gN >= 21 ? "特別支援学校(知的障害) 高等部 職業 ・ 学習指導要領の段階と内容"')
R('GRADES[Number(store.get("grade"))] ? Number(store.get("grade")) : 3;', 'GRADES[Number(store.get("grade"))] ? Number(store.get("grade")) : 26;')
R('"shakai-print:', '"shokugyo-print:')

# ホームのタブ:段階べつ・内容べつ の2つ
i = s.index('  var HOME_TABS = [')
j = s.index('  ];', i)
s = s[:i] + '''  var HOME_TABS = [
    { id: "stage", label: "段階べつ", sub: "高等部 1段階・2段階", icon: "{{UI:tab_stage}}" },
    { id: "domain", label: "内容べつ", sub: "学習指導要領の 内容ごとに", icon: "{{UI:tab_domain}}" }
''' + s[j:]
R('var DOMAINS = ["社会参加ときまり", "公共施設と制度", "地域の安全", "産業と生活", "我が国の地理や歴史", "外国の様子"];', 'var DOMAINS = ["勤労の意義", "職業", "情報機器の活用", "産業現場等における実習"];')
R('var domainOf = (g3, u2) => String(u2.domain || "").replace(/^[ア-カA-ZＡ-Ｚ]\\s*/, "");', 'var domainOf = (g3, u2) => String(u2.domain || "").replace(/^[A-CＡ-Ｃ]\\s*([ア-エ]\\s*)?/, "");')
i = s.index('  var DOMAIN_ICON = {')
j = s.index('\n', i)
s = s[:i] + '  var DOMAIN_ICON = {};' + s[j:]
R('$("homeHint").textContent = stageMode ? "内容の「基本問題」「地図・資料」などをおすと作', '$("homeHint").textContent = stageMode ? "単元の「基本問題」「表・資料」「計算問題」などをおすと作')
R('<span id="homeHint">単元の「基本問題」「地図・資料」などをおすと作れます</span>', '<span id="homeHint">単元の「基本問題」「表・資料」「計算問題」などをおすと作れます</span>')
R('$("homeQ").placeholder = "単元・小単元をさがす(れい:地図記号、都道府県、江戸時代)";', '$("homeQ").placeholder = "単元・小単元をさがす(れい:タイムカード、給料、報告)";')
R('こんにちは！<br>学年と むずかしさを<br>えらんでね', 'こんにちは！<br>段階と むずかしさを<br>えらんでね')
# 「学年べつに もどる」のおび(特別支援のバナー)は 使わない
s = s.replace('</style>', '#tkBanner { display: none !important; }\n'
              '.hd-aim { margin: 1.2mm 0 0; padding: 0.6mm 2.4mm; border: 0.3mm solid #b9a6d6; border-radius: 1.6mm; background: #f6f1fb; font-size: 3.4mm; line-height: 1.45; color: #3b2a55; }\n'
              '.hd-aim b { color: #7A4EA8; margin-right: 1.2mm; }\n</style>', 1)

# プリントの上の「めあて」(単元の aim)
R('      stage: gradeData.stage || 0,\n', '      stage: gradeData.stage || 0,\n      aim: unit.aim || "",\n')
R('''<span class="hd-ans">${t("{答|こた}え", policy)}</span></div>
      </div>''', '''<span class="hd-ans">${t("{答|こた}え", policy)}</span></div>
        ${sheet.aim ? `<div class="hd-aim"><b>${t("めあて", policy)}</b>${t(sheet.aim, policy)}</div>` : ""}
      </div>''')

# あたらしく なったこと・おしらせ
i = s.index('  var CHANGES = [')
j = s.index('  ].slice(0, 10);', i)
s = s[:i] + '''  var CHANGES = [
    { d: "26/12/08", t: "職業プリント 第1版(高等部 1段階・2段階:タイムカード・給料・在庫・伝票・検品・報連相 など)", g: 26, unit: "s26-05", sub: 1, kind: "figure" }
''' + s[j:]
R('var NOTICE = { id: "fav-2611", until: "2026-12-09T23:59:59+09:00" };', 'var NOTICE = { id: "none", until: "2000-01-01T00:00:00+09:00" };')
# 漢字(あとから足したもの。2回目にはあてない)
p.write_text(s, encoding='utf-8')
print('ok')

# ===== 2回目(第1版のあとに足したもの):漢字のあつかい =====
# 高等部は styleGrade 7(中学以上の漢字も使う)。「小学校で習う漢字だけにする」で小学校6年までの漢字にしぼる
s = p.read_text(encoding='utf-8')
if 'grade >= 7 && !excludeCurrentGrade' not in s:
    R('    const all = grade >= 7;\n    return {\n      grade,\n      excludeCurrentGrade,', '    // 職業:ふだんは中学以上の漢字も使う(ふりがなで読める)。「小学校の漢字だけ」にすると、小学校6年までの漢字のほかはひらがなにする\n    const all = grade >= 7 && !excludeCurrentGrade;\n    return {\n      grade,\n      excludeCurrentGrade,')
    R('<label class="check"><input type="checkbox" id="excludeCurrent">習っていない漢字は使わない</label>', '<label class="check"><input type="checkbox" id="excludeCurrent">小学校で習う漢字だけにする</label>')
    p.write_text(s, encoding='utf-8')
    # ふりがなは はじめから つける
    s = p.read_text(encoding='utf-8')
    R('<label class="check"><input type="checkbox" id="furigana">ふりがなをつける</label>', '<label class="check"><input type="checkbox" id="furigana" checked>ふりがなをつける</label>')
    p.write_text(s, encoding='utf-8')

# ===== 3回目:「分野」を「内容」に、単元のカードに めあて =====
s = p.read_text(encoding='utf-8')
if 'class="uaim"' not in s:
    R('$("homeStep1").textContent = tab === "domain" ? "分野" :', '$("homeStep1").textContent = tab === "domain" ? "内容" :')
    R('$("homeUnitsTitle").textContent = `分野べつ:${d}', '$("homeUnitsTitle").textContent = `内容べつ:${d}')
    R('<span class="hg-cap">段階を こえて、分野ごとに 見られます</span>', '<span class="hg-cap">段階を こえて、内容ごとに 見られます</span>')
    R("""        ${u2.domain ? `<div class="udomain">${esc2(u2.domain)}</div>` : ""}
        <div class="ukinds">${ready ? kinds""", """        ${u2.domain ? `<div class="udomain">${esc2(u2.domain)}</div>` : ""}
        ${u2.aim ? `<div class="uaim">めあて:${esc2(rubyBase(u2.aim))}</div>` : ""}
        <div class="ukinds">${ready ? kinds""")
    R('.hd-aim b {', '.uaim { font-size: 12px; line-height: 1.45; color: #5b4a78; margin: 2px 0 6px; padding-right: 72px; }\n.hd-aim b {')
    p.write_text(s, encoding='utf-8')
