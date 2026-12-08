// このファイルは tools/rika/annotate.js が content/v4jitsuyo.js から作ったもの。直すときは content/v4jitsuyo.js を直して作りなおす。
// 職業:本物に近い場面の問題
//   作業の数・計量・照合 … t.fukuro(袋づめ・箱づめの計算)、t.keiryo(計量記録表)、t.label(指示書とラベルの照合)
//   給料のやりくり       … t.yarikuri(1か月のやりくり表)、t.receipt(レシート)、t.teiki(通勤の電車代と定期券)
// p.st … 段階(1・2)。店や会社の名前は、すべて架空のもの
var v4jitsuyo = (() => {
  const { figs, calc, table } = RK;
  const yen = (n) => `${Number(n).toLocaleString("ja-JP")}{円|えん}`;
  const NO = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];
  const st = (p) => (p && p.st) || 1;
  const join = (a) => a.join("と");

  // ===== 袋づめ・箱づめ =====
  const GOODS = [["クッキー", "{個|こ}"], ["あめ", "{個|こ}"], ["ボルト", "{本|ほん}"], ["ねじ", "{本|ほん}"], ["マスク", "{枚|まい}"], ["{消|け}しゴム", "{個|こ}"], ["ティーバッグ", "{個|こ}"], ["せんべい", "{枚|まい}"]];
  const fukuro = calc("t.fukuro", "{次|つぎ}の{問|と}いに{答|こた}えましょう。", (rng, p) => {
    const S = st(p), lv = p.max || 1;
    const [g, c] = rng.pick(GOODS);
    const kind = S === 1 ? lv : lv + 2; // 1〜5
    if (kind === 1) {
      const n = rng.int(3, 8), b = rng.int(2, 9);
      return { text: `${g}を1ふくろに${n}${c}ずつ{入|い}れます。${b}ふくろ{作|つく}るには、${g}は{何|なに}${c}いりますか。`, a: `${n * b}${c}`, key: `a${g}${n}-${b}` };
    }
    if (kind === 2) {
      const n = rng.int(3, 8), b = rng.int(3, 9);
      return { text: `${g}が${n * b}${c}あります。1ふくろに${n}${c}ずつ{入|い}れると、{何|なに}ふくろできますか。`, a: `${b}ふくろ`, key: `b${g}${n}-${b}` };
    }
    if (kind === 3) {
      const n = rng.int(4, 9), b = rng.int(3, 9), r = rng.int(1, n - 1);
      return { text: `${g}が${n * b + r}${c}あります。1ふくろに${n}${c}ずつ{入|い}れると、{何|なに}ふくろできて、{何|なに}${c}あまりますか。`, a: `${b}ふくろできて、${r}${c}あまる`, key: `c${g}${n}-${b}-${r}` };
    }
    if (kind === 4) {
      const n = rng.int(4, 10), m = rng.pick([4, 5, 6, 8, 10]), k = rng.int(2, 5);
      return { text: `${g}を1ふくろに${n}${c}{入|い}れ、1{箱|はこ}に${m}ふくろ{入|い}れます。${k}{箱|はこ}{作|つく}るには、${g}は{何|なに}${c}いりますか。`, a: `${n * m * k}${c}`, key: `d${g}${n}-${m}-${k}` };
    }
    const n = rng.int(4, 10), b = rng.pick([20, 25, 30, 40, 50]), need = n * b, have = need - rng.int(3, 4 * n);
    return { text: `{注文|ちゅうもん}は${b}ふくろです。1ふくろに${g}を${n}${c}ずつ{入|い}れます。{今|いま}、${g}は${have}${c}あります。あと{何|なに}${c}たりませんか。`, a: `${need - have}${c}`, key: `e${g}${n}-${b}-${have}`, work: 24 };
  }, { work: 16 });

  // ===== 計量記録表 =====
  const KEI = [["クッキー", 100], ["お{米|こめ}", 500], ["コーヒー{豆|まめ}", 200], ["ナッツ", 150], ["ぬかづけの{素|もと}", 300], ["お{茶|ちゃ}の{葉|は}", 100], ["{小麦粉|こむぎこ}", 1000]];
  const keiryo = figs("t.keiryo", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const [g, base] = rng.pick(KEI);
    const tol = base >= 500 ? 10 : 5;
    const lo = S === 1 ? base : base - tol, hi = S === 1 ? base + tol : base + tol;
    const rule = S === 1 ? `${lo}g〜${hi}g` : `${base}g ±${tol}g`;
    const n = S === 1 ? (lv === 1 ? 4 : 6) : 8;
    const nBad = S === 1 && lv === 1 ? 1 : 2;
    const idx = rng.shuffle([...Array(n).keys()]).slice(0, nBad);
    const w = [...Array(n)].map((_, i) => {
      if (idx.includes(i)) return rng.next() < 0.5 ? lo - rng.int(1, tol) : hi + rng.int(1, tol);
      return rng.int(lo, hi);
    });
    const rows = w.map((x, i) => [NO[i], `${x}g`, ""]);
    const bad = w.map((x, i) => ({ x, i })).filter((o) => o.x < lo || o.x > hi);
    const qs = [[`{決|き}まりの{重|おも}さに{合|あ}っていない({不|ふ}{合格|ごうかく}の)ふくろの{番号|ばんごう}を、{全部|ぜんぶ}{書|か}きましょう。`, join(bad.map((o) => NO[o.i]))]];
    if (lv >= 2 || S === 2) {
      const o = bad[0];
      // 番号を書くと(1)の答えがわかってしまうので、「番号がいちばん小さい不合格のふくろ」と聞く
      qs.push([bad.length > 1 ? "{不|ふ}{合格|ごうかく}のふくろのうち、{番号|ばんごう}がいちばん{小|ちい}さいふくろは、{何|なに}gへらす(ふやす)と{決|き}まりの{重|おも}さになりますか。" : "{不|ふ}{合格|ごうかく}のふくろは、{何|なに}gへらす(ふやす)と{決|き}まりの{重|おも}さになりますか。", o.x < lo ? `${lo - o.x}gふやす` : `${o.x - hi}gへらす`]);
    }
    if (S === 2) qs.push(["{合格|ごうかく}のふくろは、いくつありますか。", `${n - bad.length}ふくろ`]);
    if (S === 2 && lv === 3) qs.push([`{決|き}まりの{重|おも}さで、いちばん{軽|かる}い{重|おも}さと、いちばん{重|おも}い{重|おも}さは{何|なに}gですか。`, `${lo}gと${hi}g`]);
    return {
      fig: table(["{番号|ばんごう}", "はかった{重|おも}さ", "{合格|ごうかく}・{不|ふ}{合格|ごうかく}"], rows),
      text: `「${g}」を、1ふくろ ${rule} の{決|き}まりで、ふくろに{入|い}れました。` + (S === 2 ? `(±${tol}gは、${base}gより${tol}gまで{多|おお}くても{少|すく}なくてもよい、ということです)` : "") + "{下|した}の{計量|けいりょう}{記録|きろく}{表|ひょう}を{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。",
      qs, key: `kr${S}${lv}` + g + w.join(), side: false
    };
  } })));

  // ===== 指示書とラベルの照合 =====
  const LBL = [["しおせんべい", "しょうゆせんべい"], ["いちごジャム", "ぶどうジャム"], ["{白|しろ}ごま", "{黒|くろ}ごま"], ["{緑茶|りょくちゃ}", "{麦茶|むぎちゃ}"], ["コーンスープ", "トマトスープ"], ["{米|べい}こ クッキー", "ココア クッキー"]];
  const label = figs("t.label", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const [name, alt] = rng.pick(LBL);
    const code = `${"ABCK"[rng.int(0, 3)]}-${rng.int(1, 9)}${rng.int(0, 9)}${rng.int(0, 9)}${rng.int(1, 9)}`;
    const swap = (cd) => { const d = cd.slice(2).split(""); const i = rng.int(0, 2); if (d[i] === d[i + 1]) d[i] = String((+d[i] + 1) % 10); else [d[i], d[i + 1]] = [d[i + 1], d[i]]; return cd.slice(0, 2) + d.join(""); };
    const mm = rng.int(1, 12), dd = rng.int(1, 28), yy = 2027;
    const date = `${yy}.${String(mm).padStart(2, "0")}.${String(dd).padStart(2, "0")}`;
    const qty = rng.pick([6, 8, 10, 12, 20]);
    const right = { name, code, date, qty: `${qty}{個|こ}{入|い}り` };
    const KINDS = [
      ["{品名|ひんめい}", "name", () => alt],
      ["{品番|ひんばん}", "code", () => swap(code)],
      ["{賞味|しょうみ}{期限|きげん}", "date", () => `${yy}.${String(mm).padStart(2, "0")}.${String(dd === 28 ? 27 : dd + 1).padStart(2, "0")}`],
      ["{入|はい}り{数|すう}", "qty", () => `${qty === 6 ? 8 : qty - 2}{個|こ}{入|い}り`]
    ];
    const n = S === 1 ? (lv === 1 ? 3 : 6) : 6;
    const nBad = S === 1 && lv <= 2 ? 1 : 2;
    const pos = rng.shuffle([...Array(n).keys()]).slice(0, nBad).sort((a, b) => a - b);
    const kinds = rng.shuffle(KINDS.slice()).slice(0, nBad);
    const items = [...Array(n)].map((_, i) => {
      const r = { ...right }, k = pos.indexOf(i);
      if (k >= 0) { const [, field, f] = kinds[k]; r[field] = f(); }
      return { no: NO[i], rows: [["{品名|ひんめい}", r.name], ["{品番|ひんばん}", r.code], ["{賞味|しょうみ}{期限|きげん}", r.date], ["{入|はい}り{数|すう}", r.qty]] };
    });
    const qs = [[`{指示|しじ}{書|しょ}と{合|あ}っていないラベルの{番号|ばんごう}を、{全部|ぜんぶ}{書|か}きましょう。`, join(pos.map((i) => NO[i]))]];
    if (lv >= 2 || S === 2) qs.push([nBad > 1 ? "{合|あ}っていないラベルは、それぞれどこがちがいますか。({品名|ひんめい}・{品番|ひんばん}・{賞味|しょうみ}{期限|きげん}・{入|はい}り{数|すう}から)" : "{合|あ}っていないラベルは、どこがちがいますか。({品名|ひんめい}・{品番|ひんばん}・{賞味|しょうみ}{期限|きげん}・{入|はい}り{数|すう}から)", pos.map((i, k) => `${NO[i]}…${kinds[k][0]}`).join("、")]);
    return {
      fig: { type: "multi", items: [table(["{指示|しじ}{書|しょ}", ""], [["{品名|ひんめい}", name], ["{品番|ひんばん}", code], ["{賞味|しょうみ}{期限|きげん}", date], ["{入|はい}り{数|すう}", `${qty}{個|こ}{入|い}り`]]), { type: "labels", items }] },
      text: "{上|うえ}の「{指示|しじ}{書|しょ}」と、{下|した}のはる{前|まえ}のラベルをくらべます。{次|つぎ}の{問|と}いに{答|こた}えましょう。",
      qs, key: `lb${S}${lv}` + code + pos.join() + kinds.map((k) => k[0]).join(), side: false
    };
  } })));

  // ===== 1か月のやりくり表 =====
  const EXP = [["{家|いえ}に{入|い}れるお{金|かね}({食費|しょくひ}など)", 20000, 40000], ["スマホ{代|だい}", 2000, 5000], ["{交通|こうつう}{費|ひ}", 3000, 8000], ["{服|ふく}・{日|にち}{用品|ようひん}", 3000, 8000], ["しゅみ・{遊|あそ}び", 5000, 15000], ["{昼|ひる}ごはん{代|だい}", 4000, 8000]];
  const EXP2 = [["{家賃|やちん}(グループホームの{利用|りよう}{料|りょう}など)", 30000, 50000], ["{食費|しょくひ}", 20000, 35000], ["{電気|でんき}・ガス・{水道|すいどう}", 6000, 12000], ["スマホ{代|だい}", 2000, 5000], ["{交通|こうつう}{費|ひ}", 3000, 8000], ["{日|にち}{用品|ようひん}", 3000, 6000], ["こづかい", 5000, 15000]];
  const r1000 = (rng, a, b) => rng.int(a / 1000, b / 1000) * 1000;
  const yarikuri = figs("t.yarikuri", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    if (S === 1 || lv === 1) {
      const list = rng.shuffle(EXP.slice()).slice(0, S === 1 ? lv + 2 : 5).map(([k, a, b]) => [k, r1000(rng, a, b)]);
      const used = list.reduce((a, x) => a + x[1], 0);
      const pay = Math.ceil((used + rng.int(10, 40) * 1000) / 1000) * 1000;
      const qs = [["{使|つか}うお{金|かね}は、{全部|ぜんぶ}でいくらですか。", yen(used)], ["のこりを{全部|ぜんぶ}ちょ{金|きん}します。ちょ{金|きん}は、1か{月|げつ}でいくらですか。", yen(pay - used)]];
      if (lv >= 2) {
        const top = list.reduce((a, x) => (x[1] > a[1] ? x : a), list[0]);
        if (list.filter((x) => x[1] === top[1]).length === 1) qs.push(["いちばん{多|おお}くお{金|かね}を{使|つか}うのは、{何|なん}ですか。", top[0].replace(/\(.*\)/, "")]);
      }
      if (lv === 3 || S === 2) qs.push(["このまま12か{月|げつ}(1{年|ねん}){続|つづ}けると、ちょ{金|きん}はいくらになりますか。", yen((pay - used) * 12)]);
      return { fig: table(["{項目|こうもく}", "{金額|きんがく}"], [["{給料|きゅうりょう}({手取|てど}り)", yen(pay)], ...list.map(([k, v]) => [k, yen(v)])]), text: "1か{月|げつ}のお{金|かね}の{使|つか}い{方|かた}を、{表|ひょう}にしました。{表|ひょう}を{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。", qs, key: `yk${S}${lv}` + list.flat().join() + pay, side: false };
    }
    // 段階2:予定と実際
    const list = rng.shuffle(EXP2.slice()).slice(0, 5).map(([k, a, b]) => { const plan = r1000(rng, a, b); const real = plan + rng.pick([-2000, -1000, 0, 0, 1000, 2000, 3000]); return [k, plan, real]; });
    // 予定より多く使った項目が1つ以上になるようにする
    if (!list.some((x) => x[2] > x[1])) list[0][2] = list[0][1] + 2000;
    const pay = Math.ceil((list.reduce((a, x) => a + x[1], 0) + rng.int(15, 30) * 1000) / 1000) * 1000;
    const usedR = list.reduce((a, x) => a + x[2], 0), usedP = list.reduce((a, x) => a + x[1], 0);
    const over = list.filter((x) => x[2] > x[1]);
    const qs = [["{予定|よてい}より{多|おお}くお{金|かね}を{使|つか}った{項目|こうもく}を、{全部|ぜんぶ}{書|か}きましょう。", join(over.map((x) => x[0].replace(/\(.*\)/, "")))], ["{実際|じっさい}に{使|つか}ったお{金|かね}は、{全部|ぜんぶ}でいくらですか。", yen(usedR)], ["{実際|じっさい}にのこったお{金|かね}(ちょ{金|きん})は、いくらですか。", yen(pay - usedR)]];
    if (lv === 3) {
      const goal = rng.pick([30000, 50000, 60000, 80000, 100000]), per = pay - usedP;
      qs.push([`{予定|よてい}どおりにやりくりして、{毎月|まいつき}${yen(per)}ちょ{金|きん}します。${yen(goal)}の{物|もの}を{買|か}うには、{何|なん}か{月|げつ}かかりますか。`, `${Math.ceil(goal / per)}か{月|げつ}`]);
    }
    return { fig: table(["{項目|こうもく}", "{予定|よてい}", "{実際|じっさい}"], [["{給料|きゅうりょう}({手取|てど}り)", yen(pay), yen(pay)], ...list.map(([k, a, b]) => [k, yen(a), yen(b)])]), text: "1か{月|げつ}のお{金|かね}の{予定|よてい}と、{実際|じっさい}に{使|つか}ったお{金|かね}を{表|ひょう}にしました。{表|ひょう}を{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。", qs, key: `yk2${lv}` + list.flat().join() + pay, side: false };
  } })));

  // ===== レシート =====
  const SHOP = ["みどりマート", "スーパーさくら", "ひまわりストア", "コンビニあおぞら"];
  const BUY = [["{牛乳|ぎゅうにゅう}", 198], ["{食|しょく}パン", 158], ["たまご 10{個|こ}", 238], ["バナナ", 128], ["おにぎり", 130], ["お{茶|ちゃ} 500mL", 108], ["カップめん", 168], ["ヨーグルト", 98], ["シャンプー", 548], ["ティッシュ 5{箱|はこ}", 298], ["{洗|あらい}ざい", 328], ["ノート", 120]];
  const receipt = figs("t.receipt", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const L = Math.min(3, S === 1 ? lv : lv + 1);
    const n = L + 1;
    const items = rng.shuffle(BUY.slice()).slice(0, n).map(([name, price]) => ({ name, price, qty: L >= 2 && rng.next() < 0.4 ? 2 : 1, off: 0 }));
    if (S === 2 && lv >= 2) items[rng.int(0, n - 1)].off = rng.pick([20, 30, 50]);
    const total = items.reduce((a, x) => a + x.price * x.qty - x.off, 0);
    const paid = [1000, 2000, 5000, 10000].find((v) => v > total);
    const qs = [["{合計|ごうけい}は、いくらですか。", yen(total)], [`${yen(paid)}はらいました。おつりはいくらですか。`, yen(paid - total)]];
    if (L >= 2) {
      const top = items.reduce((a, x) => (x.price * x.qty - x.off > a.price * a.qty - a.off ? x : a), items[0]);
      if (items.filter((x) => x.price * x.qty - x.off === top.price * top.qty - top.off).length === 1) qs.push(["いちばん{高|たか}かった{買|か}い{物|もの}({品物|しなもの}の{金額|きんがく})は、{何|なん}ですか。", top.name]);
    }
    if (S === 2 && lv === 3) {
      const budget = Math.ceil((total + rng.int(1, 5) * 100) / 100) * 100;
      qs.push([`お{金|かね}を${yen(budget)}もってきました。のこりで、あと{何|なん}{円|えん}の{物|もの}まで{買|か}えますか。`, yen(budget - total)]);
    }
    const mm = rng.int(1, 12), dd = rng.int(1, 28), hh = rng.int(9, 20), mi = rng.int(0, 59);
    return {
      fig: { type: "receipt", shop: rng.pick(SHOP), date: `2026{年|ねん}${mm}{月|つき}${dd}{日|ひ} ${hh}:${String(mi).padStart(2, "0")}`, items, total, hideTotal: true, paid, note: "(ねだんは、{税|ぜい}こみです)" },
      text: "{買|か}い{物|もの}のレシートを{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。",
      qs, key: `rc${S}${lv}` + items.map((x) => x.name + x.qty + x.off).join(), side: true
    };
  } })));

  // ===== 通勤の電車代と定期券(段階2) =====
  const teiki = calc("t.teiki", "{次|つぎ}の{問|と}いに{答|こた}えましょう。", (rng, p) => {
    const lv = p.max || 1;
    const fare = rng.pick([180, 200, 230, 260, 290, 320, 350]), days = rng.pick([16, 18, 20, 22]);
    const cash = fare * 2 * days;
    if (lv === 1) return { text: `{片道|かたみち}${yen(fare)}の{電車|でんしゃ}で、{職場|しょくば}に{通|かよ}います。1{日|にち}に、{行|い}きと{帰|かえ}りで{電車|でんしゃ}{代|だい}はいくらかかりますか。`, a: yen(fare * 2), key: `a${fare}` };
    if (lv === 2) return { text: `{片道|かたみち}${yen(fare)}の{電車|でんしゃ}で、1か{月|げつ}に${days}{日|ひ} {職場|しょくば}に{通|かよ}います。{切符|きっぷ}で{乗|の}ると、1か{月|げつ}の{電車|でんしゃ}{代|だい}はいくらですか。`, a: yen(cash), key: `b${fare}-${days}` };
    const pass = Math.round((cash * rng.pick([0.7, 0.8, 0.85, 0.9, 1.1])) / 10) * 10;
    const ans = pass < cash ? `{定期|ていき}{券|けん}のほうが${yen(cash - pass)}{安|やす}い` : `{切符|きっぷ}のほうが${yen(pass - cash)}{安|やす}い`;
    return { text: `{片道|かたみち}${yen(fare)}の{電車|でんしゃ}で、1か{月|げつ}に${days}{日|ひ} {職場|しょくば}に{通|かよ}います。1か{月|げつ}の{定期|ていき}{券|けん}は${yen(pass)}です。{切符|きっぷ}と{定期|ていき}{券|けん}では、どちらがいくら{安|やす}いですか。`, a: ans, key: `c${fare}-${days}-${pass}`, work: 26 };
  }, { work: 18 });

  return [fukuro, keiryo, label, yarikuri, receipt, teiki];
})();
