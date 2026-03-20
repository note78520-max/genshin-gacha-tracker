# リリースまでの完全手順書

## 現在のプロジェクト構成

```
gachatracker/
├── App.js                    ← ルートコンポーネント（ナビゲーション・状態管理）
├── app.json                  ← Expo設定（要：AdMob ID・Bundle ID記入）
├── eas.json                  ← EAS Build設定（要：Apple情報記入）
├── package.json              ← 依存パッケージ
├── babel.config.js
├── src/
│   ├── theme.js              ← 色・共通スタイル
│   ├── storage.js            ← AsyncStorage永続化
│   ├── simulation.js         ← ガチャ計算・日付ユーティリティ
│   ├── components/
│   │   ├── AdBanner.js       ← AdMob バナー広告
│   │   ├── ConfirmModal.js   ← 確認ダイアログ
│   │   └── Toast.js          ← トースト通知
│   └── screens/
│       ├── RecordScreen.js   ← 記録タブ
│       ├── CalendarScreen.js ← カレンダータブ
│       ├── EVScreen.js       ← 期待値タブ
│       ├── CalcScreen.js     ← 電卓タブ
│       └── HelpScreen.js     ← ヘルプタブ
└── assets/
    ├── icon.svg              ← アイコン元データ（SVG）
    ├── icon.png              ← 1024×1024（要：SVGから生成）
    ├── adaptive-icon.png     ← 1024×1024（Android用）
    ├── splash.svg            ← スプラッシュ元データ
    ├── splash.png            ← 1284×2778
    └── generate_assets.py   ← PNG生成スクリプト
```

---

## STEP 0：事前準備（必須アカウント）

| 必要なもの | 費用 | URL |
|-----------|------|-----|
| Apple Developer Program | $99/年 | https://developer.apple.com/programs/ |
| Google Play Developerアカウント | $25（一回） | https://play.google.com/console/ |
| Expoアカウント | 無料 | https://expo.dev/ |
| AdMob登録済み（完了） | 無料 | https://admob.google.com/ |

---

## STEP 1：Node.js・Expoのインストール

```bash
# Node.js 20+ をインストール（未インストールの場合）
# https://nodejs.org/ からLTS版をダウンロード

# EAS CLI インストール
npm install -g eas-cli

# Expoアカウントでログイン
eas login
```

---

## STEP 2：プロジェクトセットアップ

```bash
# プロジェクトディレクトリへ移動
cd gachatracker

# 依存パッケージをインストール
npm install

# EASプロジェクトを初期化（初回のみ）
eas init
# → 表示されるProject IDをapp.json の extra.eas.projectId に記入
```

---

## STEP 3：AdMob IDを設定

AdMobの管理画面から以下のIDを取得して `app.json` に記入：

```json
"plugins": [
  ["react-native-google-mobile-ads", {
    "androidAppId": "ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX",  ← Android App ID
    "iosAppId":     "ca-app-pub-XXXXXXXXXXXXXXXX~XXXXXXXXXX"   ← iOS App ID
  }]
],
"extra": {
  "admob": {
    "iosBannerAdUnitId":          "ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX",
    "androidBannerAdUnitId":      "ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX",
    "iosInterstitialAdUnitId":    "ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX",
    "androidInterstitialAdUnitId":"ca-app-pub-XXXXXXXXXXXXXXXX/XXXXXXXXXX"
  },
  "claudeApiKey": "sk-ant-XXXXXXXX"  ← Anthropic APIキー
}
```

### ⚠️ セキュリティ注意
`claudeApiKey` を本番アプリに直接埋め込むのはリスクがあります。
以下のいずれかを推奨：
1. EAS Secrets に保存：`eas secret:create --name CLAUDE_API_KEY --value "sk-ant-..."`
2. フィードバック機能をサーバーレス関数（Cloudflare Workers等）経由にする

---

## STEP 4：Bundle IDを設定

`app.json` のBundle IDを自分のドメインに変更：

```json
"ios": {
  "bundleIdentifier": "com.あなたの名前.genshingachatracker"
},
"android": {
  "package": "com.あなたの名前.genshingachatracker"
}
```

---

## STEP 5：アイコン・スプラッシュのPNG生成

```bash
# macOSの場合（Homebrewが必要）
brew install librsvg
rsvg-convert -w 1024 -h 1024 -o assets/icon.png assets/icon.svg
rsvg-convert -w 1024 -h 1024 -o assets/adaptive-icon.png assets/icon.svg
rsvg-convert -w 1284 -h 2778 -o assets/splash.png assets/splash.svg

# または他AIでアイコン画像を生成して assets/icon.png に配置
# （Midjourney/DALL-E 3/Adobe Fireflyで生成 → 1024x1024 PNGで保存）
```

---

## STEP 6：ローカル動作確認

```bash
# Expo Go アプリ（スマホにインストール）でテスト
npx expo start

# QRコードをスキャン → アプリが起動することを確認
# 全タブの動作・広告表示（テスト広告）・データ保存を確認
```

---

## STEP 7：EAS Buildでビルド

### Androidビルド（Google Play用AAB）
```bash
eas build --platform android --profile production
# → ビルド完了後、.aab ファイルがダウンロード可能になる
# → EASダッシュボード（expo.dev）でも確認可能
```

### iOSビルド（App Store用IPA）
```bash
eas build --platform ios --profile production
# → Apple Developer証明書をEASが自動管理（初回はApple ID入力が必要）
# → .ipa ファイルが生成される
```

### 両プラットフォーム同時ビルド
```bash
eas build --platform all --profile production
```

---

## STEP 8：Google Playへ提出

1. [Google Play Console](https://play.google.com/console/) にログイン
2. 「アプリを作成」→アプリ名・言語・種別を入力
3. ストアの掲載情報を入力（docs/store-listing.md 参照）
4. 「コンテンツのレーティング」を完了（全年齢対象）
5. プライバシーポリシーURLを設定（docs/privacy-policy.html をホスティング）
6. スクリーンショット・アイコンをアップロード
7. リリース → 「製品版」→ AABファイルをアップロード
8. 「審査に送信」

**審査期間：通常1〜3日**

---

## STEP 9：App Storeへ提出

1. [App Store Connect](https://appstoreconnect.apple.com/) にログイン
2. 「マイApp」→「＋」→「新規App」
3. プラットフォーム：iOS、バンドルID選択
4. アプリ情報を入力（docs/store-listing.md 参照）
5. スクリーンショットをアップロード（6.9インチ必須）
6. プライバシーポリシーURLを設定
7. ビルドを選択（EASでビルドしたもの）
8. 「審査へ提出」

```bash
# EASからApp Store Connectへ直接提出する場合
eas submit --platform ios
```

**審査期間：通常1〜2日（初回は1週間かかる場合あり）**

---

## STEP 10：AdMob審査対応

アプリがストアで公開後：
1. AdMob管理画面でアプリを「公開済み」に更新
2. アプリIDをApp Store / Google Playのストアリンクと紐付け
3. 広告ポリシー審査が完了すると本番広告が表示開始（数日〜1週間）

---

## よくあるエラーと対処法

| エラー | 対処 |
|--------|------|
| `eas build` で証明書エラー | `eas credentials` で証明書を再設定 |
| AdMob広告が表示されない | TestIDs確認、本番IDに切り替え確認 |
| AsyncStorageが動かない | `expo-modules-core` のバージョン確認 |
| フォントが表示されない | `expo-font` のバージョン確認、`useFonts` の戻り値確認 |
| iOS審査リジェクト | トラッキング許可の説明文が不十分→ `infoPlist` の `NSUserTrackingUsageDescription` を充実させる |

---

## 進行不能となる箇所（人間対応が必要）

以下は自動化できず、手動対応が必要です：

1. **Apple Developer Program 登録**：クレジットカード決済・本人確認が必要
2. **Google Play Console 登録**：クレジットカード決済が必要
3. **AdMob App IDの取得**：既に登録済みとのこと → IDを app.json に記入
4. **アイコン画像の最終確認・差し替え**：現在はSVGのみ、PNGへの変換が必要
5. **スクリーンショット撮影**：実機またはシミュレーターが必要
6. **Apple ID / Apple Team IDの入力**：eas.json に記入が必要
7. **プライバシーポリシーのホスティング**：docs/privacy-policy.html をWebに公開

---

## 次にやること（優先順）

- [ ] 1. `npm install` でパッケージインストール
- [ ] 2. AdMob IDをapp.jsonに記入
- [ ] 3. Bundle IDを自分のものに変更
- [ ] 4. アイコンPNGを生成/差し替え
- [ ] 5. `npx expo start` でローカルテスト
- [ ] 6. `eas build --platform android` でAndroidビルド
- [ ] 7. Google Playに提出
- [ ] 8. `eas build --platform ios` でiOSビルド
- [ ] 9. App Storeに提出
