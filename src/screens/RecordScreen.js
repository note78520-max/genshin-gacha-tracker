import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet,
} from 'react-native';
import { C, S } from '../theme';
import AdBanner from '../components/AdBanner';
import { PRATE } from '../simulation';
import { todayStr } from '../simulation';

const PMAX = 6;

function PresetManager({ label, arr, keyN, update, showToast }) {
  const [open, setOpen] = useState(false);
  const [newV, setNewV] = useState('');
  const add = () => {
    if (arr.length >= PMAX) { showToast(`プリセット上限は${PMAX}個です`); return; }
    const v = parseInt(newV); if (!v || v <= 0) return;
    if (!arr.includes(v)) update({ [keyN]: [...arr, v].sort((a, b) => a - b) });
    setNewV('');
  };
  const remove = i => update({ [keyN]: arr.filter((_, x) => x !== i) });
  const move = (i, d) => {
    const a = [...arr], ni = i + d;
    if (ni < 0 || ni >= a.length) return;
    [a[i], a[ni]] = [a[ni], a[i]]; update({ [keyN]: a });
  };
  return (
    <View style={{ marginBottom: 9 }}>
      <TouchableOpacity style={s.pmh} onPress={() => setOpen(!open)}>
        <Text style={s.pmht}>{label}（{arr.length}/{PMAX}）</Text>
        <Text style={{ color: C.t3, fontSize: 11 }}>{open ? '▲' : '▼'}</Text>
      </TouchableOpacity>
      {open && (
        <View style={s.pmbody}>
          {arr.map((p, i) => (
            <View key={i} style={s.pmi}>
              <Text style={s.pmin}>+{p.toLocaleString()}</Text>
              <TouchableOpacity style={s.pmib} onPress={() => move(i, -1)} disabled={i === 0}>
                <Text style={{ color: C.t2, fontSize: 11 }}>↑</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.pmib} onPress={() => move(i, 1)} disabled={i === arr.length - 1}>
                <Text style={{ color: C.t2, fontSize: 11 }}>↓</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.pmib} onPress={() => remove(i)}>
                <Text style={{ color: C.red || '#f87171', fontSize: 11 }}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 5, marginTop: 5 }}>
            <TextInput style={[S.input, { flex: 1 }]} placeholder="追加する数..."
              placeholderTextColor={C.t3} keyboardType="number-pad"
              value={newV} onChangeText={setNewV} returnKeyType="done" onSubmitEditing={add} />
            <TouchableOpacity style={S.btnGold} onPress={add}>
              <Text style={S.btnGoldTxt}>追加</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

export default function RecordScreen({ state, update, showConfirm, showToast }) {
  const [piInp, setPiInp] = useState('');
  const [fiInp, setFiInp] = useState('');
  const { primogems, fates, qpP, qpF, recordMode, dailyRecords } = state;
  const showP = recordMode !== 'fates', showF = recordMode !== 'primogems';

  const allTimeP = useMemo(() =>
    Math.max(0, Object.values(dailyRecords).reduce((a, r) => a + (r.primogems || 0), 0)),
    [dailyRecords]);
  const allTimeF = useMemo(() =>
    Math.max(0, Object.values(dailyRecords).reduce((a, r) => a + (r.fates || 0), 0)),
    [dailyRecords]);

  const pulls = useMemo(() => {
    const fp = Math.floor(primogems / PRATE), ff = fates;
    if (recordMode === 'combined') return fp + ff;
    if (recordMode === 'primogems') return fp;
    return ff;
  }, [primogems, fates, recordMode]);

  const fromP = Math.floor(primogems / PRATE), rem = primogems % PRATE;
  const chLeft = 90 - ((pulls % 90) || 90);
  const wpLeft = 80 - ((pulls % 80) || 80);
  const chPct = ((pulls % 90) || 0) / 90;
  const wpPct = ((pulls % 80) || 0) / 80;

  const setV = (t, v) => {
    const n = Math.max(0, parseInt(v) || 0);
    if (t === 'p') { update({ primogems: n }); setPiInp(''); }
    else { update({ fates: n }); setFiInp(''); }
  };

  const handleCal2Rec = () => {
    const p = showP ? primogems : 0, f = showF ? fates : 0;
    if (p === 0 && f === 0) { showToast('記録する値がありません'); return; }
    const lines = [];
    if (p > 0) lines.push(`💎 原石: ${p.toLocaleString()}`);
    if (f > 0) lines.push(`✨ 紡がれた運命: ${f}`);
    showConfirm('カレンダーへ追加しますか？', lines.join('\n'), () => {
      const td = todayStr(), ex = dailyRecords[td] || { primogems: 0, fates: 0 };
      const next = { ...dailyRecords, [td]: { primogems: (ex.primogems || 0) + p, fates: (ex.fates || 0) + f } };
      const upd = { dailyRecords: next };
      if (showP) upd.primogems = 0;
      if (showF) upd.fates = 0;
      update(upd); showToast('カレンダーへ記録しました');
    });
  };

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <AdBanner />

      {/* PULL COUNT */}
      <View style={s.pullCard}>
        <Text style={s.pullLbl}>祈願可能回数</Text>
        <Text style={s.pullNum}>{pulls.toLocaleString()}</Text>
        <Text style={s.pullUnit}>回</Text>
        {recordMode === 'combined' && (
          <View style={s.pullBk}>
            <View style={s.pullFrom}>
              <Text style={[s.pfn, { color: C.blue }]}>{fromP}</Text>
              <Text style={s.pfl}>原石から{'\n'}（余り{rem}個）</Text>
            </View>
            <View style={s.pullFrom}>
              <Text style={[s.pfn, { color: C.purple }]}>{fates}</Text>
              <Text style={s.pfl}>紡がれた{'\n'}運命から</Text>
            </View>
          </View>
        )}
        {recordMode === 'primogems' && <Text style={s.pullRem}>余り {rem}個</Text>}
      </View>

      {/* MODE TOGGLE */}
      <View style={s.modeTg}>
        {[['combined', '合算'], ['primogems', '原石のみ'], ['fates', '運命のみ']].map(([k, l]) => (
          <TouchableOpacity key={k} style={[s.modeTb, recordMode === k && s.modeTbAct]}
            onPress={() => update({ recordMode: k })}>
            <Text style={[s.modeTbTxt, recordMode === k && { color: C.gl }]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* PRIMOGEMS */}
      {showP && (
        <View style={S.cardGold}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 9 }}>
            <Text style={{ fontSize: 18, marginRight: 8 }}>💎</Text>
            <Text style={s.gcname}>原石</Text>
            <Text style={[s.gcn, { color: C.blue }]}>{primogems.toLocaleString()}</Text>
          </View>
          <View style={s.qar}>
            {qpP.map(p => (
              <TouchableOpacity key={p} style={s.qab}
                onPress={() => update(prev => ({ ...prev, primogems: prev.primogems + p }))}>
                <Text style={s.qabt}>+{p.toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 5, marginBottom: 5 }}>
            <TextInput style={[S.input]} placeholder="手動入力..." placeholderTextColor={C.t3}
              keyboardType="number-pad" value={piInp} onChangeText={setPiInp}
              returnKeyType="done" onSubmitEditing={() => setV('p', piInp)} />
            <TouchableOpacity style={S.btnGold} onPress={() => setV('p', piInp)}>
              <Text style={S.btnGoldTxt}>セット</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={s.calRecall}
            onPress={() => { update({ primogems: allTimeP }); showToast(`累計 ${allTimeP.toLocaleString()} 個をセット`); }}>
            <Text style={s.calRecallTxt}>📅 カレンダーから呼び出す（累計 {allTimeP.toLocaleString()}）</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* FATES */}
      {showF && (
        <View style={S.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 9 }}>
            <Text style={{ fontSize: 18, marginRight: 8 }}>✨</Text>
            <Text style={s.gcname}>紡がれた運命</Text>
            <Text style={[s.gcn, { color: C.purple }]}>{fates.toLocaleString()}</Text>
          </View>
          <View style={s.qar}>
            {qpF.map(p => (
              <TouchableOpacity key={p} style={s.qab}
                onPress={() => update(prev => ({ ...prev, fates: prev.fates + p }))}>
                <Text style={s.qabt}>+{p.toLocaleString()}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 5, marginBottom: 5 }}>
            <TextInput style={S.input} placeholder="手動入力..." placeholderTextColor={C.t3}
              keyboardType="number-pad" value={fiInp} onChangeText={setFiInp}
              returnKeyType="done" onSubmitEditing={() => setV('f', fiInp)} />
            <TouchableOpacity style={S.btnGold} onPress={() => setV('f', fiInp)}>
              <Text style={S.btnGoldTxt}>セット</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={s.calRecall}
            onPress={() => { update({ fates: allTimeF }); showToast(`累計 ${allTimeF} 個をセット`); }}>
            <Text style={s.calRecallTxt}>📅 カレンダーから呼び出す（累計 {allTimeF}）</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={s.c2rb} onPress={handleCal2Rec}>
        <Text style={s.c2rbTxt}>📅 カレンダーへ記録する</Text>
      </TouchableOpacity>

      {/* PITY BARS */}
      <View style={{ flexDirection: 'row', gap: 7, marginBottom: 11 }}>
        {[
          { label: 'キャラ天井まで', left: chLeft, pct: chPct, color: `hsl(${200 - chPct * 140},70%,55%)` },
          { label: '武器天井まで', left: wpLeft, pct: wpPct, color: `hsl(${270 - wpPct * 100},60%,55%)` },
        ].map((item) => (
          <View key={item.label} style={s.pm}>
            <Text style={s.pmt}>{item.label}</Text>
            <Text style={s.pmn}>{item.left}<Text style={s.pmu}>連</Text></Text>
            <View style={s.pmbar}>
              <View style={[s.pmbarf, { width: `${item.pct * 100}%`, backgroundColor: item.color }]} />
            </View>
          </View>
        ))}
      </View>

      {showP && <PresetManager label="💎 原石プリセット管理" arr={qpP} keyN="qpP" update={update} showToast={showToast} />}
      {showF && <PresetManager label="✨ 紡がれた運命プリセット管理" arr={qpF} keyN="qpF" update={update} showToast={showToast} />}

      <AdBanner style={{ marginTop: 4 }} />
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },
  content: { padding: 11 },
  pullCard: {
    backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bor,
    borderRadius: 13, padding: 14, marginBottom: 11, alignItems: 'center',
  },
  pullLbl: { fontSize: 10, letterSpacing: 2, color: C.t3, marginBottom: 4, fontFamily: 'NotoSansJP_400Regular' },
  pullNum: { fontSize: 52, fontWeight: '700', color: C.gl, lineHeight: 56, letterSpacing: -2, fontFamily: 'NotoSansJP_700Bold' },
  pullUnit: { fontSize: 13, color: C.t2, marginTop: 2, fontFamily: 'NotoSansJP_400Regular' },
  pullBk: { flexDirection: 'row', gap: 20, marginTop: 10, paddingTop: 8, borderTopWidth: 1, borderTopColor: C.bord },
  pullFrom: { alignItems: 'center' },
  pfn: { fontSize: 15, fontWeight: '700', marginBottom: 2, fontFamily: 'NotoSansJP_700Bold' },
  pfl: { fontSize: 9, color: C.t3, textAlign: 'center', lineHeight: 14, fontFamily: 'NotoSansJP_400Regular' },
  pullRem: { fontSize: 10, color: C.t3, marginTop: 7, fontFamily: 'NotoSansJP_400Regular' },
  modeTg: {
    flexDirection: 'row', gap: 3, backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 9, padding: 3, marginBottom: 11,
  },
  modeTb: { flex: 1, paddingVertical: 6, borderRadius: 7, alignItems: 'center' },
  modeTbAct: { backgroundColor: C.bgc2, borderWidth: 1, borderColor: C.bor },
  modeTbTxt: { fontSize: 11, color: C.t3, fontFamily: 'NotoSansJP_400Regular' },
  gcname: { flex: 1, fontSize: 10, color: C.t3, letterSpacing: 1, fontFamily: 'NotoSansJP_400Regular' },
  gcn: { fontSize: 22, fontWeight: '700', fontFamily: 'NotoSansJP_700Bold' },
  qar: { flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 8 },
  qab: {
    paddingVertical: 6, paddingHorizontal: 10, borderRadius: 7,
    borderWidth: 1, borderColor: C.bord, backgroundColor: C.bgc2,
  },
  qabt: { fontSize: 11, color: C.t2, fontFamily: 'NotoSansJP_400Regular' },
  calRecall: {
    borderRadius: 7, borderWidth: 1, borderColor: C.bord,
    backgroundColor: 'rgba(109,157,232,0.07)', padding: 7, alignItems: 'center', marginTop: 4,
  },
  calRecallTxt: { fontSize: 11, color: C.blue, fontFamily: 'NotoSansJP_400Regular' },
  c2rb: {
    borderRadius: 10, borderWidth: 1, borderColor: 'rgba(200,168,75,0.5)',
    backgroundColor: 'rgba(200,168,75,0.1)', padding: 11, alignItems: 'center', marginBottom: 11,
  },
  c2rbTxt: { fontSize: 13, fontWeight: '700', color: C.gl, fontFamily: 'NotoSerifJP_600SemiBold', letterSpacing: 0.5 },
  pm: {
    flex: 1, backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord,
    borderRadius: 9, padding: 9, alignItems: 'center',
  },
  pmt: { fontSize: 9, color: C.t3, marginBottom: 4, fontFamily: 'NotoSansJP_400Regular' },
  pmn: { fontSize: 18, fontWeight: '700', color: C.t, fontFamily: 'NotoSansJP_700Bold' },
  pmu: { fontSize: 11, color: C.t3 },
  pmbar: { width: '100%', height: 3, backgroundColor: 'rgba(0,0,0,0.4)', borderRadius: 2, marginTop: 5, overflow: 'hidden' },
  pmbarf: { height: '100%', borderRadius: 2 },
  pmh: {
    flexDirection: 'row', alignItems: 'center', padding: 9,
    backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord, borderRadius: 9,
  },
  pmht: { flex: 1, fontSize: 11, color: C.t2, fontFamily: 'NotoSansJP_400Regular' },
  pmbody: {
    backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord,
    borderTopWidth: 0, borderBottomLeftRadius: 9, borderBottomRightRadius: 9, padding: 9,
  },
  pmi: {
    flexDirection: 'row', alignItems: 'center', gap: 5, padding: 6,
    backgroundColor: C.bgc2, borderRadius: 7, borderWidth: 1, borderColor: C.bord, marginBottom: 4,
  },
  pmin: { flex: 1, fontSize: 13, fontWeight: '700', color: C.gl, fontFamily: 'NotoSansJP_700Bold' },
  pmib: {
    width: 26, height: 26, borderRadius: 5, borderWidth: 1,
    borderColor: C.bord, alignItems: 'center', justifyContent: 'center',
  },
});
