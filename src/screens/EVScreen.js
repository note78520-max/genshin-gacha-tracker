import React, { useState, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, StyleSheet, ActivityIndicator,
} from 'react-native';
import { C, S } from '../theme';
import AdBanner from '../components/AdBanner';
import {
  PRATE, simChar, simWpn,
  expChar, wcChar, expWpn, wcWpn,
} from '../simulation';

const C_LBLS = ['無凸 C0（1体）','1凸 C1（2体）','2凸 C2（3体）','3凸 C3（4体）','4凸 C4（5体）','5凸 C5（6体）','完凸 C6（7体）'];
const R_LBLS = ['無精錬 R1（1本）','1精錬 R2（2本）','2精錬 R3（3本）','3精錬 R4（4本）','精錬MAX R5（5本）'];

const pctCol = pct => pct >= 0.7 ? C.green : pct >= 0.4 ? C.amber : C.red;

export default function EVScreen({ state, update, showToast }) {
  const [calculating, setCalculating] = useState(false);
  const isChar = state.evBanner === 'character';
  const trackerPulls = Math.floor(state.primogems / PRATE) + state.fates;
  const effPulls = state.evUseTracker
    ? (state.evPulls ? parseInt(state.evPulls) || 0 : trackerPulls)
    : (parseInt(state.evPulls) || 0);
  const selIdx = isChar ? state.evConst : state.evRefine;
  const selN = selIdx + 1;
  const selLbl = (isChar ? C_LBLS : R_LBLS)[selIdx];

  const rc = useMemo(() => {
    const exp = isChar
      ? expChar(selN, state.evPity, state.evGuaranteed, state.evCapture)
      : expWpn(selN, state.evPity, state.evEpitomized, state.evWpnTarget);
    const worst = isChar
      ? wcChar(selN, state.evPity, state.evGuaranteed, state.evCapture)
      : wcWpn(selN, state.evPity, state.evEpitomized);
    return { exp, worst, expP: exp * PRATE, worstP: worst * PRATE };
  }, [isChar, selN, state.evPity, state.evGuaranteed, state.evCapture, state.evEpitomized, state.evWpnTarget]);

  const setTarget = (val, label) => {
    if (isChar) update({ calTargetCharP: val, calTargetManualP: 0 });
    else update({ calTargetWpnP: val, calTargetManualP: 0 });
    showToast(`${label}: ${val.toLocaleString()}原石 を目標に設定`);
  };

  const calcEV = () => {
    if (effPulls <= 0) return;
    setCalculating(true);
    setTimeout(() => {
      const res = isChar
        ? simChar(effPulls, state.evPity, state.evGuaranteed, state.evCapture)
        : simWpn(effPulls, state.evPity, state.evEpitomized, state.evWpnTarget);
      update({ evResults: { banner: state.evBanner, probs: res, pulls: effPulls } });
      setCalculating(false);
    }, 20);
  };

  const showResults = state.evResults && state.evResults.banner === state.evBanner && !calculating;

  const Radio = ({ options, val, onSelect }) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 11 }}>
      {options.map((o, i) => (
        <TouchableOpacity key={i} style={[S.rb, val === i && S.rbAct]} onPress={() => onSelect(i)}>
          <Text style={[S.rbTxt, val === i && S.rbTxtAct]}>{o}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <ScrollView style={s.scroll} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}>
      <AdBanner />

      {/* PULL COUNT */}
      <Text style={S.secttl}>祈願回数</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 11 }}>
        <TouchableOpacity style={[S.card, { flex: 1, margin: 0 }, state.evUseTracker && { borderColor: C.gd }]}
          onPress={() => update({ evUseTracker: !state.evUseTracker })}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 4 }}>
            <View style={[s.chk, state.evUseTracker && s.chkOn]}>
              {state.evUseTracker && <Text style={{ fontSize: 10, color: C.bg }}>✓</Text>}
            </View>
            <Text style={{ fontSize: 10, color: C.t3, fontFamily: 'NotoSansJP_400Regular' }}>トラッカー引用</Text>
          </View>
          <Text style={s.pullNum}>{trackerPulls.toLocaleString()}</Text>
          <Text style={{ fontSize: 9, color: C.t3, textAlign: 'center', fontFamily: 'NotoSansJP_400Regular' }}>合計回数</Text>
        </TouchableOpacity>
        <View style={[S.card, { flex: 1, margin: 0 }]}>
          <Text style={{ fontSize: 10, color: C.t3, marginBottom: 4, fontFamily: 'NotoSansJP_400Regular' }}>
            {state.evUseTracker ? '手動で調整' : '手動入力'}
          </Text>
          <TextInput style={s.evInput} keyboardType="number-pad" placeholder="回数を入力"
            placeholderTextColor={C.t3} value={state.evPulls} onChangeText={v => update({ evPulls: v })} />
        </View>
      </View>
      <Text style={{ textAlign: 'center', fontSize: 11, color: C.t2, marginBottom: 11, fontFamily: 'NotoSansJP_400Regular' }}>
        使用回数：<Text style={{ color: C.gl, fontWeight: '700' }}>{effPulls}回</Text>
      </Text>

      {/* BANNER TOGGLE */}
      <Text style={S.secttl}>バナー種類</Text>
      <TouchableOpacity style={s.banSwitch} onPress={() => update({ evBanner: isChar ? 'weapon' : 'character', evResults: null })}>
        <View style={[s.swTrack, !isChar && { borderColor: C.gd }]}>
          <View style={[s.swThumb, !isChar && s.swThumbOn]} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[s.banN, isChar && { color: C.gl }]}>
            {isChar ? 'キャラクターイベント祈願' : '武器イベント祈願'}
          </Text>
          <Text style={s.banSub}>
            {isChar ? '★5確率55%・天井90連・ソフト天井74連～' : '★5確率75%・天井80連・ソフト天井63連～'}
          </Text>
        </View>
        <Text style={{ fontSize: 10, color: C.t3, fontFamily: 'NotoSansJP_400Regular' }}>切替</Text>
      </TouchableOpacity>

      {/* STATE */}
      <Text style={S.secttl}>現在の状態</Text>
      <View style={{ flexDirection: 'row', gap: 7, marginBottom: 11 }}>
        <View style={[S.card, { flex: 1, margin: 0 }]}>
          <Text style={{ fontSize: 10, color: C.t3, marginBottom: 4, fontFamily: 'NotoSansJP_400Regular' }}>天井カウント</Text>
          <TextInput style={s.evInput} keyboardType="number-pad"
            value={String(state.evPity)} onChangeText={v =>
              update({ evPity: Math.max(0, Math.min(isChar ? 89 : 79, parseInt(v) || 0)) })} />
          <Text style={{ fontSize: 9, color: C.t3, textAlign: 'center', marginTop: 3, fontFamily: 'NotoSansJP_400Regular' }}>
            天井まであと{(isChar ? 90 : 80) - state.evPity}連
          </Text>
        </View>
        <View style={[S.card, { flex: 1, margin: 0, alignItems: 'center', justifyContent: 'center' }]}>
          <Text style={{ fontSize: 10, color: C.t3, marginBottom: 4, fontFamily: 'NotoSansJP_400Regular' }}>有効祈願回数</Text>
          <Text style={{ fontSize: 18, fontWeight: '700', color: C.gl, fontFamily: 'NotoSansJP_700Bold' }}>{effPulls}</Text>
          <Text style={{ fontSize: 9, color: C.t3, fontFamily: 'NotoSansJP_400Regular' }}>天井{state.evPity}連込み</Text>
        </View>
      </View>

      {isChar && (
        <>
          <TouchableOpacity style={s.checkRow} onPress={() => update({ evGuaranteed: !state.evGuaranteed })}>
            <View style={[s.chk, state.evGuaranteed && s.chkOn]}>
              {state.evGuaranteed && <Text style={{ fontSize: 10, color: C.bg }}>✓</Text>}
            </View>
            <View>
              <Text style={s.checkTxt}>すり抜け済み（次の★5はPU確定）</Text>
              <Text style={s.checkSub}>前回の★5が恒常キャラだった場合</Text>
            </View>
          </TouchableOpacity>

          <Text style={S.secttl}>明光値（掴みし明光）</Text>
          <View style={{ flexDirection: 'row', gap: 4, marginBottom: 11 }}>
            {[0, 1, 2, 3].map(v => (
              <TouchableOpacity key={v} style={[s.capBtn, state.evCapture === v && s.capBtnAct]}
                onPress={() => update({ evCapture: v })}>
                <Text style={[s.capTxt, state.evCapture === v && { color: C.gl }]}>
                  {v === 0 ? '0回' : `${v}回`}
                </Text>
                {v === 3 && <Text style={{ fontSize: 8, color: C.t3, fontFamily: 'NotoSansJP_400Regular' }}>確定</Text>}
              </TouchableOpacity>
            ))}
          </View>
          <Text style={{ fontSize: 9, color: C.t3, textAlign: 'center', marginBottom: 11, lineHeight: 14, fontFamily: 'NotoSansJP_400Regular' }}>
            3回連続すり抜けで次の★5排出時にCR確定発動
          </Text>
        </>
      )}

      {!isChar && (
        <>
          <Text style={S.secttl}>命定値（神鋳軌定）</Text>
          <View style={{ flexDirection: 'row', gap: 4, marginBottom: 11 }}>
            {[0, 1].map(v => (
              <TouchableOpacity key={v} style={[S.rb, state.evEpitomized === v && S.rbAct]}
                onPress={() => update({ evEpitomized: v })}>
                <Text style={[S.rbTxt, state.evEpitomized === v && S.rbTxtAct]}>
                  命定値 {v}{v === 1 ? '（次★5確定）' : ''}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={S.secttl}>狙う武器</Text>
          <View style={{ flexDirection: 'row', gap: 4, marginBottom: 11 }}>
            {[['one', '片方のみ（37.5%）'], ['both', 'どちらでも可（75%）']].map(([k, l]) => (
              <TouchableOpacity key={k} style={[S.rb, state.evWpnTarget === k && S.rbAct]}
                onPress={() => update({ evWpnTarget: k })}>
                <Text style={[S.rbTxt, state.evWpnTarget === k && S.rbTxtAct]}>{l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </>
      )}

      {/* GOAL */}
      <Text style={S.secttl}>{isChar ? '目標凸数' : '目標精錬数'}</Text>
      <Radio options={isChar ? C_LBLS : R_LBLS}
        val={selIdx} onSelect={i => isChar ? update({ evConst: i }) : update({ evRefine: i })} />

      {/* REVERSE CALC */}
      <View style={s.rcCard}>
        <View style={s.rcHdr}><Text style={s.rcHdrTxt}>逆算</Text></View>
        <Text style={s.rcGoal}>{selLbl}</Text>
        <View style={{ flexDirection: 'row', gap: 8, padding: 10 }}>
          {[
            { lbl: '📊 期待値', val: rc.exp, sub: rc.expP, type: '期待値' },
            { lbl: '📌 最大天井', val: rc.worst, sub: rc.worstP, type: '最大天井' },
          ].map(({ lbl, val, sub, type }) => (
            <View key={lbl} style={s.rcItem}>
              <Text style={s.rcLbl}>{lbl}</Text>
              <Text style={s.rcVal}>{val.toLocaleString()}<Text style={{ fontSize: 11 }}>回</Text></Text>
              <Text style={s.rcSub}>{sub.toLocaleString()} 原石</Text>
              <TouchableOpacity style={s.rcBtn} onPress={() => setTarget(sub, type)}>
                <Text style={s.rcBtnTxt}>{isChar ? 'キャラ' : '武器'}目標に設定</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        {(state.calTargetCharP > 0 || state.calTargetWpnP > 0) && (
          <Text style={{ fontSize: 9, color: C.gold, textAlign: 'center', paddingBottom: 9, fontFamily: 'NotoSansJP_400Regular' }}>
            現在: キャラ{state.calTargetCharP.toLocaleString()}+武器{state.calTargetWpnP.toLocaleString()}={((state.calTargetCharP||0)+(state.calTargetWpnP||0)).toLocaleString()}原石
          </Text>
        )}
      </View>

      {/* CALC BUTTON */}
      <TouchableOpacity style={[S.btnPrimary, (effPulls <= 0 || calculating) && { opacity: 0.45 }]}
        onPress={calcEV} disabled={effPulls <= 0 || calculating}>
        {calculating
          ? <ActivityIndicator color={C.bg} />
          : <Text style={S.btnPrimaryTxt}>✦ 達成確率を計算する</Text>
        }
      </TouchableOpacity>

      {/* RESULTS */}
      {showResults && (
        <View style={s.results}>
          <View style={s.resultsHdr}>
            <Text style={s.resultsHdrTxt}>{state.evResults.pulls}回の達成確率</Text>
          </View>
          {(isChar ? C_LBLS : R_LBLS).map((l, i) => {
            const prob = state.evResults.probs[i + 1] || 0, pct = Math.round(prob * 1000) / 10;
            return (
              <View key={i} style={[s.evRow, selIdx === i && { backgroundColor: 'rgba(200,168,75,0.05)' }]}>
                <Text style={s.evRowLbl} numberOfLines={1}>{l}</Text>
                <View style={s.evBarWrap}>
                  <View style={[s.evBarFill, { width: `${Math.min(100, pct)}%`, backgroundColor: pctCol(prob) }]} />
                </View>
                <Text style={[s.evPct, { color: pctCol(prob) }]}>{pct}%</Text>
              </View>
            );
          })}
        </View>
      )}

      <AdBanner style={{ marginTop: 4 }} />
      <View style={{ height: 20 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: C.bg },
  content: { padding: 11 },
  pullNum: { fontSize: 22, fontWeight: '700', color: C.gl, textAlign: 'center', marginVertical: 3, fontFamily: 'NotoSansJP_700Bold' },
  evInput: {
    backgroundColor: 'rgba(0,0,0,0.3)', borderWidth: 1, borderColor: C.bord,
    borderRadius: 6, padding: 6, fontSize: 15, fontWeight: '700',
    color: C.t, textAlign: 'center', fontFamily: 'NotoSansJP_700Bold',
  },
  banSwitch: {
    flexDirection: 'row', alignItems: 'center', gap: 11,
    marginBottom: 12, backgroundColor: C.bgc, borderWidth: 1,
    borderColor: C.bord, borderRadius: 10, padding: 10,
  },
  swTrack: { width: 52, height: 27, borderRadius: 14, borderWidth: 1, borderColor: C.bord, backgroundColor: 'rgba(0,0,0,0.4)', position: 'relative' },
  swThumb: { position: 'absolute', width: 21, height: 21, borderRadius: 11, backgroundColor: C.t3, top: 2, left: 3 },
  swThumbOn: { backgroundColor: C.gold, left: 27 },
  banN: { fontSize: 13, fontWeight: '700', color: C.t2, fontFamily: 'NotoSansJP_700Bold' },
  banSub: { fontSize: 9, color: C.t3, fontFamily: 'NotoSansJP_400Regular' },
  checkRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 9, backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bord, borderRadius: 9, marginBottom: 7 },
  chk: { width: 18, height: 18, borderRadius: 5, borderWidth: 1.5, borderColor: C.bord, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  chkOn: { backgroundColor: C.gd, borderColor: C.gold },
  checkTxt: { fontSize: 12, color: C.t, fontFamily: 'NotoSansJP_400Regular' },
  checkSub: { fontSize: 9, color: C.t3, marginTop: 1, fontFamily: 'NotoSansJP_400Regular' },
  capBtn: { flex: 1, paddingVertical: 6, borderRadius: 7, borderWidth: 1, borderColor: C.bord, backgroundColor: C.bgc2, alignItems: 'center' },
  capBtnAct: { borderColor: C.gold, backgroundColor: 'rgba(200,168,75,0.12)' },
  capTxt: { fontSize: 11, color: C.t2, fontFamily: 'NotoSansJP_400Regular' },
  rcCard: { backgroundColor: C.bgc, borderWidth: 1, borderColor: 'rgba(109,157,232,0.2)', borderRadius: 11, marginBottom: 11, overflow: 'hidden' },
  rcHdr: { backgroundColor: 'rgba(109,157,232,0.07)', padding: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(109,157,232,0.15)' },
  rcHdrTxt: { fontSize: 9, letterSpacing: 1, color: C.blue, textAlign: 'center', fontFamily: 'NotoSansJP_400Regular' },
  rcGoal: { fontSize: 12, color: C.gl, textAlign: 'center', padding: 8, fontFamily: 'NotoSerifJP_600SemiBold', borderBottomWidth: 1, borderBottomColor: C.bord },
  rcItem: { flex: 1, alignItems: 'center' },
  rcLbl: { fontSize: 9, color: C.t3, marginBottom: 2, fontFamily: 'NotoSansJP_400Regular' },
  rcVal: { fontSize: 16, fontWeight: '700', color: C.gl, fontFamily: 'NotoSansJP_700Bold' },
  rcSub: { fontSize: 9, color: C.t2, marginBottom: 6, fontFamily: 'NotoSansJP_400Regular' },
  rcBtn: { borderRadius: 6, borderWidth: 1, borderColor: C.gd, backgroundColor: 'rgba(200,168,75,0.08)', paddingVertical: 5, paddingHorizontal: 8 },
  rcBtnTxt: { fontSize: 9, color: C.gold, fontFamily: 'NotoSansJP_400Regular' },
  results: { backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bor, borderRadius: 11, marginBottom: 11, overflow: 'hidden' },
  resultsHdr: { backgroundColor: 'rgba(200,168,75,0.08)', padding: 8, borderBottomWidth: 1, borderBottomColor: C.bor },
  resultsHdrTxt: { fontSize: 9, letterSpacing: 1, color: C.gold, textAlign: 'center', fontFamily: 'NotoSansJP_400Regular' },
  evRow: { flexDirection: 'row', alignItems: 'center', padding: 7, borderBottomWidth: 1, borderBottomColor: C.bord, gap: 5 },
  evRowLbl: { width: 80, fontSize: 10, color: C.t2, fontFamily: 'NotoSansJP_400Regular' },
  evBarWrap: { flex: 1, height: 10, backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 5, overflow: 'hidden' },
  evBarFill: { height: '100%', borderRadius: 5 },
  evPct: { width: 36, textAlign: 'right', fontSize: 10, fontWeight: '700', fontFamily: 'NotoSansJP_700Bold' },
});
