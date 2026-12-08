// 職業:本物に近い場面の問題
//   作業の数・計量・照合 … t.fukuro(袋づめ・箱づめの計算)、t.keiryo(計量記録表)、t.label(指示書とラベルの照合)
//   給料のやりくり       … t.yarikuri(1か月のやりくり表)、t.receipt(レシート)、t.teiki(通勤の電車代と定期券)
// p.st … 段階(1・2)。店や会社の名前は、すべて架空のもの
var v4jitsuyo = (() => {
  const { figs, calc, table } = RK;
  const yen = (n) => `${Number(n).toLocaleString("ja-JP")}円`;
  const NO = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧"];
  const st = (p) => (p && p.st) || 1;
  const join = (a) => a.join("と");

  // ===== 袋づめ・箱づめ =====
  const GOODS = [["クッキー", "個"], ["あめ", "個"], ["ボルト", "本"], ["ねじ", "本"], ["マスク", "枚"], ["消しゴム", "個"], ["ティーバッグ", "個"], ["せんべい", "枚"]];
  const fukuro = calc("t.fukuro", "次の問いに答えましょう。", (rng, p) => {
    const S = st(p), lv = p.max || 1;
    const [g, c] = rng.pick(GOODS);
    const kind = S === 1 ? lv : lv + 2; // 1〜5
    if (kind === 1) {
      const n = rng.int(3, 8), b = rng.int(2, 9);
      return { text: `${g}を1ふくろに${n}${c}ずつ入れます。${b}ふくろ作るには、${g}は何${c}いりますか。`, a: `${n * b}${c}`, key: `a${g}${n}-${b}` };
    }
    if (kind === 2) {
      const n = rng.int(3, 8), b = rng.int(3, 9);
      return { text: `${g}が${n * b}${c}あります。1ふくろに${n}${c}ずつ入れると、何ふくろできますか。`, a: `${b}ふくろ`, key: `b${g}${n}-${b}` };
    }
    if (kind === 3) {
      const n = rng.int(4, 9), b = rng.int(3, 9), r = rng.int(1, n - 1);
      return { text: `${g}が${n * b + r}${c}あります。1ふくろに${n}${c}ずつ入れると、何ふくろできて、何${c}あまりますか。`, a: `${b}ふくろできて、${r}${c}あまる`, key: `c${g}${n}-${b}-${r}` };
    }
    if (kind === 4) {
      const n = rng.int(4, 10), m = rng.pick([4, 5, 6, 8, 10]), k = rng.int(2, 5);
      return { text: `${g}を1ふくろに${n}${c}入れ、1箱に${m}ふくろ入れます。${k}箱作るには、${g}は何${c}いりますか。`, a: `${n * m * k}${c}`, key: `d${g}${n}-${m}-${k}` };
    }
    const n = rng.int(4, 10), b = rng.pick([20, 25, 30, 40, 50]), need = n * b, have = need - rng.int(3, 4 * n);
    return { text: `注文は${b}ふくろです。1ふくろに${g}を${n}${c}ずつ入れます。今、${g}は${have}${c}あります。あと何${c}たりませんか。`, a: `${need - have}${c}`, key: `e${g}${n}-${b}-${have}`, work: 24 };
  }, { work: 16 });

  // ===== 計量記録表 =====
  const KEI = [["クッキー", 100], ["お米", 500], ["コーヒー豆", 200], ["ナッツ", 150], ["ぬかづけの素", 300], ["お茶の葉", 100], ["小麦粉", 1000]];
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
    const qs = [[`決まりの重さに合っていない(不合格の)ふくろの番号を、全部書きましょう。`, join(bad.map((o) => NO[o.i]))]];
    if (lv >= 2 || S === 2) {
      const o = bad[0];
      // 番号を書くと(1)の答えがわかってしまうので、「番号がいちばん小さい不合格のふくろ」と聞く
      qs.push([bad.length > 1 ? "不合格のふくろのうち、番号がいちばん小さいふくろは、何gへらす(ふやす)と決まりの重さになりますか。" : "不合格のふくろは、何gへらす(ふやす)と決まりの重さになりますか。", o.x < lo ? `${lo - o.x}gふやす` : `${o.x - hi}gへらす`]);
    }
    if (S === 2) qs.push(["合格のふくろは、いくつありますか。", `${n - bad.length}ふくろ`]);
    if (S === 2 && lv === 3) qs.push([`決まりの重さで、いちばん軽い重さと、いちばん重い重さは何gですか。`, `${lo}gと${hi}g`]);
    return {
      fig: table(["番号", "はかった重さ", "合格・不合格"], rows),
      text: `「${g}」を、1ふくろ ${rule} の決まりで、ふくろに入れました。` + (S === 2 ? `(±${tol}gは、${base}gより${tol}gまで多くても少なくてもよい、ということです)` : "") + "下の計量記録表を見て、次の問いに答えましょう。",
      qs, key: `kr${S}${lv}` + g + w.join(), side: false
    };
  } })));

  // ===== 指示書とラベルの照合 =====
  const LBL = [["しおせんべい", "しょうゆせんべい"], ["いちごジャム", "ぶどうジャム"], ["白ごま", "黒ごま"], ["緑茶", "麦茶"], ["コーンスープ", "トマトスープ"], ["米こ クッキー", "ココア クッキー"]];
  const label = figs("t.label", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const [name, alt] = rng.pick(LBL);
    const code = `${"ABCK"[rng.int(0, 3)]}-${rng.int(1, 9)}${rng.int(0, 9)}${rng.int(0, 9)}${rng.int(1, 9)}`;
    const swap = (cd) => { const d = cd.slice(2).split(""); const i = rng.int(0, 2); if (d[i] === d[i + 1]) d[i] = String((+d[i] + 1) % 10); else [d[i], d[i + 1]] = [d[i + 1], d[i]]; return cd.slice(0, 2) + d.join(""); };
    const mm = rng.int(1, 12), dd = rng.int(1, 28), yy = 2027;
    const date = `${yy}.${String(mm).padStart(2, "0")}.${String(dd).padStart(2, "0")}`;
    const qty = rng.pick([6, 8, 10, 12, 20]);
    const right = { name, code, date, qty: `${qty}個入り` };
    const KINDS = [
      ["品名", "name", () => alt],
      ["品番", "code", () => swap(code)],
      ["賞味期限", "date", () => `${yy}.${String(mm).padStart(2, "0")}.${String(dd === 28 ? 27 : dd + 1).padStart(2, "0")}`],
      ["入り数", "qty", () => `${qty === 6 ? 8 : qty - 2}個入り`]
    ];
    const n = S === 1 ? (lv === 1 ? 3 : 6) : 6;
    const nBad = S === 1 && lv <= 2 ? 1 : 2;
    const pos = rng.shuffle([...Array(n).keys()]).slice(0, nBad).sort((a, b) => a - b);
    const kinds = rng.shuffle(KINDS.slice()).slice(0, nBad);
    const items = [...Array(n)].map((_, i) => {
      const r = { ...right }, k = pos.indexOf(i);
      if (k >= 0) { const [, field, f] = kinds[k]; r[field] = f(); }
      return { no: NO[i], rows: [["品名", r.name], ["品番", r.code], ["賞味期限", r.date], ["入り数", r.qty]] };
    });
    const qs = [[`指示書と合っていないラベルの番号を、全部書きましょう。`, join(pos.map((i) => NO[i]))]];
    if (lv >= 2 || S === 2) qs.push([nBad > 1 ? "合っていないラベルは、それぞれどこがちがいますか。(品名・品番・賞味期限・入り数から)" : "合っていないラベルは、どこがちがいますか。(品名・品番・賞味期限・入り数から)", pos.map((i, k) => `${NO[i]}…${kinds[k][0]}`).join("、")]);
    return {
      fig: { type: "multi", items: [table(["指示書", ""], [["品名", name], ["品番", code], ["賞味期限", date], ["入り数", `${qty}個入り`]]), { type: "labels", items }] },
      text: "上の「指示書」と、下のはる前のラベルをくらべます。次の問いに答えましょう。",
      qs, key: `lb${S}${lv}` + code + pos.join() + kinds.map((k) => k[0]).join(), side: false
    };
  } })));

  // ===== 1か月のやりくり表 =====
  const EXP = [["家に入れるお金(食費など)", 20000, 40000], ["スマホ代", 2000, 5000], ["交通費", 3000, 8000], ["服・日用品", 3000, 8000], ["しゅみ・遊び", 5000, 15000], ["昼ごはん代", 4000, 8000]];
  const EXP2 = [["家賃(グループホームの利用料など)", 30000, 50000], ["食費", 20000, 35000], ["電気・ガス・水道", 6000, 12000], ["スマホ代", 2000, 5000], ["交通費", 3000, 8000], ["日用品", 3000, 6000], ["こづかい", 5000, 15000]];
  const r1000 = (rng, a, b) => rng.int(a / 1000, b / 1000) * 1000;
  const yarikuri = figs("t.yarikuri", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    if (S === 1 || lv === 1) {
      const list = rng.shuffle(EXP.slice()).slice(0, S === 1 ? lv + 2 : 5).map(([k, a, b]) => [k, r1000(rng, a, b)]);
      const used = list.reduce((a, x) => a + x[1], 0);
      const pay = Math.ceil((used + rng.int(10, 40) * 1000) / 1000) * 1000;
      const qs = [["使うお金は、全部でいくらですか。", yen(used)], ["のこりを全部ちょ金します。ちょ金は、1か月でいくらですか。", yen(pay - used)]];
      if (lv >= 2) {
        const top = list.reduce((a, x) => (x[1] > a[1] ? x : a), list[0]);
        if (list.filter((x) => x[1] === top[1]).length === 1) qs.push(["いちばん多くお金を使うのは、何ですか。", top[0].replace(/\(.*\)/, "")]);
      }
      if (lv === 3 || S === 2) qs.push(["このまま12か月(1年)続けると、ちょ金はいくらになりますか。", yen((pay - used) * 12)]);
      return { fig: table(["項目", "金額"], [["給料(手取り)", yen(pay)], ...list.map(([k, v]) => [k, yen(v)])]), text: "1か月のお金の使い方を、表にしました。表を見て、次の問いに答えましょう。", qs, key: `yk${S}${lv}` + list.flat().join() + pay, side: false };
    }
    // 段階2:予定と実際
    const list = rng.shuffle(EXP2.slice()).slice(0, 5).map(([k, a, b]) => { const plan = r1000(rng, a, b); const real = plan + rng.pick([-2000, -1000, 0, 0, 1000, 2000, 3000]); return [k, plan, real]; });
    // 予定より多く使った項目が1つ以上になるようにする
    if (!list.some((x) => x[2] > x[1])) list[0][2] = list[0][1] + 2000;
    const pay = Math.ceil((list.reduce((a, x) => a + x[1], 0) + rng.int(15, 30) * 1000) / 1000) * 1000;
    const usedR = list.reduce((a, x) => a + x[2], 0), usedP = list.reduce((a, x) => a + x[1], 0);
    const over = list.filter((x) => x[2] > x[1]);
    const qs = [["予定より多くお金を使った項目を、全部書きましょう。", join(over.map((x) => x[0].replace(/\(.*\)/, "")))], ["実際に使ったお金は、全部でいくらですか。", yen(usedR)], ["実際にのこったお金(ちょ金)は、いくらですか。", yen(pay - usedR)]];
    if (lv === 3) {
      const goal = rng.pick([30000, 50000, 60000, 80000, 100000]), per = pay - usedP;
      qs.push([`予定どおりにやりくりして、毎月${yen(per)}ちょ金します。${yen(goal)}の物を買うには、何か月かかりますか。`, `${Math.ceil(goal / per)}か月`]);
    }
    return { fig: table(["項目", "予定", "実際"], [["給料(手取り)", yen(pay), yen(pay)], ...list.map(([k, a, b]) => [k, yen(a), yen(b)])]), text: "1か月のお金の予定と、実際に使ったお金を表にしました。表を見て、次の問いに答えましょう。", qs, key: `yk2${lv}` + list.flat().join() + pay, side: false };
  } })));

  // ===== レシート =====
  const SHOP = ["みどりマート", "スーパーさくら", "ひまわりストア", "コンビニあおぞら"];
  const BUY = [["牛乳", 198], ["食パン", 158], ["たまご 10個", 238], ["バナナ", 128], ["おにぎり", 130], ["お茶 500mL", 108], ["カップめん", 168], ["ヨーグルト", 98], ["シャンプー", 548], ["ティッシュ 5箱", 298], ["洗ざい", 328], ["ノート", 120]];
  const receipt = figs("t.receipt", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const L = Math.min(3, S === 1 ? lv : lv + 1);
    const n = L + 1;
    const items = rng.shuffle(BUY.slice()).slice(0, n).map(([name, price]) => ({ name, price, qty: L >= 2 && rng.next() < 0.4 ? 2 : 1, off: 0 }));
    if (S === 2 && lv >= 2) items[rng.int(0, n - 1)].off = rng.pick([20, 30, 50]);
    const total = items.reduce((a, x) => a + x.price * x.qty - x.off, 0);
    const paid = [1000, 2000, 5000, 10000].find((v) => v > total);
    const qs = [["合計は、いくらですか。", yen(total)], [`${yen(paid)}はらいました。おつりはいくらですか。`, yen(paid - total)]];
    if (L >= 2) {
      const top = items.reduce((a, x) => (x.price * x.qty - x.off > a.price * a.qty - a.off ? x : a), items[0]);
      if (items.filter((x) => x.price * x.qty - x.off === top.price * top.qty - top.off).length === 1) qs.push(["いちばん高かった買い物(品物の金額)は、何ですか。", top.name]);
    }
    if (S === 2 && lv === 3) {
      const budget = Math.ceil((total + rng.int(1, 5) * 100) / 100) * 100;
      qs.push([`お金を${yen(budget)}もってきました。のこりで、あと何円の物まで買えますか。`, yen(budget - total)]);
    }
    const mm = rng.int(1, 12), dd = rng.int(1, 28), hh = rng.int(9, 20), mi = rng.int(0, 59);
    return {
      fig: { type: "receipt", shop: rng.pick(SHOP), date: `2026年${mm}月${dd}日 ${hh}:${String(mi).padStart(2, "0")}`, items, total, hideTotal: true, paid, note: "(ねだんは、税こみです)" },
      text: "買い物のレシートを見て、次の問いに答えましょう。",
      qs, key: `rc${S}${lv}` + items.map((x) => x.name + x.qty + x.off).join(), side: true
    };
  } })));

  // ===== 通勤の電車代と定期券(段階2) =====
  const teiki = calc("t.teiki", "次の問いに答えましょう。", (rng, p) => {
    const lv = p.max || 1;
    const fare = rng.pick([180, 200, 230, 260, 290, 320, 350]), days = rng.pick([16, 18, 20, 22]);
    const cash = fare * 2 * days;
    if (lv === 1) return { text: `片道${yen(fare)}の電車で、職場に通います。1日に、行きと帰りで電車代はいくらかかりますか。`, a: yen(fare * 2), key: `a${fare}` };
    if (lv === 2) return { text: `片道${yen(fare)}の電車で、1か月に${days}日 職場に通います。切符で乗ると、1か月の電車代はいくらですか。`, a: yen(cash), key: `b${fare}-${days}` };
    const pass = Math.round((cash * rng.pick([0.7, 0.8, 0.85, 0.9, 1.1])) / 10) * 10;
    const ans = pass < cash ? `定期券のほうが${yen(cash - pass)}安い` : `切符のほうが${yen(pass - cash)}安い`;
    return { text: `片道${yen(fare)}の電車で、1か月に${days}日 職場に通います。1か月の定期券は${yen(pass)}です。切符と定期券では、どちらがいくら安いですか。`, a: ans, key: `c${fare}-${days}-${pass}`, work: 26 };
  }, { work: 18 });

  return [fukuro, keiryo, label, yarikuri, receipt, teiki];
})();
