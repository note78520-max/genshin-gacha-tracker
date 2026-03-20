import React, { useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { C, S } from '../theme';
import AdBanner from '../components/AdBanner';
import { PRATE, fmtDate, todayStr } from '../simulation';

const KEYS = [
  { l: 'AC',  c: 'ac',  span: 1 },
  { l: '±',   c: 'op',  span: 1 },
  { l: '÷',   c: 'op',  span: 1 },
  { l: '×',   c: 'op',  span: 1 },
  { l: '7',   c: 'num', span: 1 },
  { l: '8',   c: 'num', span: 1 },
  { l: '9',   c: 'num', span: 1 },
  { l: '－',  c: 'op',  span: 1 },
  { l: '4',   c: 'num', span: 1 },
  { l: '5',   c: 'num', span: 1 },
  { l: '6',   c: 'num', span: 1 },
  { l: '＋',  c: 'op',  span: 1 },
  { l: '1',   c: 'num', span: 1 },
  { l: '2',   c: 'num', span: 1 },
  { l: '3',   c: 'num', span: 1 },
  { l: '＝',  c: 'eq',  span: 1 },
  { l: '0',   c: 'num', span: 2 },
  { l: '.',   c: 'num', span: 1 },
  { l: '⌫',  c: 'bk',  span: 1 },
];

export default function CalcScreen({ state, update, showConfirm, showToast }) {
  const { dailyRecords, calcExpr, calcResult, calcHasResult, calcRecallUsed, calcRecallType } = state;

  const lastRec = useMemo(() => {
    const dates = Object.keys(dailyRecords).sort().reverse();
    for (const d of dates) {
      const r = dailyRecords[d];
      if (r && (r.primogems > 0 || r.fates > 0)) return { date: d, ...r };
    }
    return null;
  }, [dailyRecords]);

  const lP = lastRec?.primogems || 0, lF = lastRec?.fates || 0;
  const tP = state.primogems, tF = state.fates;

  const append = v => {
    if (calcHasResult) update({ calcExpr: String(calcResult ?? '') + v, calcResult: null, calcHasResult: false });
    else update({ calcExpr: calcExpr + v });
  };
  const backspace = () => {
    if (calcHasResult) { update({ calcExpr: '', calcResult: null, calcHasResult: false }); return; }
    update({ calcExpr: calcExpr.slice(0, -1) });
  };
  const clear = () => update({ calcExpr: '', calcResult: null, calcHasResult: false, calcRecallUsed: false, calcRecallType: null });
  const evaluate = () => {
    if (!calcExpr) return;
    try {
      // eslint-disable-next-line no-new-func
      const res = new Function('"use strict"; return (' + calcExpr.replace(/×/g, '*').replace(/÷/g, '/') + ')')();
      if (typeof res === 'number' && isFinite(res))
        update({ calcResult: Math.round(res * 10000) / 10000, calcHasResult: true });
    } catch {
      update({ calcResult: null, calcHasResult: true });
    }
  };
  const toggleSign = () => {
    if (calcHasResult && calcResult !== null) { update({ calcResult: -calcResult }); return; }
    if (!calcExpr) return;
    calcExpr.startsWith('-') ? update({ calcExpr: calcExpr.slice(1) }) : update({ calcExpr: '-' + calcExpr });
  };
  const recall = (val, type) => {
    if (calcRecallUsed) { showToast('呼び出しは1計算式に1回のみです'); return; }
    const v = String(val);
    if (calcHasResult) update({ calcExpr: String(calcResult ?? '') + v, calcResult: null, calcHasResult: false, calcRecallUsed: true, calcRecallType: type });
    else update({ calcExpr: calcExpr + v, calcRecallUsed: true, calcRecallType: type });
  };

  const handleKey = k => {
    if (k.l === 'AC') return clear();
    if (k.l === '±') return toggleSign();
    if (k.l === '＝') return evaluate();
    if (k.l === '⌫') return backspace();
    if (k.l === '÷') return append('÷');
    if (k.l === '×') return append('×');
    if (k.l === '－') return append('-');
    if (k.l === '＋') return append('+');
    append(k.l);
  };

  const canRecord = calcRecallUsed && calcHasResult && calcResult !== null;
  const handleCalRecord = () => {
    if (!canRecord) { showToast('呼び出し機能を使用してください！'); return; }
    const r = Math.round(calcResult || 0);
    const cumP = Math.max(0, Object.values(dailyRecords).reduce((a, x) => a + (x.primogems || 0), 0));
    const cumF = Math.max(0, Object.values(dailyRecords).reduce((a, x) => a + (x.fates || 0), 0));
    const lbl = calcRecallType === 'primo' ? `💎 原石: ${r.toLocaleString()}` : `✨ 紡がれた運命: ${r}`;
    showConfirm('カレンダーへ追加しますか？', lbl, () => {
      const td = todayStr(), ex = dailyRecords[td] || { primogems: 0, fates: 0 };
      const next = { ...dailyRecords };
      if (calcRecallType === 'primo') {
        let d = r; if (d < 0) d = -Math.min(-d, cumP);
        next[td] = { ...ex, primogems: (ex.primogems || 0) + d };
      } else {
        let d = r; if (d < 0) d = -Math.min(-d, cumF);
        next[td] = { ...ex, fates: (ex.fates || 0) + d };
      }
      update({ dailyRecords: next }); showToast('カレンダーへ記録しました');
    });
  };

  const dispRes = calcHasResult ? (calcResult === null ? 'エラー' : calcResult.toLocaleString()) : null;
  const resColor = calcResult === null ? C.t : calcResult < 0 ? C.red : calcResult > 0 ? C.green : C.t;

  const RecallBlock = ({ title, primo, fate, sfx }) => (
    <View style={[s.clr, sfx === 'tracker' && { borderColor: C.bord }]}>
      <Text style={s.clrt}>{title}</Text>
      <View style={{ flexDirection: 'row', gap: 5, marginBottom: 5 }}>
        {[
          { lbl: '💎 原石', val: primo.toLocaleString(), clr: C.blue },
          { lbl: '✨ 運命', val: String(fate), clr: C.purple },
          { lbl: '🎯 換算', val: String(Math.floor(primo / PRATE) + fate), clr: C.gl },
        ].map(({ lbl, val, clr }) => (
          <View key={lbl} style={s.clri}>
            <Text style={s.clril}>{lbl}</Text>
            <Text style={[s.clriv, { color: clr }]}>{val}</Text>
          </View>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 5 }}>
        <TouchableOpacity style={[s.rclBtn, (calcRecallUsed || (sfx === 'last' && !lastRec)) && s.rclBtnDis]}
          disabled={calcRecallUsed || (sfx === 'last' && !lastRec)}
          onPress={() => recall(primo, 'primo')}>
          <Text style={[s.rclBtnTxt, (calcRecallUsed || (sfx === 'last' && !lastRec)) && { color: C.t3 }]}>
            原石 ({primo.toLocaleString()})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={[s.rclBtn, (calcRecallUsed || (sfx === 'last' && !lastRec)) && s.rclBtnDis]}
          disabled={calcRecallUsed || (sfx === 'last' && !lastRec)}
          onPress={() => recall(fate, 'fate')}>
          <Text style={[s.rclBtnTxt, (calcRecallUsed || (sfx === 'last' && !lastRec)) && { color: C.t3 }]}>
            運命 ({fate})
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="always">
      <AdBanner />
      <RecallBlock title={`前回カレンダー記録${lastRec ? ` (${fmtDate(lastRec.date)})` : ' (未記録)'}`}
        primo={lP} fate={lF} sfx="last" />
      <RecallBlock title="現在のトラッカー記録" primo={tP} fate={tF} sfx="tracker" />

      {calcRecallUsed && (
        <Text style={{ textAlign: 'center', fontSize: 11, color: C.t3, marginBottom: 8, fontFamily: 'NotoSansJP_400Regular' }}>
          {calcRecallType === 'primo' ? '💎 原石' : '✨ 紡がれた運命'}を呼び出し中 ／ AC でリセット
        </Text>
      )}

      {/* DISPLAY */}
      <View style={s.cdisp}>
        <Text style={s.cexpr} numberOfLines={2}>{calcHasResult ? calcExpr : (calcExpr || '0')}</Text>
        {calcHasResult && <Text style={[s.cres, { color: resColor }]}>{dispRes}</Text>}
        {!calcHasResult && calcExpr && <Text style={[s.cexpr, { fontSize: 12, marginTop: 3 }]}>{calcExpr}</Text>}
      </View>

      {/* KEYPAD */}
      <View style={s.ckeys}>
        {KEYS.map((k, i) => (
          <TouchableOpacity key={i}
            style={[s.ck,
              k.c === 'num' && s.ckNum,
              k.c === 'op' && s.ckOp,
              k.c === 'eq' && s.ckEq,
              k.c === 'ac' && s.ckAc,
              k.c === 'bk' && s.ckBk,
              k.span === 2 && { flex: 2 },
            ]}
            onPress={() => handleKey(k)}>
            <Text style={[s.ckTxt,
              k.c === 'op' && { color: C.gl },
              k.c === 'eq' && { color: C.bg, fontWeight: '700' },
              k.c === 'ac' && { color: C.red },
            ]}>{k.l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={[s.c2calBtn, !canRecord && s.c2calBtnDim]} onPress={handleCalRecord}>
        <Text style={[s.c2calBtnTxt, !canRecord && { color: C.t3 }]}>📅 計算結果をカレンダーへ記録</Text>
      </TouchableOpacity>

      <AdBanner style={{ marginTop: 4 }} />
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },
  content: { padding: 11 },
  clr: { backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bor, borderRadius: 10, padding: 10, marginBottom: 10 },
  clrt: { fontSize: 10, letterSpacing: 1, color: C.t3, marginBottom: 8, fontFamily: 'NotoSansJP_400Regular' },
  clrrow: { flexDirection: 'row', gap: 5, marginBottom: 5 },
  clri: { flex: 1, backgroundColor: C.bgc2, borderRadius: 7, padding: 7, alignItems: 'center' },
  clril: { fontSize: 9, color: C.t3, marginBottom: 3, fontFamily: 'NotoSansJP_400Regular' },
  clriv: { fontSize: 13, fontWeight: '700', fontFamily: 'NotoSansJP_700Bold' },
  rclBtn: { flex: 1, paddingVertical: 5, borderRadius: 7, borderWidth: 1, borderColor: C.gd, backgroundColor: 'rgba(200,168,75,0.08)', alignItems: 'center' },
  rclBtnDis: { borderColor: C.bord, backgroundColor: 'transparent' },
  rclBtnTxt: { fontSize: 10, color: C.gl, fontFamily: 'NotoSansJP_400Regular' },
  cdisp: {
    backgroundColor: 'rgba(0,0,0,0.4)', borderWidth: 1, borderColor: C.bord,
    borderRadius: 11, padding: 12, marginBottom: 9, minHeight: 74, justifyContent: 'flex-end',
  },
  cexpr: { fontSize: 13, color: C.t2, textAlign: 'right', fontFamily: 'NotoSansJP_400Regular' },
  cres: { fontSize: 30, fontWeight: '700', textAlign: 'right', fontFamily: 'NotoSansJP_700Bold' },
  ckeys: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  ck: {
    flex: 1, height: 54, borderRadius: 9, alignItems: 'center', justifyContent: 'center',
    minWidth: '20%',
  },
  ckNum: { backgroundColor: C.bgc2, borderWidth: 1, borderColor: C.bord },
  ckOp: { backgroundColor: 'rgba(200,168,75,0.14)', borderWidth: 1, borderColor: C.gd },
  ckEq: { backgroundColor: C.gd },
  ckAc: { backgroundColor: 'rgba(241,87,87,0.14)', borderWidth: 1, borderColor: 'rgba(248,113,113,0.28)' },
  ckBk: { backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord },
  ckTxt: { fontSize: 17, color: C.t, fontFamily: 'NotoSansJP_400Regular' },
  c2calBtn: {
    borderRadius: 9, borderWidth: 1, borderColor: C.gd,
    backgroundColor: 'rgba(200,168,75,0.1)', padding: 11, alignItems: 'center', marginBottom: 11,
  },
  c2calBtnDim: { borderColor: C.bord, backgroundColor: 'transparent' },
  c2calBtnTxt: { fontSize: 13, color: C.gl, fontFamily: 'NotoSansJP_400Regular' },
});
