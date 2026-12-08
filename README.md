# 職業プリント

特別支援学校(知的障害)高等部の「職業」で使う学習プリントを作る 1 ファイルの Web アプリです。
「算数プリント」「社会プリント」(Math- / Social-worksheet-generator)と同じしくみ・同じ見た目で作っています。

- 公開ページ(予定): https://iamochiai-collab.github.io/Vocational-worksheet-generator/
- 作った人: 落合聡一

## できること

- **段階**: 高等部1段階・2段階(学習指導要領の段階)
- **内容べつ**: A 職業生活(ア 勤労の意義・イ 職業)、B 情報機器の活用、C 産業現場等における実習 ごとに見られる
- **めあて**: プリントの上に、生徒が読む「めあて」(つけたい力)が出る。メニューの単元カードにも出る
- **種類**: 基本問題(えらぶ・○×・穴うめ・ならべかえ・書く)、表・資料(タイムカード・給料明細・在庫表・伝票・納品書・電話メモ)、計算問題、練習プリント、まとめテスト(100点)
- **難易度** ★1〜3、**答えのページ**(オレンジで書きこむ形)、**ふりがな**(はじめからつく)、**小学校で習う漢字だけにする**、**まとめて作る**(印刷・PDF・JPG)
- 数字は毎回かわるので、何枚でも作れる。人の名前・会社名はすべて架空のもの

## 入っている単元

- **高等部1段階**(14単元): 働くことの意味、あいさつと言葉づかい、報告・連絡・相談、道具と安全・衛生、働いた時間(タイムカード)、給料の計算、在庫の計算、伝票とピッキング、検品、作業の数・計量・照合、給料のやりくり、健康管理と余暇、情報機器と情報モラル(SNSの投稿を見直す・SNSにのせてよいかチェック)、実習の準備とふりかえり
- **高等部2段階**(15単元): 働くことの意義と役割、ビジネスマナーと電話応対、報告・連絡・相談と電話メモ、安全・衛生と作業の効率、勤務時間の計算(1週間)、給料と給料明細、在庫管理、伝票・ピッキング・検品(品番・金額・納品書)、作業の数・計量・照合(±の決まり)、給料のやりくりと通勤(予定と実際・定期券)、いろいろな職業、働く人のきまりと相談先、健康管理と余暇、情報機器と情報モラル、産業現場等における実習

## フォルダ

- `content/*.js` … 問題のもと(ふつうの日本語で書く)。ここを直す
  - `r0lib.js` … 共通の道具 `RK`(社会プリントと同じもの)
  - `v1keisan.js` … 表・計算の問題(タイムカード・給料・給料明細・在庫・伝票・検品・電話メモ)。`p.st` が段階(1・2)
  - `v2kotoba.js` … ことばの問題(勤労の意義・言葉づかい・電話・報連相・安全と衛生・健康と余暇・情報モラル・実習・職業・働く人のきまり)
  - `v3sns.js` … SNSの投稿の下書きを見直す問題(図は template の `fig.type === "sns"`)と、のせてよいかのチェック
  - `v4jitsuyo.js` … 本物に近い場面:袋づめ・計量記録表・ラベルの照合・やりくり表・レシート・定期券(図は template の `receipt`・`labels`)
  - `v9stage.js` … 段階と単元(内容・めあて)
- `tools/rika/annotate.js` … content に ふりがな `{漢字|かな}` をつけて `src/generators/<名前>/part1.js` に書き出す。読みのまちがいは `tools/rika/yomi.txt` で直す
- `src/template.html` … アプリ本体(社会プリントのものを `tools/voc/patch_template.py` で職業用にしたもの)
- `tools/build.py` … 1 ファイルにまとめて `docs/index.html`(公開用)と `build/test.html`(検査用)を作る

## 作りなおしと検査

```sh
npm install                          # はじめの1回(ふりがな用の kuromoji、playwright)
node tools/rika/annotate.js          # content → src/generators(ふりがなつけ)
python3 tools/build.py               # docs/index.html を作る
node tools/rika/check.js build/test.html 150              # 答えの検査
node tools/test/generators.js build/test.html all 60      # 問題の数・エラー
node tools/test/layout.js docs/index.html 結果.json 26,27   # はみ出し・番号のずれ
node tools/test/firstopen.js docs/index.html
node tools/rika/render.js build/test.html s26-05 figure normal 2 1 out/a-   # 画像にして目で見る
```

## ライセンス

プログラムは MIT ライセンスです(LICENSE)。`assets/chara/`(キャラクター)、`assets/pic/`(イラスト)、`assets/icon/`(アイコン・共有画像)、`assets/ui/` は MIT の外です。
