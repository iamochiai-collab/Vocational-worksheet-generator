# ちびむすドリルと見くらべて(2026-12-20):
#  1) 1まいの プリントに 同じ問題を 2回 出さない(もとの問題が同じなら 同じとみなす。#の あとの 数は 見ない)
#     なくなったら そこで 止める(小単元だけの プリントと テストは、いままでどおり となりどうしを さけて くり返す)
#  2)「下が あいたら ふやす」は、あたらしい 問題が ふえなく なったら 止める
#  3) 同じ 絵が となりに つづくときは、はじめの 1つだけ
#  5) 数が へった ときは、すこし へらして 1まいに おさまるなら そうする
#  4) プリントの 下(左)に 学部と 教科(れい:高等部 職業)。段階(1段階・2段階)は 書かない
# 算数の template を 入れなおしたら もう一度 あてる:  python3 tools/<教科>/patch_nodup.py
import pathlib, sys
p = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'src/template.html')
s = p.read_text(encoding='utf-8')
def R(a, b, n=1):
    global s
    if b in s:
        return
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)
R('''    const used = /* @__PURE__ */ new Set();
    const usedSoft = /* @__PURE__ */ new Set();''', '''    const used = /* @__PURE__ */ new Set();
    // 同じ問題かどうかは、もとの問題で みる(「#1」のような くり返しの 番号は 見ない)
    const baseKey = (k) => String(k).replace(/#\\d+$/, "");
    const usedSoft = /* @__PURE__ */ new Set();''')
R('''          const cand = gen2.generate(rng, p, { index: start + i, from });
          if (used.has(cand.key)) continue;''', '''          const cand = gen2.generate(rng, p, { index: start + i, from });
          if (used.has(baseKey(cand.key))) continue;''')
R('''        if (!pr && subTopic) for (let t2 = 0; t2 < 40 && !pr; t2++) {''', '''        // (テストも 点数を そろえるため おなじ)
        if (!pr && (subTopic || kind === "test")) for (let t2 = 0; t2 < 40 && !pr; t2++) {''')
R('''        if (!pr) throw new Error(`「${topic.label}」で重複しない問題がこれ以上作れません。問題数を減らしてください。`);
        used.add(pr.key);''', '''        // ちがう 問題が もう ないときは、同じ 問題を くり返さずに そこで 止める
        if (!pr && (out.length || sections.length)) break;
        if (!pr) throw new Error(`「${topic.label}」で重複しない問題がこれ以上作れません。問題数を減らしてください。`);
        used.add(baseKey(pr.key));''')
R('''            if (used.has(cand.key)) continue;
            pr = { ...cand, topic: tp.label, generator: gen2.id, points: null };
          }
          if (!pr) break;
          used.add(pr.key);''', '''            if (used.has(baseKey(cand.key))) continue;
            pr = { ...cand, topic: tp.label, generator: gen2.id, points: null };
          }
          if (!pr) break;
          used.add(baseKey(pr.key));''')
R('''    if (kind === "yoji") sections.sort((a, b) => (b.problems[0]?.example ? 1 : 0) - (a.problems[0]?.example ? 1 : 0));
    let no2 = 0;''', '''    if (kind === "yoji") sections.sort((a, b) => (b.problems[0]?.example ? 1 : 0) - (a.problems[0]?.example ? 1 : 0));
    // 問題が 1つも ない まとまりは けす(ちがう 問題が なくなって 止めたとき)
    for (let i = sections.length - 1; i >= 0; i--) if (!sections[i].problems.length) sections.splice(i, 1);
    // 同じ 絵が となりに つづくときは、はじめの 1つだけ(絵が ならびすぎないように)
    {
      let prevPic = null;
      for (const s of sections) for (const p of s.problems) {
        const pk = p.pic ? String(p.pic) : null;
        if (pk && pk === prevPic) delete p.pic;
        prevPic = pk;
      }
    }
    let no2 = 0;''')
R('''      totalPoints: kind === "test" ? total : null,
      problemCount: sections.reduce((a, s) => a + s.problems.length, 0)
    };''', '''      totalPoints: kind === "test" ? total : null,
      // プリントの 下に 書く 学部と 教科(段階は 書かない)
      subLabel: gradeData.stage ? (gradeData.part ? `${gradeData.part} 職業` : "職業") : String(gradeData.note || "").replace(/\\{([^{}|]+)\\|[^{}]*\\}/g, "$1"),
      problemCount: sections.reduce((a, s) => a + s.problems.length, 0)
    };''')
# 下が あいたら ふやす:問題が ふえなく なったら 止める(2か所)
R('''          try {
            sh = buildSheet({ ...spec, count: c });
          } catch (e) {
            break;
          }
          const r = m(sh);
          if (r.pages !== cur.pages) break;''', '''          try {
            sh = buildSheet({ ...spec, count: c });
          } catch (e) {
            break;
          }
          if ((sh.problemCount || 0) <= (sheet.problemCount || 0)) break;
          const r = m(sh);
          if (r.pages !== cur.pages) break;''')
R('''        sh = buildSheet({ ...spec, count: c });
        if (spec.gradeData?.fill) sh.fill = true;
      } catch (e) {
        break;
      }
      const r = m(sh);''', '''        sh = buildSheet({ ...spec, count: c });
        if (spec.gradeData?.fill) sh.fill = true;
      } catch (e) {
        break;
      }
      if ((sh.problemCount || 0) <= (sheet.problemCount || 0)) break;
      const r = m(sh);''')
R('''    const footer = `<footer class="sheet-footer">''', '''    const footer = `<footer class="sheet-footer">${sheet.subLabel ? `<span class="ft-sub">${esc2(sheet.subLabel)}</span>` : ""}''')
R('''.sheet-footer .ft-qr {''', '''.sheet-footer .ft-sub { color: #888; letter-spacing: 0.5pt; margin-right: 3mm; }
.sheet-footer .ft-qr {''')
# 5) ちがう 問題が なくなって 数が へったとき、1〜3問 へらすと ページが へるなら へらす(まばらな 2まいより 1まいに)
R('''        let cur = m(sheet);
        const step = spec.kind === "drill" ? 2 : 1;
        for (let c = spec.count + step, t = 0; cur.fill < 0.85 && t < 10; c += step, t++) {''', '''        let cur = m(sheet);
        // ちがう 問題が なくなって 数が へった ときは、1〜3問 へらして ページが へるなら へらす(まばらな 2まいより 1まいに)
        if (cur.pages > 1 && (sheet.problemCount || 0) < spec.count) {
          for (let c = (sheet.problemCount || 0) - 1, t = 0; c >= 1 && t < 3; c--, t++) {
            let sh;
            try {
              sh = buildSheet({ ...spec, count: c });
            } catch (e) {
              break;
            }
            const r = m(sh);
            if (r.pages < cur.pages) {
              sheet = sh;
              cur = r;
              break;
            }
          }
        }
        const step = spec.kind === "drill" ? 2 : 1;
        for (let c = spec.count + step, t = 0; cur.fill < 0.85 && t < 10; c += step, t++) {''')
p.write_text(s, encoding='utf-8')
print('ok', p)
