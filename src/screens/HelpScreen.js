import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform,
} from 'react-native';
import { C, S } from '../theme';
import AdBanner from '../components/AdBanner';
import Constants from 'expo-constants';

const API_KEY = Constants.expoConfig?.extra?.claudeApiKey || '';

const FAQ = [
  ['目標値はどこで設定しますか？', '期待値タブの逆算ボタン、またはカレンダータブ下部の手動入力から設定できます。'],
  ['掴みし明光とは？', '3回連続すり抜け後、次のすり抜けを自動でPUに変換するシステムです（Ver5.0実装）。'],
];

export default function HelpScreen() {
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);
  const [sent, setSent] = useState(false);

  const handleSend = async () => {
    if (!text.trim()) return;
    setSending(true); setResult(null);
    try {
      const res = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 800,
          messages: [{
            role: 'user',
            content: `あなたはアプリ開発者のアシスタントです。以下のフィードバックを解析してください。\n\n1. 分類：バグ報告 / 改善要求 / 質問 / その他\n2. 概要（1文）\n3. 対応優先度：高・中・低\n4. 推奨対応（具体的に）\n\nフィードバック:\n${text}`,
          }],
        }),
      });
      const data = await res.json();
      const txt = data.content?.map(c => c.text || '').join('\n') || '解析完了';
      setResult(txt); setSent(true); setText('');
    } catch {
      setResult('送信エラーが発生しました。');
    } finally {
      setSending(false);
    }
  };

  const getCat = t => {
    if (!t) return null;
    if (t.includes('バグ')) return { cls: 'bug', lbl: '🐛 バグ報告' };
    if (t.includes('改善')) return { cls: 'req', lbl: '💡 改善要求' };
    if (t.includes('質問')) return { cls: 'other', lbl: '❓ 質問' };
    return { cls: 'other', lbl: '📝 フィードバック' };
  };
  const cat = getCat(result);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.scroll} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <AdBanner />

        {/* HEADER */}
        <View style={s.hdr}>
          <Text style={s.title}>ヘルプ & フィードバック</Text>
          <Text style={s.sub}>バグ報告・改善要求・ご意見をお送りください</Text>
        </View>

        {/* SUCCESS MESSAGE */}
        {sent && !sending && (
          <View style={s.successBox}>
            <Text style={s.successTxt}>ご意見・ご要望ありがとうございます。</Text>
          </View>
        )}

        {/* AI RESULT */}
        {result && (
          <View style={s.resultBox}>
            {cat && (
              <Text style={[s.catBadge,
                cat.cls === 'bug' && { backgroundColor: 'rgba(248,113,113,0.15)', color: C.red },
                cat.cls === 'req' && { backgroundColor: 'rgba(109,157,232,0.15)', color: C.blue },
                cat.cls === 'other' && { backgroundColor: 'rgba(200,168,75,0.12)', color: C.gold },
              ]}>{cat.lbl}</Text>
            )}
            <Text style={s.resultTxt}>{result}</Text>
          </View>
        )}

        {/* INPUT */}
        <TextInput
          style={s.textarea}
          multiline
          numberOfLines={5}
          placeholder={'バグの内容や改善の要望を詳しく教えてください...\n例）カレンダーの〇〇ボタンを押すと…\n例）〇〇の機能を追加してほしい'}
          placeholderTextColor={C.t3}
          value={text}
          onChangeText={setText}
          textAlignVertical="top"
        />

        <Text style={s.privacyNote}>個人情報は含めないようにしてください</Text>

        <TouchableOpacity style={[S.btnPrimary, (!text.trim() || sending) && { opacity: 0.45 }]}
          onPress={handleSend} disabled={!text.trim() || sending}>
          {sending
            ? <ActivityIndicator color={C.bg} />
            : <Text style={S.btnPrimaryTxt}>送信する</Text>
          }
        </TouchableOpacity>

        {/* FAQ */}
        <View style={s.faqBox}>
          <Text style={s.faqTitle}>よくある質問</Text>
          {FAQ.map(([q, a], i) => (
            <View key={i} style={[s.faqItem, i < FAQ.length - 1 && { marginBottom: 10 }]}>
              <Text style={s.faqQ}>Q. {q}</Text>
              <Text style={s.faqA}>A. {a}</Text>
            </View>
          ))}
        </View>

        <AdBanner />
        <View style={{ height: 20 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },
  content: { padding: 11 },
  hdr: { alignItems: 'center', paddingVertical: 16, marginBottom: 4 },
  title: { fontFamily: 'NotoSerifJP_600SemiBold', fontSize: 16, color: C.gl, letterSpacing: 1, marginBottom: 4 },
  sub: { fontSize: 11, color: C.t3, lineHeight: 18, fontFamily: 'NotoSansJP_400Regular' },
  successBox: {
    backgroundColor: 'rgba(74,222,128,0.08)', borderWidth: 1,
    borderColor: 'rgba(74,222,128,0.2)', borderRadius: 9,
    padding: 10, marginBottom: 11, alignItems: 'center',
  },
  successTxt: { fontSize: 12, color: C.green, fontFamily: 'NotoSansJP_400Regular' },
  resultBox: {
    backgroundColor: C.bgc2, borderWidth: 1, borderColor: C.bord,
    borderRadius: 9, padding: 12, marginBottom: 11,
  },
  catBadge: {
    fontSize: 10, fontWeight: '700', paddingVertical: 3, paddingHorizontal: 9,
    borderRadius: 5, marginBottom: 8, alignSelf: 'flex-start',
    fontFamily: 'NotoSansJP_700Bold',
  },
  resultTxt: { fontSize: 11, color: C.t2, lineHeight: 20, fontFamily: 'NotoSansJP_400Regular' },
  textarea: {
    backgroundColor: 'rgba(0,0,0,0.35)', borderWidth: 1, borderColor: C.bord,
    borderRadius: 9, padding: 11, fontSize: 13, color: C.t,
    minHeight: 120, fontFamily: 'NotoSansJP_400Regular', marginBottom: 6,
  },
  privacyNote: {
    fontSize: 10, color: C.t3, textAlign: 'center', marginBottom: 10,
    fontFamily: 'NotoSansJP_400Regular',
  },
  faqBox: {
    backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord,
    borderRadius: 9, padding: 11, marginBottom: 11,
  },
  faqTitle: { fontSize: 10, color: C.t3, letterSpacing: 1, marginBottom: 7, fontFamily: 'NotoSansJP_400Regular' },
  faqItem: {},
  faqQ: { fontSize: 11, color: C.t, fontWeight: '700', marginBottom: 3, fontFamily: 'NotoSansJP_700Bold' },
  faqA: { fontSize: 11, color: C.t2, lineHeight: 18, fontFamily: 'NotoSansJP_400Regular' },
});
