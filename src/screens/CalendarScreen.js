import React, { useState, useMemo, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet,
} from 'react-native';
import { C, S } from '../theme';
import AdBanner from '../components/AdBanner';
import { dateStr, todayStr, fmtDate, PRATE } from '../simulation';

const MONTHS = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
const DAYS = ['日','月','火','水','木','金','土'];

export default function CalendarScreen({ state, update, showConfirm, showToast }) {
  const { calYear, calMonth, dailyRecords, selDate,
    calTargetCharP, calTargetWpnP, calTargetManualP, calTgtFateConv } = state;
  const today = todayStr();

  const [pAmtP, setPAmtP] = useState(0);
  const [pAmtF, setPAmtF] = useState(0);
  const [pMode, setPMode] = useState('add');
  const [tgtInp, setTgtInp] = useState('');

  const rawCumP = useMemo(() =>
    Object.values(dailyRecords).reduce((a, r) => a + (r.primogems || 0), 0), [dailyRecords]);
  const rawCumF = useMemo(() =>
    Object.values(dailyRecords).reduce((a, r) => a + (r.fates || 0), 0), [dailyRecords]);
  const cumP = Math.max(0, rawCumP), cumF = Math.max(0, rawCumF);

  const prefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}`;
  const rawMonthP = useMemo(() =>
    Object.entries(dailyRecords).filter(([k]) => k.startsWith(prefix))
      .reduce((a, [, r]) => a + (r.primogems || 0), 0), [dailyRecords, prefix]);
  const rawMonthF = useMemo(() =>
    Object.entries(dailyRecords).filter(([k]) => k.startsWith(prefix))
      .reduce((a, [, r]) => a + (r.fates || 0), 0), [dailyRecords, prefix]);
  const monthP = rawCumP < 0 ? 0 : rawMonthP;
  const monthF = rawCumF < 0 ? 0 : rawMonthF;

  const cumTotal = cumP + (calTgtFateConv ? cumF * PRATE : 0);
  const dispTarget = calTargetManualP > 0 ? calTargetManualP : (calTargetCharP + calTargetWpnP);
  const tgtProgress = dispTarget > 0 ? Math.min(1, cumTotal / dispTarget) : 0;
  const remaining = dispTarget > 0 ? Math.max(0, dispTarget - cumTotal) : 0;

  useEffect(() => {
    if (selDate) { setPAmtP(0); setPAmtF(0); setPMode('add'); }
  }, [selDate]);

  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDOW = new Date(calYear, calMonth, 1).getDay();
  const cells = [];
  for (let i = 0; i < firstDOW; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getDStr = d => dateStr(calYear, calMonth, d);
  const isNextDis = () => {
    const td = new Date(today), nd = new Date(calYear, calMonth + 1, 1);
    return nd > td && nd.getMonth() !== td.getMonth();
  };
  const prevM = () => calMonth === 0
    ? update({ calYear: calYear - 1, calMonth: 11, selDate: null })
    : update({ calMonth: calMonth - 1, selDate: null });
  const nextM = () => {
    if (isNextDis()) return;
    calMonth === 11
      ? update({ calYear: calYear + 1, calMonth: 0, selDate: null })
      : update({ calMonth: calMonth + 1, selDate: null });
  };
  const clickDay = d => {
    const ds = getDStr(d); if (ds > today) return;
    update({ selDate: selDate === ds ? null : ds });
  };

  const saveDay = () => {
    if (!selDate) return;
    const ex = dailyRecords[selDate] || { primogems: 0, fates: 0 };
    let dp = pAmtP, df = pAmtF;
    if (pMode === 'subtract') { dp = -Math.min(pAmtP, cumP); df = -Math.min(pAmtF, cumF); }
    const next = { ...dailyRecords };
    const np = (ex.primogems || 0) + dp, nf = (ex.fates || 0) + df;
    if (np === 0 && nf === 0) delete next[selDate];
    else next[selDate] = { primogems: np, fates: nf };
    update({ dailyRecords: next, selDate: null });
    showToast(pMode === 'add' ? '追加しました' : '使用履歴を記録しました');
  };

  const setManualTarget = () => {
    const v = parseInt(tgtInp) || 0;
    update({ calTargetManualP: v });
    showToast(v > 0 ? `目標 ${v.toLocaleString()}原石 を設定` : '目標をリセットしました');
    setTgtInp('');
  };

  const exRec = selDate ? (dailyRecords[selDate] || { primogems: 0, fates: 0 }) : null;

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <AdBanner />

      {/* STATS */}
      <View style={s.stats}>
        <View style={s.statLeft}>
          <Text style={s.statLbl}>累計記録</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 3 }}>
            <Text>💎</Text><Text style={[s.statN, { color: C.blue }]}>{cumP.toLocaleString()}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text>✨</Text><Text style={[s.statN, { color: C.purple }]}>{cumF.toLocaleString()}</Text>
          </View>
        </View>
        <View style={s.statRight}>
          <Text style={[s.statLbl, { textAlign: 'right' }]}>{calYear}年{MONTHS[calMonth]}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4, marginBottom: 3 }}>
            <Text>💎</Text>
            <Text style={[s.statN, monthP < 0 ? { color: C.red } : { color: C.blue }]}>
              {monthP < 0 ? `(${monthP.toLocaleString()})` : monthP.toLocaleString()}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
            <Text>✨</Text>
            <Text style={[s.statN, monthF < 0 ? { color: C.red } : { color: C.purple }]}>
              {monthF < 0 ? `(${monthF.toLocaleString()})` : monthF.toLocaleString()}
            </Text>
          </View>
        </View>
      </View>

      {/* TARGET DISPLAY */}
      {dispTarget > 0 && (
        <View style={s.tgtCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 7 }}>
            <Text style={s.tgtLbl}>目標まで</Text>
            <View style={{ flex: 1 }} />
            <Text style={[s.tgtTogLbl, calTgtFateConv && { color: C.purple }]}>✨×160加算</Text>
            <TouchableOpacity
              style={[s.sw, calTgtFateConv ? s.swOn : s.swOff]}
              onPress={() => update({ calTgtFateConv: !calTgtFateConv })}>
              <View style={[s.swThumb, calTgtFateConv && s.swThumbOn]} />
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={s.tgtBarWrap}>
              <View style={[s.tgtBarFill, {
                width: `${tgtProgress * 100}%`,
                backgroundColor: tgtProgress >= 1 ? C.green : C.gold,
              }]} />
            </View>
            <Text style={[s.tgtInfo, tgtProgress >= 1 && { color: C.green }]}>
              {tgtProgress >= 1 ? '🎉 達成！' : `あと ${remaining.toLocaleString()}`}
            </Text>
          </View>
          <Text style={s.tgtSub}>
            {cumTotal.toLocaleString()} / {dispTarget.toLocaleString()} 原石
            {calTgtFateConv && cumF > 0 && ` (運命${cumF}×160含む)`}
          </Text>
        </View>
      )}

      <Text style={s.calToday}>今日 {fmtDate(today)}</Text>

      {/* CALENDAR NAV */}
      <View style={s.calHdr}>
        <TouchableOpacity style={s.calNav} onPress={prevM}>
          <Text style={{ color: C.t, fontSize: 14 }}>◀</Text>
        </TouchableOpacity>
        <Text style={s.calTitle}>{calYear}年 {MONTHS[calMonth]}</Text>
        <TouchableOpacity style={[s.calNav, isNextDis() && { opacity: 0.3 }]}
          onPress={nextM} disabled={isNextDis()}>
          <Text style={{ color: C.t, fontSize: 14 }}>▶</Text>
        </TouchableOpacity>
      </View>

      {/* DAY HEADERS */}
      <View style={s.calGrid}>
        {DAYS.map(d => <Text key={d} style={s.caldh}>{d}</Text>)}
        {cells.map((d, i) => {
          if (!d) return <View key={`e${i}`} style={s.calEmpty} />;
          const ds = getDStr(d), rec = dailyRecords[ds];
          const isT = ds === today, isSel = ds === selDate, isFut = ds > today;
          return (
            <TouchableOpacity key={ds} disabled={isFut}
              style={[s.calCell, isT && s.calCellToday, isSel && s.calCellSel, isFut && { opacity: 0.32 }]}
              onPress={() => clickDay(d)}>
              <Text style={[s.calD, isT && { color: C.gl }]}>{d}</Text>
              {rec && rec.primogems > 0 && (
                <Text style={[s.badge, { color: C.blue, backgroundColor: 'rgba(109,157,232,0.12)' }]}
                  numberOfLines={1}>{Math.abs(rec.primogems).toLocaleString()}</Text>
              )}
              {rec && rec.primogems < 0 && (
                <Text style={[s.badge, { color: C.red, backgroundColor: 'rgba(248,113,113,0.1)' }]}
                  numberOfLines={1}>-{Math.abs(rec.primogems).toLocaleString()}</Text>
              )}
              {rec && rec.fates > 0 && (
                <Text style={[s.badge, { color: C.purple, backgroundColor: 'rgba(176,126,240,0.12)' }]}
                  numberOfLines={1}>×{rec.fates}</Text>
              )}
              {rec && rec.fates < 0 && (
                <Text style={[s.badge, { color: C.red, backgroundColor: 'rgba(248,113,113,0.1)' }]}
                  numberOfLines={1}>✨-{Math.abs(rec.fates)}</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* DAY INPUT PANEL */}
      {selDate && (
        <View style={[s.dayp, pMode === 'subtract' && s.daypSub]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 9 }}>
            <Text style={s.daypDate}>{fmtDate(selDate)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Text style={[s.swLbl, pMode === 'add' && { color: C.green, fontWeight: '700' }]}>加算</Text>
              <TouchableOpacity style={[s.sw, pMode === 'subtract' ? s.swOn : s.swOff]}
                onPress={() => setPMode(m => m === 'add' ? 'subtract' : 'add')}>
                <View style={[s.swThumb, pMode === 'subtract' && s.swThumbOn]} />
              </TouchableOpacity>
              <Text style={[s.swLbl, pMode === 'subtract' && { color: C.red, fontWeight: '700' }]}>減算</Text>
            </View>
            <TouchableOpacity onPress={() => update({ selDate: null })}>
              <Text style={{ color: C.t3, fontSize: 18, paddingHorizontal: 4 }}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={{ fontSize: 10, color: C.t3, marginBottom: 8, lineHeight: 16 }}>
            現在の記録 💎 {(exRec?.primogems || 0).toLocaleString()} ／ ✨ {exRec?.fates || 0}
          </Text>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 9 }}>
            {[
              { label: `💎 原石 ${pMode === 'add' ? '追加' : '使用'}`, val: pAmtP, setVal: setPAmtP, presets: [1, 10, 50, 100], clr: pMode === 'subtract' ? C.red : C.blue },
              { label: `✨ 紡がれた運命 ${pMode === 'add' ? '追加' : '使用'}`, val: pAmtF, setVal: setPAmtF, presets: [1, 2, 5, 10], clr: pMode === 'subtract' ? C.red : C.purple },
            ].map(({ label, val, setVal, presets, clr }) => (
              <View key={label} style={{ flex: 1 }}>
                <Text style={s.daypLbl}>{label}</Text>
                <Text style={[s.daypCurr, { color: clr }]}>
                  {pMode === 'subtract' ? '-' : ''}{val.toLocaleString()}
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 5 }}>
                  {presets.map(n => (
                    <TouchableOpacity key={n} style={s.daypQb}
                      onPress={() => setVal(v => Math.max(0, v + n))}>
                      <Text style={{ fontSize: 10, color: C.t2, fontFamily: 'NotoSansJP_400Regular' }}>+{n}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TextInput style={s.daypInput} keyboardType="number-pad"
                  placeholder="直接入力" placeholderTextColor={C.t3}
                  value={val > 0 ? String(val) : ''}
                  onChangeText={t => setVal(Math.max(0, parseInt(t) || 0))} />
              </View>
            ))}
          </View>

          {pMode === 'subtract' && (
            <Text style={{ fontSize: 10, color: C.red, textAlign: 'center', marginBottom: 7, fontFamily: 'NotoSansJP_400Regular' }}>
              ※ 累計を超える減算は累計0に切り捨て
            </Text>
          )}
          <TouchableOpacity style={[s.daypsave, pMode === 'subtract' && s.daypsaveSub]} onPress={saveDay}>
            <Text style={[s.daypsaveTxt, pMode === 'subtract' && { color: C.red }]}>
              {pMode === 'add' ? '追加して保存' : '使用履歴を保存'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* LEGEND */}
      <View style={{ flexDirection: 'row', gap: 12, justifyContent: 'center', marginBottom: 11 }}>
        {[['■', C.blue, '原石'], ['■', C.purple, '運命'], ['■', C.red, '使用']].map(([sym, clr, lbl]) => (
          <View key={lbl} style={{ flexDirection: 'row', gap: 3, alignItems: 'center' }}>
            <Text style={{ color: clr, fontSize: 10 }}>{sym}</Text>
            <Text style={{ color: C.t3, fontSize: 10, fontFamily: 'NotoSansJP_400Regular' }}>{lbl}</Text>
          </View>
        ))}
      </View>

      {/* TARGET SETTER */}
      <View style={[S.card, { marginBottom: 11 }]}>
        <Text style={{ fontSize: 10, color: C.t3, marginBottom: 7, fontFamily: 'NotoSansJP_400Regular' }}>目標値を手動で設定（原石）</Text>
        <View style={{ flexDirection: 'row', gap: 5 }}>
          <TextInput style={S.input} keyboardType="number-pad"
            placeholder="目標原石数を入力..." placeholderTextColor={C.t3}
            value={tgtInp} onChangeText={setTgtInp}
            returnKeyType="done" onSubmitEditing={setManualTarget} />
          <TouchableOpacity style={S.btnGold} onPress={setManualTarget}>
            <Text style={S.btnGoldTxt}>設定</Text>
          </TouchableOpacity>
          <TouchableOpacity style={s.tgtClr}
            onPress={() => { update({ calTargetManualP: 0, calTargetCharP: 0, calTargetWpnP: 0 }); showToast('目標をリセット'); }}>
            <Text style={{ fontSize: 11, color: C.red, fontFamily: 'NotoSansJP_400Regular' }}>クリア</Text>
          </TouchableOpacity>
        </View>
        {dispTarget > 0 && (
          <Text style={{ fontSize: 10, color: C.t3, marginTop: 6, fontFamily: 'NotoSansJP_400Regular' }}>
            現在の目標: {dispTarget.toLocaleString()}原石{calTargetManualP > 0 ? ' (手動)' : ' (逆算)'}
          </Text>
        )}
      </View>

      <AdBanner />
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },
  content: { padding: 11 },
  stats: { flexDirection: 'row', gap: 7, marginBottom: 0 },
  statLeft: {
    flex: 1, backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord,
    borderRadius: 9, padding: 9, marginBottom: 8,
  },
  statRight: {
    flex: 1, backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord,
    borderRadius: 9, padding: 9, marginBottom: 8,
  },
  statLbl: { fontSize: 9, color: C.t3, letterSpacing: 1, marginBottom: 5, fontFamily: 'NotoSansJP_400Regular' },
  statN: { fontSize: 11, fontWeight: '700', fontFamily: 'NotoSansJP_700Bold' },
  tgtCard: {
    backgroundColor: C.bgc, borderWidth: 1, borderColor: 'rgba(200,168,75,0.3)',
    borderRadius: 9, padding: 10, marginBottom: 8,
  },
  tgtLbl: { fontSize: 10, color: C.gold, letterSpacing: 1.5, fontFamily: 'NotoSansJP_400Regular' },
  tgtTogLbl: { fontSize: 9, color: C.t3, marginRight: 6, fontFamily: 'NotoSansJP_400Regular' },
  tgtBarWrap: { flex: 1, height: 6, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 3, overflow: 'hidden' },
  tgtBarFill: { height: '100%', borderRadius: 3 },
  tgtInfo: { fontSize: 10, color: C.t2, width: 80, textAlign: 'right', fontFamily: 'NotoSansJP_400Regular' },
  tgtSub: { fontSize: 9, color: C.t3, marginTop: 5, textAlign: 'center', fontFamily: 'NotoSansJP_400Regular' },
  sw: { width: 38, height: 21, borderRadius: 11, position: 'relative', justifyContent: 'center' },
  swOff: { backgroundColor: 'rgba(74,222,128,0.2)', borderWidth: 1, borderColor: 'rgba(74,222,128,0.3)' },
  swOn: { backgroundColor: 'rgba(248,113,113,0.2)', borderWidth: 1, borderColor: 'rgba(248,113,113,0.3)' },
  swThumb: { position: 'absolute', width: 15, height: 15, borderRadius: 8, backgroundColor: C.green, left: 2 },
  swThumbOn: { backgroundColor: C.red, left: 21 },
  swLbl: { fontSize: 10, color: C.t3, fontFamily: 'NotoSansJP_400Regular' },
  calToday: { textAlign: 'center', fontSize: 10, color: C.t3, marginBottom: 9, fontFamily: 'NotoSansJP_400Regular' },
  calHdr: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 10 },
  calNav: {
    width: 32, height: 32, borderRadius: 8, borderWidth: 1,
    borderColor: C.bord, backgroundColor: C.bgc2, alignItems: 'center', justifyContent: 'center',
  },
  calTitle: { flex: 1, textAlign: 'center', fontFamily: 'NotoSerifJP_600SemiBold', fontSize: 15, color: C.gl },
  calGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  caldh: { width: '14.285%', textAlign: 'center', fontSize: 9, color: C.t3, paddingVertical: 3, fontFamily: 'NotoSansJP_400Regular' },
  calEmpty: { width: '14.285%', minHeight: 48 },
  calCell: {
    width: '14.285%', minHeight: 48, padding: 2,
    borderRadius: 6, borderWidth: 1, borderColor: 'transparent',
    backgroundColor: C.bgc, alignItems: 'center',
  },
  calCellToday: { borderColor: C.gd, backgroundColor: 'rgba(200,168,75,0.06)' },
  calCellSel: { borderColor: C.gold, backgroundColor: 'rgba(200,168,75,0.12)' },
  calD: { fontSize: 10, fontWeight: '500', color: C.t2, marginBottom: 2, fontFamily: 'NotoSansJP_500Medium' },
  badge: { fontSize: 7, paddingHorizontal: 2, paddingVertical: 1, borderRadius: 3, fontWeight: '700', maxWidth: 38, overflow: 'hidden', fontFamily: 'NotoSansJP_700Bold' },
  dayp: {
    backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bor,
    borderRadius: 11, padding: 12, marginBottom: 10,
  },
  daypSub: { borderColor: 'rgba(248,113,113,0.25)' },
  daypDate: { flex: 1, fontFamily: 'NotoSerifJP_600SemiBold', fontSize: 13, color: C.gl },
  daypLbl: { fontSize: 10, color: C.t3, marginBottom: 4, fontFamily: 'NotoSansJP_400Regular' },
  daypCurr: { fontSize: 17, fontWeight: '700', marginVertical: 3, fontFamily: 'NotoSansJP_700Bold' },
  daypQb: {
    paddingVertical: 4, paddingHorizontal: 7, borderRadius: 6,
    borderWidth: 1, borderColor: C.bord, backgroundColor: C.bgc2,
  },
  daypInput: {
    backgroundColor: 'rgba(0,0,0,0.3)', borderWidth: 1, borderColor: C.bord,
    borderRadius: 6, padding: 5, fontSize: 12, color: C.t, textAlign: 'center',
    fontFamily: 'NotoSansJP_400Regular',
  },
  daypsave: {
    borderRadius: 8, borderWidth: 1, borderColor: C.gd,
    backgroundColor: 'rgba(200,168,75,0.1)', padding: 10, alignItems: 'center',
  },
  daypsaveSub: { borderColor: 'rgba(248,113,113,0.4)', backgroundColor: 'rgba(248,113,113,0.07)' },
  daypsaveTxt: { fontSize: 12, color: C.gl, fontFamily: 'NotoSansJP_400Regular' },
  tgtClr: {
    paddingVertical: 7, paddingHorizontal: 10, borderRadius: 7,
    borderWidth: 1, borderColor: C.bord,
  },
});
