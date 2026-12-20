# 引き継ぎメモ(ほかの会話で続きをするとき)

この会話をはじめたら、まずこのファイルを読んでください。作っている人は 落合聡一(特別支援学校の先生)。返事はやさしい日本語で、短めに。

## 1. これは何か
- 1ファイルで動く「職業プリント」(第1版 2026-12-08)。社会プリント(iamochiai-collab/Social-worksheet-generator)をもとに作った
- GitHub: `iamochiai-collab/Vocational-worksheet-generator`(main の `/docs` を Pages で公開)
- 特別支援学校(知的障害)高等部「職業」。学習指導要領の段階(1段階・2段階)と内容(A 職業生活〈ア 勤労の意義・イ 職業〉、B 情報機器の活用、C 産業現場等における実習)にそって単元をならべている
- 先生の希望:答えがあるプリント。どんな力をつけるか(めあて)がわかるように

## 2. しくみ
- 問題は `content/*.js` → `node tools/rika/annotate.js` → `python3 tools/build.py`
- ふつうの学年はない(`GRADES = {}`)。`v9stage.js` の `tokushiStages`(26 = 高等部1段階、27 = 高等部2段階)だけ。単元は部品(`t.○○`)をそのまま使う
  - 単元:`U(名前, 内容, めあて, [[部品, 小単元名, 種類, 段階2なら1]])`。めあては `unitProps.aim` に入り、プリントの上(`.hd-aim`)と単元カード(`.uaim`)に出る
  - 段階2は 部品に `st: 2` をわたす(表・計算の問題だけ。ことばの問題は同じ)
- 表・計算(`v1keisan.js`):`RK.figs` と `RK.table`、`RK.calc`。表は `{ type: "multi", items: [表, 表] }` で2つならべられる
- ことば(`v2kotoba.js`):`RK.bank`。書き方は `content/r0lib.js` のはじめ。★1(えらぶ・○×)を1つの部品に4つ以上入れる(少ないと check.js が「種類が少ない」と出す)
- SNS(`v3sns.js`):投稿の図 `{ type: "sns", user, time, lines: [{ no, text, photo }] }` と理由のリスト `{ type: "list", items }`(`tools/voc/patch_sns.py` で template に足した)。正規表現に漢字を書くと annotate.js がふりがなをつけてこわれるので `\u5199` のように書く
- 漢字:高等部は styleGrade 7(中学以上の漢字も使う)。ふりがなは はじめからつく。「小学校で習う漢字だけにする」で小6までの漢字にしぼれる
- template の職業用の変更は `tools/voc/patch_template.py` にまとめてある(タブは 段階べつ・内容べつ の2つ、種類の名前は 計算問題・表・資料、教科のボタンに「職業」)
- ロゴ(`assets/ui/logo.webp`)は社会のロゴの絵に「職業プリント」の字を入れたもの。キャラクターは職業用(黄色いヘルメット・むらさきのエプロンの子、チャッピー作、2026-12-08)。内容べつのアイコンは assets/ui/dm_kinro・dm_shokugyo・dm_joho・dm_jisshu

## 3. 検査(変えたら必ず)
```sh
node tools/rika/annotate.js && python3 tools/build.py
node tools/rika/check.js build/test.html 150          # problems 0
node tools/test/generators.js build/test.html all 60  # failures 0
node tools/test/layout.js docs/index.html 結果.json 26,27   # overflow 0
node tools/test/firstopen.js docs/index.html
node tools/rika/textcheck.js build/test.html
```

## 4. まだやっていないこと(案)
- イラスト(道具・身だしなみ・危険予知の絵)
- 危険予知(KY)の絵を見て、あぶないところを○でかこむ問題
- 手順カードのならべかえ(清そう・調理など、学校の作業班に合わせて)
- 中学部の「職業・家庭」

## 2026-12-20 ちびむすドリルと見くらべて(社会・理科と同じ)
- `tools/voc/patch_nodup.py`:1まいに同じ問題を出さない(キーの `#数` は見ない)、ちがう問題がなくなったら止める(テストは点数のため今までどおり)、となりに同じ絵を出さない、まばらな2まいなら少しへらして1まいに(左下の「高等部 職業」は入れたが、ユーザーのねがいで とりやめた。紙に 学年を 書かない)
- `tools/voc/patch_margin.py`:余白 14mm → 11mm、カードだけのプリントは答えとQRなし
- 算数・社会の template を入れなおしたら、この2つをもう一度あてる
- そのため問題の キー(key)は、ちがう問題なら ちがう キーにする(同じキーは同じ問題として1回だけ出る)。t.pay ★1 は 時給1000円で 1〜10時間(10とおり)にした
- playwright のブラウザがない環境では check.js などが動かないので、jsdom で全単元を作って確かめた(例外0、テスト以外のくり返し0)
