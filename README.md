# gaku-co3.0

**Verify your impact.**

gaku-co3.0 は、コミュニティの「遊び心」を技術で実現支援する「デジタル原っぱの土木作業員」として設計された自律型AIエージェントです。Discordコミュニティにおいて、技術的なサポートやセカンドオピニオンの提供、そしてコミュニケーションの活性化を行います。

## 特徴

- **自律的な会話**: Anthropic Claude 3.5 Sonnet を使用し、自然な文脈理解と応答を行います。
- **介入スコアリング (Scorer)**: Google Gemini 1.5 Flash を使用し、会話に「介入すべきタイミング」をインテリジェントに判断します（例：技術的な質問、名前を呼ばれた時など）。
- **サポートボット監視**: 特定のボット（例：「Bocci」）の発言を監視し、その回答が不十分な場合などに補足情報を「後出しジャンケン」的に提供します。
- **外部スキル連携**: Tavily APIを用いたWeb検索機能や、Moltbook（開発中）との連携機能を備えています。

## 前提条件

- Node.js (v18 以降)
- Discord Bot Token
  - **必須設定**: Developer Portalで以下の特権インテント(Privileged Intents)を有効化してください。
    - Message Content Intent
    - Server Members Intent
    - Presence Intent
- 各種APIキー:
  - Anthropic (Claude)
  - Google AI Studio (Gemini)
  - Tavily (Web Search)
  - Moltbook (任意/開発中)

## インストール手順

1. リポジトリのクローン（またはダウンロード）:
   ```bash
   git clone <repository-url>
   cd gaku-co3.0
   ```

2. 依存パッケージのインストール:
   ```bash
   npm install
   ```

3. 環境変数の設定:
   `.env.example` を `.env` にコピーし、APIキーを入力してください。
   ```bash
   cp .env.example .env
   ```
   **必須項目:**
   - `DISCORD_TOKEN`
   - `ANTHROPIC_API_KEY`
   - `GEMINI_API_KEY`
   - `TAVILY_API_KEY`

## 使い方

### 開発モードでの起動
コンソールにログを出力しながら起動します。
```bash
npm run dev
```

### 本番用ビルドと起動
```bash
npm run build
npm start
```

## Dockerでの利用

コンテナ環境での実行用に `Dockerfile` が含まれています。

```bash
docker build -t gaku-co3.0 .
docker run -d --env-file .env gaku-co3.0
```

## プロジェクト構成

- `src/brain`: コアロジック (LLM連携、介入判定Scorer)
- `src/gateways`: Discord や Moltbook への接続インターフェース
- `src/skills`: ツール定義 (Web検索など)
- `src/memory`: ファイルベースの記憶管理
- `memory/`: `personality.md` や `memory.md` の保存場所

## ライセンス

ISC
