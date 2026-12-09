# 5HN800 Instruction Server

独自指示コードを受け取り、データ部分を `5HN800{...}` の形にして返す Node.js HTTP API です。

## 変換仕様

入力:

```text
<1jkk8hh{HELLO123}55hn>
```

出力:

```text
5HN800{HELLO123}
```

## ローカルで起動

Node.js 18 以上が必要です。

```bash
npm start
```

既定ポートは `8000` です。`PORT` 環境変数が設定されていれば、そのポートを使用します。

## API

`POST /decode`

リクエストヘッダー:

```text
Content-Type: application/json
```

リクエスト本文:

```json
{
  "code": "<1jkk8hh{HELLO123}55hn>"
}
```

成功レスポンス:

```json
{
  "ok": true,
  "output": "5HN800{HELLO123}"
}
```

不正な指示コードは HTTP `422`、JSONとして不正な本文は HTTP `400` を返します。

## 稼働確認

- `GET /` : サービス情報
- `GET /health` : `{"status":"ok"}`

## GitHubについて

このフォルダーをGitHubリポジトリのルートにアップロードできます。
**GitHubはソースコードを保存する場所であり、GitHub PagesだけではNode.jsサーバーは実行できません。**
公開APIとして動かす場合は、GitHubにアップロードした後、Node.js対応のホスティングサービス（例: Render）にリポジトリを接続してください。

### Renderでの設定例

- Runtime: Node
- Build Command: `npm install`
- Start Command: `npm start`

Renderが割り当てる `PORT` 環境変数を自動的に使用します。
