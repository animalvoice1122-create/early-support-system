子どもの心と動物の命を守る｜Cloudflare Pages版
================================================

■ ZIPの中身
- public/                 公開サイト本体（HTML/CSS/JavaScript）
- functions/api/submit.js 署名・意見の保存API（Cloudflare Pages Functions）
- schema.sql              D1データベースのテーブル定義
- wrangler.toml           Cloudflare設定（D1のIDは要設定）

■ 公開前に必要な設定
このサイトは静的ページだけでは署名・意見を保存できないため、Cloudflare Pages Functions + D1を使用します。

1. ZIPを解凍し、GitHubリポジトリにフォルダ内のファイルをアップロードします。
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git からリポジトリを接続します。
3. Framework preset は None、Build command は空欄、Build output directory は public にします。
4. Cloudflare Dashboard → Storage & databases → D1 → Create database で
   データベース名「early-support-signatures」を作成します。
5. D1の Console で、このZIP内の schema.sql の内容を実行します。
6. Pagesプロジェクトの Settings → Functions → D1 database bindings で、
   Variable name を SIGNATURES、D1 database を作成したDBに設定します。
   ※wrangler.tomlを使う場合は database_id を実際のD1 IDに置き換えてください。
7. 再デプロイします。公開URLの末尾に /api/submit を開いて {"count":0} のような応答が返ればAPI接続確認の目安です。

■ 署名・意見の保存
- 回答はD1の submissions テーブルに保存されます。
- 公開ページに表示するのは賛同・意見の総件数のみです。
- 氏名・メールアドレス・意見本文などの個別回答を公開する機能はありません。
- 管理者が内容を確認する場合は、Cloudflare DashboardのD1 Consoleから管理してください。
  例：SELECT id, stance, display_name, prefecture, areas, opinion, created_at FROM submissions ORDER BY id DESC;
- メールアドレスは任意入力です。回答者への返信・案内に使う場合は、利用目的と保管期間をサイト上に明記してください。

■ 省庁へのメールアクション
各省庁のカードに「要望文をコピー」と「公式窓口を開く」を用意しています。
コピーした要望文を各省庁の公式フォームに貼り付けて送信する方式です。
このサイトがユーザーに代わってメールを自動送信する仕組みではありません。
公式窓口のURL・受付方法は公開直前に必ず各省庁の公式サイトで確認してください。

■ 公開前に必ず確認すること
- 個別事件の表現・名称・事実関係・出典を確認してください。現状の事例欄は問題提起のための短い説明であり、事件の詳細を断定する記載にはしていません。
- 個人情報の利用目的、管理者の連絡先、保管期間、削除依頼の方法を明記してください。
- 署名の公開範囲、集計結果の公表方法、未成年者の回答を受け付けるかを決めてください。
- D1のデータは個人情報を含む可能性があるため、管理画面や認証情報を第三者に共有しないでください。
- 迷惑投稿対策として、公開後はCloudflare Turnstile等の導入も検討してください。

■ 注意
このZIPはCloudflare Pages向けの初期実装です。CloudflareアカウントでのD1作成・紐付け・デプロイ操作はサイト管理者が行う必要があります。
