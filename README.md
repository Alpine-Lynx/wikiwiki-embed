# WIKIWIKI コメント・リンクプレビューBot

DiscordへWIKIWIKI / zawazawaの**個別コメントURL**を貼ると、コメント本文を自動取得して埋め込み表示します。

```text
https://z.wikiwiki.jp/example-board/topic/123/456
```

上記はURL形式を示す架空の例です。

表示するものは本文、投稿日時、元コメントへのリンク、本文内の画像（存在する場合）だけです。投稿者名、投稿者ハッシュ、返信元は表示しません。

## 動作

- URLを含むメッセージを自動検出
- Botがそのメッセージへ埋め込みで返信
- 1メッセージにつき最大4コメント
- 同じURLは5分間キャッシュ
- Bot自身や他Botのメッセージは無視
- トピックURLだけでは反応せず、末尾にコメント番号があるURLだけ展開

## Discord Botを作る

1. [Discord Developer Portal](https://discord.com/developers/applications)で **New Application**
2. 左側の **Bot** を開く
3. **Reset Token** を押し、表示されたTokenを安全な場所へ控える
4. 同じ画面の **Privileged Gateway Intents** で **Message Content Intent** をON
5. 左側の **OAuth2 → URL Generator** を開く
6. Scopesは `bot`、Bot Permissionsは次を選ぶ
   - View Channels
   - Send Messages
   - Embed Links
   - Read Message History
   - Add Reactions
7. 生成されたURLから自分のDiscordサーバーへBotを追加

Bot Tokenはパスワードと同じです。GitHubへ書いたり、他人へ送ったりしないでください。

## Northflankへ無料で常駐させる

Northflankの無料SandboxはAlways-onで、Renderのようなスリープがありません。GASからのKeep-Aliveも不要です。

### 1. GitHubへアップロード

1. GitHubで新しい**非公開リポジトリ**を作る
2. このフォルダ内のファイルをすべてアップロードする
3. `.env` が存在する場合は絶対にアップロードしない

### 2. Northflankで起動

1. [Northflank](https://app.northflank.com/)へGitHubアカウントで登録
2. **Create new project** → **Create service** → **Combined service**
3. GitHubのリポジトリを選ぶ
4. Build optionsで **Dockerfile** を選ぶ（パスは `/Dockerfile`）
5. Planは無料の **nf-compute-10** / Sandboxを選ぶ
6. **Environment variables / Secrets**へ次を追加

   | Key | Value |
   |---|---|
   | `BOT_TOKEN` | Discord Developer Portalで取得したToken |

7. Portに `8080`、プロトコルにHTTPを指定
8. Deployする

ログに次の2行が出れば成功です。

```text
Health server listening on 8080
Discord connected as Bot名
```

Discord上でもBotがオンラインになり、個別コメントURLを貼ると自動展開します。

## PC上で先に試す（任意）

[Node.js LTS](https://nodejs.org/)を入れて `start-local.bat` を開き、Bot Tokenを貼ってください。Tokenはローカルの`.env`だけに保存されます。

## トラブル対処

- **Botがオンラインにならない** — NorthflankのSecret名が正確に `BOT_TOKEN` か確認
- **URLを貼っても反応しない** — Message Content IntentがONか確認して再起動
- **⚠️リアクションだけ付く** — WIKIWIKI側の一時エラー、削除済みコメント、またはBotの権限不足。Northflankのログを確認
- **埋め込みが表示されない** — Embed Links権限を確認
- **Tokenを漏らした** — Discord Developer Portalで直ちにReset Tokenし、NorthflankのSecretも更新

## 開発

```bash
npm install
npm test
npm run typecheck
npm run build
```

実際の公開ページで疎通を確認する場合だけ、`LIVE_TEST=1` と `LIVE_COMMENT_URL`（確認用の個別コメントURL）を環境変数に設定して `npm test` を実行してください。

## ライセンス

[MIT](LICENSE)
