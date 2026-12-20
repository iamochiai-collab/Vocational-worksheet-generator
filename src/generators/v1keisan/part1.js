// このファイルは tools/rika/annotate.js が content/v1keisan.js から作ったもの。直すときは content/v1keisan.js を直して作りなおす。
// 職業:仕事の場面の計算・読みとり(タイムカード・給料・給料明細・在庫・伝票とピッキング・検品・電話メモ)
// p.st … 段階(1:高等部1段階、2:高等部2段階)。p.max … むずかしさ(1〜3)
// 名前・会社名は、すべてこのアプリのために作った架空のもの
var v1keisan = (() => {
  const { figs, calc, table, LET } = RK;
  const DAYS = ["{月|つき}", "{火|ひ}", "{水|みず}", "{木|き}", "{金|きむ}"];
  const yen = (n) => `${Number(n).toLocaleString("ja-JP")}{円|えん}`;
  // 分 → 「9:30」
  const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  // 分 → 「6時間」「6時間30分」「45分」
  const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}{時間|じかん}` : "") + (m % 60 ? `${m % 60}{分|ぶん}` : m < 60 ? "0{分|ふん}" : "");
  const brk = (b) => (b ? dur(b) : "なし");
  const st = (p) => (p && p.st) || 1;

  // ===== 1日の勤務(出勤・退勤・休けい)を作る =====
  // step:時刻のきざみ(分)
  function shift(rng, step, o = {}) {
    const starts = [];
    for (let m = 8 * 60; m <= 10 * 60; m += step) starts.push(m);
    const s = rng.pick(starts);
    const lens = [];
    for (let m = (o.minLen || 3) * 60; m <= (o.maxLen || 8) * 60; m += step) lens.push(m);
    let len = rng.pick(lens);
    // 休けい:6時間をこえるときは 45分か1時間、それより短いときは なし(段階1)
    let b = 0;
    if (len > 6 * 60) b = o.b45 && rng.next() < 0.5 ? 45 : 60;
    else if (o.anyBreak && len >= 4 * 60 && rng.next() < 0.4) b = o.b45 ? rng.pick([30, 45]) : 30;
    if (len + b > 10 * 60) len = 10 * 60 - b;
    const e = s + len + b;
    return { s, e, b, work: len };
  }

  // ===== タイムカード(表を読んで、働いた時間を出す) =====
  const timecard = figs("t.timecard", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const nDays = S === 1 ? (lv === 1 ? 2 : 3) : 5;
    const step = S === 1 ? (lv <= 2 ? 60 : 30) : lv === 1 ? 30 : 15;
    const days = DAYS.slice(0, nDays).map((d) => ({ d, ...shift(rng, step, { b45: S === 2, anyBreak: S === 2 && lv >= 2 }) }));
    const rows = days.map((x) => [`${x.d}`, clock(x.s), clock(x.e), brk(x.b)]);
    const qs = [];
    const ask = S === 1 && lv === 1 ? days : rng.shuffle(days.slice()).slice(0, 2).sort((a, b) => DAYS.indexOf(a.d) - DAYS.indexOf(b.d));
    for (const x of ask) qs.push([`${x.d}{曜日|ようび}に{働|はたら}いた{時間|じかん}は、{何|なん}{時|じ}{間|あいだ}ですか。`, dur(x.work)]);
    const total = days.reduce((a, x) => a + x.work, 0);
    if (!(S === 1 && lv === 1)) qs.push([`${nDays}{日|にち}{間|かん}で、{合計|ごうけい}{何|なん}{時|じ}{間|あいだ}{働|はたら}きましたか。`, dur(total)]);
    if (S === 2 && lv >= 2) {
      const top = days.reduce((a, x) => (x.work > a.work ? x : a), days[0]);
      if (days.filter((x) => x.work === top.work).length === 1) qs.push(["いちばん{長|なが}く{働|はたら}いたのは、{何|なに}{曜日|ようび}ですか。", `${top.d}{曜日|ようび}`]);
    }
    if (S === 2 && lv === 3) {
      const wage = rng.pick([1000, 1040, 1080, 1120, 1200]);
      qs.push([`{時給|じきゅう}${yen(wage)}のとき、${nDays}{日|にち}{間|かん}の{給料|きゅうりょう}はいくらですか。`, yen(wage * total / 60)]);
    }
    return {
      fig: table(["{曜日|ようび}", "{出勤|しゅっきん}", "{退勤|たいきん}", "{休|きゅう}けい"], rows),
      text: "{下|した}のタイムカードを{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。({休|きゅう}けいの{時間|じかん}は、{働|はたら}いた{時間|じかん}に{入|はい}りません)",
      qs, key: `tc${S}${lv}` + rows.flat().join(), side: false
    };
  } })));

  // ===== 働いた時間(1問ずつ) =====
  const timecalc = calc("t.timecalc", "{次|つぎ}の{問|と}いに{答|こた}えましょう。({休|きゅう}けいの{時間|じかん}は、{働|はたら}いた{時間|じかん}に{入|はい}りません)", (rng, p) => {
    const S = st(p), lv = p.max || 1;
    const step = S === 1 ? (lv === 1 ? 60 : 30) : lv === 1 ? 30 : 15;
    const x = shift(rng, step, { b45: S === 2, anyBreak: lv >= 2 });
    const text = `${clock(x.s)}に{出勤|しゅっきん}して、${clock(x.e)}に{退勤|たいきん}しました。{休|きゅう}けいは${brk(x.b)}です。{働|はたら}いた{時間|じかん}は{何|なん}{時|じ}{間|あいだ}ですか。`;
    return { text, a: dur(x.work), key: `${clock(x.s)}-${clock(x.e)}-${x.b}` };
  }, { work: 14 });

  // ===== 給料の計算 =====
  const pay = calc("t.pay", "{次|つぎ}の{問|と}いに{答|こた}えましょう。", (rng, p) => {
    const S = st(p), lv = p.max || 1;
    const kind = S === 1 ? lv : lv + 1; // 1〜4
    if (kind === 1) {
      const w = 1000, h = rng.int(1, 10); // 10とおり(1まいに 同じ問題を 出さないので)
      return { text: `{時給|じきゅう}${yen(w)}で、${h}{時間|じかん}{働|はたら}きました。{給料|きゅうりょう}はいくらですか。`, a: yen(w * h), key: `a${h}` };
    }
    if (kind === 2) {
      const w = rng.pick([950, 1000, 1050, 1100, 1150, 1200]), h = rng.int(2, 8);
      return { text: `{時給|じきゅう}${yen(w)}で、${h}{時間|じかん}{働|はたら}きました。{給料|きゅうりょう}はいくらですか。`, a: yen(w * h), key: `b${w}-${h}` };
    }
    if (kind === 3) {
      const w = rng.pick([1000, 1050, 1100, 1200]), h = rng.int(3, 6), d = rng.int(2, 5);
      return { text: `{時給|じきゅう}${yen(w)}で、1{日|にち}${h}{時間|じかん}、${d}{日|ひ}{働|はたら}きました。{給料|きゅうりょう}は{全部|ぜんぶ}でいくらですか。`, a: yen(w * h * d), key: `c${w}-${h}-${d}` };
    }
    if (kind === 4) {
      // 交通費(1日の往復の電車代)もいっしょにもらう
      const w = rng.pick([1000, 1050, 1100, 1200]), h = rng.int(4, 7), d = rng.int(3, 5), fare = rng.pick([240, 300, 360, 420, 480, 560]);
      return { text: `{時給|じきゅう}${yen(w)}で、1{日|にち}${h}{時間|じかん}、${d}{日|ひ}{働|はたら}きました。{交通|こうつう}{費|ひ}は1{日|にち}${yen(fare)}もらえます。{給料|きゅうりょう}と{交通|こうつう}{費|ひ}をあわせて、いくらもらえますか。`, a: yen(w * h * d + fare * d), key: `d${w}-${h}-${d}-${fare}`, work: 26 };
    }
    // 30分きざみ・1か月
    if (rng.next() < 0.5) {
      const w = rng.pick([1000, 1040, 1100, 1200]), h = rng.int(3, 7);
      return { text: `{時給|じきゅう}${yen(w)}で、${h}{時間|じかん}30{分|ふん}{働|はたら}きました。{給料|きゅうりょう}はいくらですか。`, a: yen(w * h + w / 2), key: `e${w}-${h}` };
    }
    const w = rng.pick([1000, 1050, 1100]), h = rng.int(4, 7), d = rng.pick([16, 18, 20]);
    return { text: `{時給|じきゅう}${yen(w)}で、1{日|にち}${h}{時間|じかん}、1か{月|げつ}に${d}{日|ひ}{働|はたら}きました。1か{月|げつ}の{給料|きゅうりょう}はいくらですか。`, a: yen(w * h * d), key: `f${w}-${h}-${d}`, work: 26 };
  }, { work: 18 });

  // ===== 給料明細 =====
  const payslip = figs("t.payslip", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const w = rng.pick([1000, 1050, 1100, 1200]), hours = rng.pick([60, 80, 90, 100, 120]);
    const base = w * hours, fare = rng.pick([3000, 4000, 4500, 6000, 7200]);
    const r100 = (x) => Math.round(x / 100) * 100;
    const ded = [["{健康|けんこう}{保険|ほけん}{料|りょう}", r100(base * 0.05)], ["{厚生|こうせい}{年金|ねんきん}{保険|ほけん}{料|りょう}", r100(base * 0.09)], ["{雇用|こよう}{保険|ほけん}{料|りょう}", Math.round(base * 0.006 / 10) * 10], ["{所得|しょとく}{税|ぜい}", r100(base * 0.02)]].slice(0, lv + 1);
    const pays = [["{基本給|きほんきゅう}({時給|じきゅう}×{時間|じかん})", base], ["{通勤|つうきん}{手当|てあて}", fare]];
    const rows = [...pays.map(([k, v]) => ["もらうお{金|かね}", k, yen(v)]), ...ded.map(([k, v]) => ["{引|ひ}かれるお{金|かね}", k, yen(v)])];
    const sumP = base + fare, sumD = ded.reduce((a, x) => a + x[1], 0);
    const qs = [["もらうお{金|かね}の{合計|ごうけい}({総|そう}{支給|しきゅう}{額|がく})はいくらですか。", yen(sumP)], ["{引|ひ}かれるお{金|かね}の{合計|ごうけい}({控除|こうじょ}{額|がく})はいくらですか。", yen(sumD)], ["{実際|じっさい}にもらえる{金額|きんがく}({手取|てど}り)はいくらですか。", yen(sumP - sumD)]];
    if (lv >= 2) qs.unshift([`この{月|つき}に{働|はたら}いた{時間|じかん}は、{何|なん}{時|じ}{間|あいだ}ですか。({時給|じきゅう}は${yen(w)}です)`, `${hours}{時間|じかん}`]);
    return { fig: table(["", "{項目|こうもく}", "{金額|きんがく}"], rows), text: "{下|した}の{給料|きゅうりょう}{明細|めいさい}を{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。", qs, key: `ps${lv}-${w}-${hours}-${fare}`, side: false };
  } })));

  // ===== 在庫(倉庫にある数) =====
  const ITEMS = [["ボールペン", "{本|ほん}"], ["ノート", "{冊|さつ}"], ["タオル", "{枚|まい}"], ["{石|せっ}けん", "{個|こ}"], ["{軍手|ぐんて}", "{組|くみ}"], ["トイレットペーパー", "{個|こ}"], ["{紙|かみ}コップ", "{箱|はこ}"], ["ゴミぶくろ", "{箱|はこ}"]];
  const stock = figs("t.stock", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const [name, c] = rng.pick(ITEMS);
    const nDays = S === 1 ? lv : lv + 2; // 1〜5{日|にち}
    const unit = S === 1 && lv === 1 ? 5 : 1;
    let have = rng.int(S === 1 ? 4 : 6, S === 1 ? 10 : 16) * 5;
    const days = [];
    for (let i = 0; i < nDays; i++) {
      const inN = rng.next() < 0.3 && i > 0 ? 0 : rng.int(0, S === 1 ? 4 : 6) * 5 + (unit === 1 ? rng.int(0, 4) : 0);
      const outN = Math.min(have + inN, rng.int(1, S === 1 ? 5 : 8) * 5 + (unit === 1 ? rng.int(0, 4) : 0));
      days.push({ d: DAYS[i], start: have, inN, outN, end: have + inN - outN });
      have = have + inN - outN;
    }
    const rows = days.map((x, i) => [`${x.d}`, i === 0 ? `${x.start}${c}` : "{前|まえ}の{日|ひ}の のこり", `${x.inN}${c}`, `${x.outN}${c}`]);
    const qs = [];
    if (nDays === 1) {
      qs.push(["{入荷|にゅうか}したあと、{何|なに}" + c + "になりましたか。", `${days[0].start + days[0].inN}${c}`]);
      qs.push(["{出荷|しゅっか}したあとの のこりは、{何|なに}" + c + "ですか。", `${days[0].end}${c}`]);
    } else {
      for (const x of days.slice(0, Math.min(nDays, 2))) qs.push([`${x.d}{曜日|ようび}の のこりは、{何|なに}${c}ですか。`, `${x.end}${c}`]);
      if (nDays > 2) qs.push([`${days[nDays - 1].d}{曜日|ようび}の のこりは、{何|なに}${c}ですか。`, `${days[nDays - 1].end}${c}`]);
      if (S === 2) {
        const top = days.reduce((a, x) => (x.outN > a.outN ? x : a), days[0]);
        if (days.filter((x) => x.outN === top.outN).length === 1) qs.push(["{出荷|しゅっか}がいちばん{多|おお}かったのは、{何|なに}{曜日|ようび}ですか。", `${top.d}{曜日|ようび}`]);
        const sumOut = days.reduce((a, x) => a + x.outN, 0);
        if (lv === 3) qs.push([`${nDays}{日|にち}{間|かん}で、{出荷|しゅっか}した{数|かず}は{全部|ぜんぶ}で{何|なに}${c}ですか。`, `${sumOut}${c}`]);
      }
    }
    return {
      fig: table(["{曜日|ようび}", "はじめの{数|かず}", "{入荷|にゅうか}({入|はい}った{数|かず})", "{出荷|しゅっか}({出|で}た{数|かず})"], rows),
      text: `{倉庫|そうこ}の「${name}」の{数|かず}を、{表|ひょう}にしました。{表|ひょう}を{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。`,
      qs, key: `st${S}${lv}` + name + rows.flat().join(), side: false
    };
  } })));

  // ===== 伝票とピッキング =====
  const GOODS = [["ボールペン({黒|くろ})", 110], ["ボールペン({赤|あか})", 110], ["{消|け}しゴム", 80], ["のり", 120], ["はさみ", 300], ["ノート", 150], ["ふせん", 200], ["セロハンテープ", 180], ["ホチキス", 450], ["クリップ", 100], ["ガムテープ", 250], ["マーカー", 130]];
  const slip = figs("t.slip", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const nShelf = S === 1 ? 4 + lv : 6;
    const goods = rng.shuffle(GOODS.slice()).slice(0, nShelf);
    const shelves = goods.map((g, i) => ({ name: g[0], price: g[1], shelf: `${"ABC"[Math.floor(i / 4)]}-${(i % 4) + 1}`, code: `P-${100 + rng.int(1, 9) * 10 + i}` }));
    const nSlip = S === 1 ? (lv === 1 ? 2 : 3) : lv + 1;
    const order = rng.shuffle(shelves.slice()).slice(0, nSlip).map((x) => ({ ...x, n: rng.int(1, S === 1 ? 6 : 12) }));
    const qs = [];
    let fig;
    if (S === 1) {
      fig = { type: "multi", items: [table(["たな", "{品物|しなもの}"], shelves.map((x) => [x.shelf, x.name])), table(["{伝票|でんぴょう}の{品物|しなもの}", "{数|かず}"], order.map((x) => [x.name, `${x.n}{個|こ}`]))] };
      for (const x of order.slice(0, lv === 1 ? 2 : 3)) qs.push([`「${x.name}」は、どのたなにありますか。`, x.shelf]);
      qs.push([`「${order[0].name}」を、{何|なん}{個|こ}{取|と}りますか。`, `${order[0].n}{個|こ}`]);
      if (lv >= 2) qs.push(["{伝票|でんぴょう}の{品物|しなもの}を、{全部|ぜんぶ}で{何|なん}{個|こ}{取|と}りますか。", `${order.reduce((a, x) => a + x.n, 0)}{個|こ}`]);
    } else {
      fig = { type: "multi", items: [table(["{品番|ひんばん}", "{品物|しなもの}", "たな", "ねだん(1{個|こ})"], shelves.map((x) => [x.code, x.name, x.shelf, yen(x.price)])), table(["{伝票|でんぴょう}の{品番|ひんばん}", "{数|かず}"], order.map((x) => [x.code, `${x.n}{個|こ}`]))] };
      for (const x of order.slice(0, 2)) qs.push([`{品番|ひんばん}「${x.code}」の{品物|しなもの}は{何|なん}ですか。また、どのたなにありますか。`, `${x.name}・${x.shelf}`]);
      if (lv >= 2) qs.push([`{品番|ひんばん}「${order[0].code}」の{金額|きんがく}(ねだん×{数|かず})はいくらですか。`, yen(order[0].price * order[0].n)]);
      if (lv === 3) qs.push(["{伝票|でんぴょう}の{品物|しなもの}の{金額|きんがく}は、{全部|ぜんぶ}でいくらですか。", yen(order.reduce((a, x) => a + x.price * x.n, 0))]);
    }
    return { fig, text: S === 1 ? "{下|した}の2つの{表|ひょう}({上|うえ}が「たなの{表|ひょう}」、{下|した}が「{伝票|でんぴょう}」)を{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。" : "{下|した}の2つの{表|ひょう}({上|うえ}が「{品物|しなもの}の{表|ひょう}」、{下|した}が「{伝票|でんぴょう}」)を{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。", qs, key: `sl${S}${lv}` + order.map((x) => x.code + x.n).join(), side: false };
  } })));

  // ===== 検品(注文書と納品書をくらべる) =====
  const KGOODS = [["タオル", "{枚|まい}"], ["{石|せっ}けん", "{個|こ}"], ["{軍手|ぐんて}", "{組|くみ}"], ["ゴミぶくろ", "{箱|はこ}"], ["{紙|かみ}コップ", "{箱|はこ}"], ["トイレットペーパー", "{個|こ}"], ["マスク", "{箱|はこ}"], ["ぞうきん", "{枚|まい}"], ["スポンジ", "{個|こ}"], ["{洗|あらい}ざい", "{本|ほん}"]];
  const kenpin = figs("t.kenpin", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const n = S === 1 ? 3 + (lv >= 2 ? 1 : 0) : 5;
    const list = rng.shuffle(KGOODS.slice()).slice(0, n).map(([name, c]) => ({ name, c, n: rng.int(2, 12) }));
    const got = list.map((x) => ({ ...x }));
    // 数がちがう品物を1つ(足りない)
    const di = rng.int(0, n - 1), short = rng.int(1, Math.min(3, got[di].n - 1));
    got[di].n -= short;
    // 段階2の★2・3:とどいていない品物を1つ
    let miss = null;
    if (S === 2 && lv >= 2) {
      const mi = (di + 1 + rng.int(0, n - 2)) % n;
      miss = got[mi];
      got.splice(mi, 1);
    }
    const shown = rng.shuffle(got.slice());
    const qs = [[`{数|かず}がちがう{品物|しなもの}は、{何|なん}ですか。`, list[di].name], [`その{品物|しなもの}は、{何|なに}${list[di].c}{足|た}りませんか。`, `${short}${list[di].c}`]];
    if (miss) qs.push(["とどいていない{品物|しなもの}は、{何|なん}ですか。", miss.name]);
    if (S === 2 && lv === 3) qs.push(["{検品|けんぴん}で{数|かず}がちがっていたとき、まず{何|なに}をしますか。", "{上司|じょうし}に{報告|ほうこく}する"]);
    return {
      fig: { type: "multi", items: [table(["{注文|ちゅうもん}した{品物|しなもの}", "{数|かず}"], list.map((x) => [x.name, `${x.n}${x.c}`])), table(["とどいた{品物|しなもの}({納品書|のうひんしょ})", "{数|かず}"], shown.map((x) => [x.name, `${x.n}${x.c}`]))] },
      text: "{注文|ちゅうもん}した{品物|しなもの}({上|うえ}の{表|ひょう})と、とどいた{品物|しなもの}({下|した}の{表|ひょう}・{納品書|のうひんしょ})をくらべます。{次|つぎ}の{問|と}いに{答|こた}えましょう。",
      qs, key: `kp${S}${lv}` + list.map((x) => x.name + x.n).join() + shown.map((x) => x.name + x.n).join(), side: false
    };
  } })));

  // ===== 電話メモ(段階2) =====
  const FROM = [["みどり{商店|しょうてん}", "{田中|たなか}"], ["さくら{運送|うんそう}", "{山本|やまもと}"], ["ひかり{印刷|いんさつ}", "{中川|なかがわ}"], ["あおぞら{食品|しょくひん}", "{木村|きむら}"], ["こまち{工業|こうぎょう}", "{森|もり}"]];
  const TO = ["{佐藤|さとう}{課長|かちょう}", "{鈴木|すずき}{主任|しゅにん}", "{高橋|たかはし}さん", "{小林|こばやし}{係長|かかりちょう}"];
  const WHAT = [["{折|お}り{返|かえ}し{電話|でんわ}がほしい", "{折|お}り{返|かえ}し{電話|でんわ}をかける"], ["{荷物|にもつ}のとどく{時間|じかん}が、{午後|ごご}3{時|じ}におくれる", "{荷物|にもつ}がおくれることを{伝|つた}える"], ["{明日|あした}の{打|う}ち{合|あ}わせを、10{時|じ}からに{変|か}えたい", "{打|う}ち{合|あ}わせの{時間|じかん}が{変|か}わることを{伝|つた}える"], ["{注文|ちゅうもん}の{数|かず}を、20{個|こ}から30{個|こ}にふやしたい", "{注文|ちゅうもん}の{数|かず}が{変|か}わることを{伝|つた}える"], ["{見積|みつもり}{書|しょ}をファックスで{送|おく}ってほしい", "{見積|みつもり}{書|しょ}を{送|おく}る"]];
  const memo = figs("t.memo", [1, 2, 3].map((lv) => ({ lv, make: (rng) => {
    const [co, nm] = rng.pick(FROM), to = rng.pick(TO), [what, todo] = rng.pick(WHAT);
    const tel = `0${rng.int(70, 79)}-${rng.int(100, 999)}-${rng.int(1000, 9999)}`;
    const h = rng.int(9, 16), m = rng.pick([0, 10, 15, 20, 30, 40, 45, 50]);
    const rows = [["{受|う}けた{日時|にちじ}", `${rng.int(4, 12)}{月|つき}${rng.int(1, 28)}{日|ひ}　${clock(h * 60 + m)}`], ["だれあて", to], ["だれから", `${co}の${nm}さま`], ["{用件|ようけん}", what], ["{電話|でんわ}{番号|ばんごう}", tel], ["{受|う}けた{人|ひと}", "わたし"]];
    const qs = [["だれから{電話|でんわ}がありましたか。", `${co}の${nm}さま`], ["この{電話|でんわ}は、だれあてですか。", to]];
    if (lv >= 2) qs.push(["{電話|でんわ}の{用件|ようけん}は{何|なん}ですか。", what]);
    if (lv >= 2) qs.push(["{電話|でんわ}{番号|ばんごう}は{何|なん}{番|ばん}ですか。", tel]);
    if (lv === 3) qs.push([`このメモを{見|み}た${to}は、{何|なに}をすればよいですか。`, todo]);
    return { fig: table(["{電話|でんわ}メモ", ""], rows), text: "{下|した}の{電話|でんわ}メモを{見|み}て、{次|つぎ}の{問|と}いに{答|こた}えましょう。", qs, key: `mm${lv}` + co + to + what, side: false };
  } })));

  return [timecard, timecalc, pay, payslip, stock, slip, kenpin, memo];
})();
