// 職業:仕事の場面の計算・読みとり(タイムカード・給料・給料明細・在庫・伝票とピッキング・検品・電話メモ)
// p.st … 段階(1:高等部1段階、2:高等部2段階)。p.max … むずかしさ(1〜3)
// 名前・会社名は、すべてこのアプリのために作った架空のもの
var v1keisan = (() => {
  const { figs, calc, table, LET } = RK;
  const DAYS = ["月", "火", "水", "木", "金"];
  const yen = (n) => `${Number(n).toLocaleString("ja-JP")}円`;
  // 分 → 「9:30」
  const clock = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
  // 分 → 「6時間」「6時間30分」「45分」
  const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)}時間` : "") + (m % 60 ? `${m % 60}分` : m < 60 ? "0分" : "");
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
    for (const x of ask) qs.push([`${x.d}曜日に働いた時間は、何時間ですか。`, dur(x.work)]);
    const total = days.reduce((a, x) => a + x.work, 0);
    if (!(S === 1 && lv === 1)) qs.push([`${nDays}日間で、合計何時間働きましたか。`, dur(total)]);
    if (S === 2 && lv >= 2) {
      const top = days.reduce((a, x) => (x.work > a.work ? x : a), days[0]);
      if (days.filter((x) => x.work === top.work).length === 1) qs.push(["いちばん長く働いたのは、何曜日ですか。", `${top.d}曜日`]);
    }
    if (S === 2 && lv === 3) {
      const wage = rng.pick([1000, 1040, 1080, 1120, 1200]);
      qs.push([`時給${yen(wage)}のとき、${nDays}日間の給料はいくらですか。`, yen(wage * total / 60)]);
    }
    return {
      fig: table(["曜日", "出勤", "退勤", "休けい"], rows),
      text: "下のタイムカードを見て、次の問いに答えましょう。(休けいの時間は、働いた時間に入りません)",
      qs, key: `tc${S}${lv}` + rows.flat().join(), side: false
    };
  } })));

  // ===== 働いた時間(1問ずつ) =====
  const timecalc = calc("t.timecalc", "次の問いに答えましょう。(休けいの時間は、働いた時間に入りません)", (rng, p) => {
    const S = st(p), lv = p.max || 1;
    const step = S === 1 ? (lv === 1 ? 60 : 30) : lv === 1 ? 30 : 15;
    const x = shift(rng, step, { b45: S === 2, anyBreak: lv >= 2 });
    const text = `${clock(x.s)}に出勤して、${clock(x.e)}に退勤しました。休けいは${brk(x.b)}です。働いた時間は何時間ですか。`;
    return { text, a: dur(x.work), key: `${clock(x.s)}-${clock(x.e)}-${x.b}` };
  }, { work: 14 });

  // ===== 給料の計算 =====
  const pay = calc("t.pay", "次の問いに答えましょう。", (rng, p) => {
    const S = st(p), lv = p.max || 1;
    const kind = S === 1 ? lv : lv + 1; // 1〜4
    if (kind === 1) {
      const w = 1000, h = rng.int(1, 10); // 10とおり(1まいに 同じ問題を 出さないので)
      return { text: `時給${yen(w)}で、${h}時間働きました。給料はいくらですか。`, a: yen(w * h), key: `a${h}` };
    }
    if (kind === 2) {
      const w = rng.pick([950, 1000, 1050, 1100, 1150, 1200]), h = rng.int(2, 8);
      return { text: `時給${yen(w)}で、${h}時間働きました。給料はいくらですか。`, a: yen(w * h), key: `b${w}-${h}` };
    }
    if (kind === 3) {
      const w = rng.pick([1000, 1050, 1100, 1200]), h = rng.int(3, 6), d = rng.int(2, 5);
      return { text: `時給${yen(w)}で、1日${h}時間、${d}日働きました。給料は全部でいくらですか。`, a: yen(w * h * d), key: `c${w}-${h}-${d}` };
    }
    if (kind === 4) {
      // 交通費(1日の往復の電車代)もいっしょにもらう
      const w = rng.pick([1000, 1050, 1100, 1200]), h = rng.int(4, 7), d = rng.int(3, 5), fare = rng.pick([240, 300, 360, 420, 480, 560]);
      return { text: `時給${yen(w)}で、1日${h}時間、${d}日働きました。交通費は1日${yen(fare)}もらえます。給料と交通費をあわせて、いくらもらえますか。`, a: yen(w * h * d + fare * d), key: `d${w}-${h}-${d}-${fare}`, work: 26 };
    }
    // 30分きざみ・1か月
    if (rng.next() < 0.5) {
      const w = rng.pick([1000, 1040, 1100, 1200]), h = rng.int(3, 7);
      return { text: `時給${yen(w)}で、${h}時間30分働きました。給料はいくらですか。`, a: yen(w * h + w / 2), key: `e${w}-${h}` };
    }
    const w = rng.pick([1000, 1050, 1100]), h = rng.int(4, 7), d = rng.pick([16, 18, 20]);
    return { text: `時給${yen(w)}で、1日${h}時間、1か月に${d}日働きました。1か月の給料はいくらですか。`, a: yen(w * h * d), key: `f${w}-${h}-${d}`, work: 26 };
  }, { work: 18 });

  // ===== 給料明細 =====
  const payslip = figs("t.payslip", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const w = rng.pick([1000, 1050, 1100, 1200]), hours = rng.pick([60, 80, 90, 100, 120]);
    const base = w * hours, fare = rng.pick([3000, 4000, 4500, 6000, 7200]);
    const r100 = (x) => Math.round(x / 100) * 100;
    const ded = [["健康保険料", r100(base * 0.05)], ["厚生年金保険料", r100(base * 0.09)], ["雇用保険料", Math.round(base * 0.006 / 10) * 10], ["所得税", r100(base * 0.02)]].slice(0, lv + 1);
    const pays = [["基本給(時給×時間)", base], ["通勤手当", fare]];
    const rows = [...pays.map(([k, v]) => ["もらうお金", k, yen(v)]), ...ded.map(([k, v]) => ["引かれるお金", k, yen(v)])];
    const sumP = base + fare, sumD = ded.reduce((a, x) => a + x[1], 0);
    const qs = [["もらうお金の合計(総支給額)はいくらですか。", yen(sumP)], ["引かれるお金の合計(控除額)はいくらですか。", yen(sumD)], ["実際にもらえる金額(手取り)はいくらですか。", yen(sumP - sumD)]];
    if (lv >= 2) qs.unshift([`この月に働いた時間は、何時間ですか。(時給は${yen(w)}です)`, `${hours}時間`]);
    return { fig: table(["", "項目", "金額"], rows), text: "下の給料明細を見て、次の問いに答えましょう。", qs, key: `ps${lv}-${w}-${hours}-${fare}`, side: false };
  } })));

  // ===== 在庫(倉庫にある数) =====
  const ITEMS = [["ボールペン", "本"], ["ノート", "冊"], ["タオル", "枚"], ["石けん", "個"], ["軍手", "組"], ["トイレットペーパー", "個"], ["紙コップ", "箱"], ["ゴミぶくろ", "箱"]];
  const stock = figs("t.stock", [1, 2, 3].map((lv) => ({ lv, make: (rng, p) => {
    const S = st(p);
    const [name, c] = rng.pick(ITEMS);
    const nDays = S === 1 ? lv : lv + 2; // 1〜5日
    const unit = S === 1 && lv === 1 ? 5 : 1;
    let have = rng.int(S === 1 ? 4 : 6, S === 1 ? 10 : 16) * 5;
    const days = [];
    for (let i = 0; i < nDays; i++) {
      const inN = rng.next() < 0.3 && i > 0 ? 0 : rng.int(0, S === 1 ? 4 : 6) * 5 + (unit === 1 ? rng.int(0, 4) : 0);
      const outN = Math.min(have + inN, rng.int(1, S === 1 ? 5 : 8) * 5 + (unit === 1 ? rng.int(0, 4) : 0));
      days.push({ d: DAYS[i], start: have, inN, outN, end: have + inN - outN });
      have = have + inN - outN;
    }
    const rows = days.map((x, i) => [`${x.d}`, i === 0 ? `${x.start}${c}` : "前の日の のこり", `${x.inN}${c}`, `${x.outN}${c}`]);
    const qs = [];
    if (nDays === 1) {
      qs.push(["入荷したあと、何" + c + "になりましたか。", `${days[0].start + days[0].inN}${c}`]);
      qs.push(["出荷したあとの のこりは、何" + c + "ですか。", `${days[0].end}${c}`]);
    } else {
      for (const x of days.slice(0, Math.min(nDays, 2))) qs.push([`${x.d}曜日の のこりは、何${c}ですか。`, `${x.end}${c}`]);
      if (nDays > 2) qs.push([`${days[nDays - 1].d}曜日の のこりは、何${c}ですか。`, `${days[nDays - 1].end}${c}`]);
      if (S === 2) {
        const top = days.reduce((a, x) => (x.outN > a.outN ? x : a), days[0]);
        if (days.filter((x) => x.outN === top.outN).length === 1) qs.push(["出荷がいちばん多かったのは、何曜日ですか。", `${top.d}曜日`]);
        const sumOut = days.reduce((a, x) => a + x.outN, 0);
        if (lv === 3) qs.push([`${nDays}日間で、出荷した数は全部で何${c}ですか。`, `${sumOut}${c}`]);
      }
    }
    return {
      fig: table(["曜日", "はじめの数", "入荷(入った数)", "出荷(出た数)"], rows),
      text: `倉庫の「${name}」の数を、表にしました。表を見て、次の問いに答えましょう。`,
      qs, key: `st${S}${lv}` + name + rows.flat().join(), side: false
    };
  } })));

  // ===== 伝票とピッキング =====
  const GOODS = [["ボールペン(黒)", 110], ["ボールペン(赤)", 110], ["消しゴム", 80], ["のり", 120], ["はさみ", 300], ["ノート", 150], ["ふせん", 200], ["セロハンテープ", 180], ["ホチキス", 450], ["クリップ", 100], ["ガムテープ", 250], ["マーカー", 130]];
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
      fig = { type: "multi", items: [table(["たな", "品物"], shelves.map((x) => [x.shelf, x.name])), table(["伝票の品物", "数"], order.map((x) => [x.name, `${x.n}個`]))] };
      for (const x of order.slice(0, lv === 1 ? 2 : 3)) qs.push([`「${x.name}」は、どのたなにありますか。`, x.shelf]);
      qs.push([`「${order[0].name}」を、何個取りますか。`, `${order[0].n}個`]);
      if (lv >= 2) qs.push(["伝票の品物を、全部で何個取りますか。", `${order.reduce((a, x) => a + x.n, 0)}個`]);
    } else {
      fig = { type: "multi", items: [table(["品番", "品物", "たな", "ねだん(1個)"], shelves.map((x) => [x.code, x.name, x.shelf, yen(x.price)])), table(["伝票の品番", "数"], order.map((x) => [x.code, `${x.n}個`]))] };
      for (const x of order.slice(0, 2)) qs.push([`品番「${x.code}」の品物は何ですか。また、どのたなにありますか。`, `${x.name}・${x.shelf}`]);
      if (lv >= 2) qs.push([`品番「${order[0].code}」の金額(ねだん×数)はいくらですか。`, yen(order[0].price * order[0].n)]);
      if (lv === 3) qs.push(["伝票の品物の金額は、全部でいくらですか。", yen(order.reduce((a, x) => a + x.price * x.n, 0))]);
    }
    return { fig, text: S === 1 ? "下の2つの表(上が「たなの表」、下が「伝票」)を見て、次の問いに答えましょう。" : "下の2つの表(上が「品物の表」、下が「伝票」)を見て、次の問いに答えましょう。", qs, key: `sl${S}${lv}` + order.map((x) => x.code + x.n).join(), side: false };
  } })));

  // ===== 検品(注文書と納品書をくらべる) =====
  const KGOODS = [["タオル", "枚"], ["石けん", "個"], ["軍手", "組"], ["ゴミぶくろ", "箱"], ["紙コップ", "箱"], ["トイレットペーパー", "個"], ["マスク", "箱"], ["ぞうきん", "枚"], ["スポンジ", "個"], ["洗ざい", "本"]];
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
    const qs = [[`数がちがう品物は、何ですか。`, list[di].name], [`その品物は、何${list[di].c}足りませんか。`, `${short}${list[di].c}`]];
    if (miss) qs.push(["とどいていない品物は、何ですか。", miss.name]);
    if (S === 2 && lv === 3) qs.push(["検品で数がちがっていたとき、まず何をしますか。", "上司に報告する"]);
    return {
      fig: { type: "multi", items: [table(["注文した品物", "数"], list.map((x) => [x.name, `${x.n}${x.c}`])), table(["とどいた品物(納品書)", "数"], shown.map((x) => [x.name, `${x.n}${x.c}`]))] },
      text: "注文した品物(上の表)と、とどいた品物(下の表・納品書)をくらべます。次の問いに答えましょう。",
      qs, key: `kp${S}${lv}` + list.map((x) => x.name + x.n).join() + shown.map((x) => x.name + x.n).join(), side: false
    };
  } })));

  // ===== 電話メモ(段階2) =====
  const FROM = [["みどり商店", "田中"], ["さくら運送", "山本"], ["ひかり印刷", "中川"], ["あおぞら食品", "木村"], ["こまち工業", "森"]];
  const TO = ["佐藤課長", "鈴木主任", "高橋さん", "小林係長"];
  const WHAT = [["折り返し電話がほしい", "折り返し電話をかける"], ["荷物のとどく時間が、午後3時におくれる", "荷物がおくれることを伝える"], ["明日の打ち合わせを、10時からに変えたい", "打ち合わせの時間が変わることを伝える"], ["注文の数を、20個から30個にふやしたい", "注文の数が変わることを伝える"], ["見積書をファックスで送ってほしい", "見積書を送る"]];
  const memo = figs("t.memo", [1, 2, 3].map((lv) => ({ lv, make: (rng) => {
    const [co, nm] = rng.pick(FROM), to = rng.pick(TO), [what, todo] = rng.pick(WHAT);
    const tel = `0${rng.int(70, 79)}-${rng.int(100, 999)}-${rng.int(1000, 9999)}`;
    const h = rng.int(9, 16), m = rng.pick([0, 10, 15, 20, 30, 40, 45, 50]);
    const rows = [["受けた日時", `${rng.int(4, 12)}月${rng.int(1, 28)}日　${clock(h * 60 + m)}`], ["だれあて", to], ["だれから", `${co}の${nm}さま`], ["用件", what], ["電話番号", tel], ["受けた人", "わたし"]];
    const qs = [["だれから電話がありましたか。", `${co}の${nm}さま`], ["この電話は、だれあてですか。", to]];
    if (lv >= 2) qs.push(["電話の用件は何ですか。", what]);
    if (lv >= 2) qs.push(["電話番号は何番ですか。", tel]);
    if (lv === 3) qs.push([`このメモを見た${to}は、何をすればよいですか。`, todo]);
    return { fig: table(["電話メモ", ""], rows), text: "下の電話メモを見て、次の問いに答えましょう。", qs, key: `mm${lv}` + co + to + what, side: false };
  } })));

  return [timecard, timecalc, pay, payslip, stock, slip, kenpin, memo];
})();
