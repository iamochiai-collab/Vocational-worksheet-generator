# ちびむすドリルと 見くらべて(2026-12-20 その2):
#  1) 紙の まわりの 余白を 14mm → 11mm(ちびむすは 9〜10mm。字の 大きさは そのままで、書く ところと 図を すこし 広く)
#  2) 切って つかう カードだけの プリントには、答えの ページと 答えの QRコードを つけない(答えが ないので)
# 算数の template を 入れなおしたら もう一度 あてる:  python3 tools/<教科>/patch_margin.py
import pathlib, sys
p = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'src/template.html')
s = p.read_text(encoding='utf-8')
def R(a, b, n=1):
    global s
    if b in s:
        return
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)
R('  --margin: 14mm;\n', '  --margin: 11mm;\n')
R('''  function sheetHtml(sheet, { policy, withAnswers, gradeLabel, hints = false, answerMode = "key", trace = false, ansQr = false }) {
''', '''  function sheetHtml(sheet, { policy, withAnswers, gradeLabel, hints = false, answerMode = "key", trace = false, ansQr = false }) {
    // 切って つかう カードだけの プリントは、答えの ページと QRコードを つけない
    if (sheet.sections.length && sheet.sections.every((s) => s.problems.every((p) => p.cards))) {
      withAnswers = false;
      ansQr = "";
    }
''')
p.write_text(s, encoding='utf-8')
print('ok', p)
