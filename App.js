import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, StyleSheet, StatusBar, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Text } from 'react-native';
import {
  useFonts,
  NotoSansJP_300Light,
  NotoSansJP_400Regular,
  NotoSansJP_500Medium,
  NotoSansJP_700Bold,
} from '@expo-google-fonts/noto-sans-jp';
import {
  NotoSerifJP_400Regular,
  NotoSerifJP_600SemiBold,
} from '@expo-google-fonts/noto-serif-jp';

import { loadState, saveState } from './src/storage';
import { C, TAB_BAR_HEIGHT } from './src/theme';
import Toast from './src/components/Toast';
import ConfirmModal from './src/components/ConfirmModal';
import RecordScreen from './src/screens/RecordScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import EVScreen from './src/screens/EVScreen';
import CalcScreen from './src/screens/CalcScreen';
import HelpScreen from './src/screens/HelpScreen';

const Tab = createBottomTabNavigator();

const now = new Date();
const DEFAULT_STATE = {
  primogems: 0, fates: 0,
  qpP: [1, 10, 50, 160], qpF: [1, 3, 5, 10],
  recordMode: 'combined',
  dailyRecords: {},
  calYear: now.getFullYear(), calMonth: now.getMonth(), selDate: null,
  calTargetCharP: 0, calTargetWpnP: 0, calTargetManualP: 0, calTgtFateConv: false,
  evUseTracker: false, evPulls: '', evBanner: 'character',
  evPity: 0, evGuaranteed: false, evCapture: 0,
  evEpitomized: 0, evWpnTarget: 'one',
  evConst: 0, evRefine: 0, evResults: null,
  calcExpr: '', calcResult: null, calcHasResult: false,
  calcRecallUsed: false, calcRecallType: null,
};

const TAB_ICONS = { 記録: '💎', カレンダー: '📅', 期待値: '⭐', 電卓: '🔢', ヘルプ: '❓' };

export default function App() {
  const [fontsLoaded] = useFonts({
    NotoSansJP_300Light,
    NotoSansJP_400Regular,
    NotoSansJP_500Medium,
    NotoSansJP_700Bold,
    NotoSerifJP_400Regular,
    NotoSerifJP_600SemiBold,
  });
  const [appState, setAppState] = useState(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [dlg, setDlg] = useState(null);
  const toastRef = useRef(null);

  useEffect(() => {
    loadState().then(saved => {
      if (saved && Object.keys(saved).length > 0)
        setAppState(prev => ({ ...prev, ...saved }));
      setLoading(false);
    });
  }, []);

  const update = useCallback((patch) => {
    setAppState(prev => {
      const next = typeof patch === 'function' ? patch(prev) : { ...prev, ...patch };
      saveState(next);
      return next;
    });
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToast(''), 2600);
  }, []);

  const showConfirm = useCallback((msg, detail, onOK) => setDlg({ msg, detail, onOK }), []);
  const hideConfirm = useCallback(() => setDlg(null), []);

  if (!fontsLoaded || loading) return null;

  const screenProps = { state: appState, update, showConfirm, showToast };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />
      <NavigationContainer theme={{ colors: { background: C.bg } }}>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            tabBarIcon: () => (
              <Text style={{ fontSize: 18 }}>{TAB_ICONS[route.name] || '●'}</Text>
            ),
            tabBarLabel: route.name,
            tabBarActiveTintColor: C.gl,
            tabBarInactiveTintColor: C.t3,
            tabBarStyle: {
            backgroundColor: C.bgc,
            borderTopColor: C.bord,
            height: 68,
            paddingBottom: 14,
            paddingTop: 6,
            },
            tabBarLabelStyle: {
              fontFamily: 'NotoSansJP_400Regular',
              fontSize: 9,
            },
            headerShown: true,
            headerStyle: { backgroundColor: C.bgc, borderBottomColor: C.bor, borderBottomWidth: 1 },
            headerTintColor: C.gl,
            headerTitleStyle: { fontFamily: 'NotoSerifJP_600SemiBold', fontSize: 16, letterSpacing: 2 },
            headerTitle: '原神 ガチャ禁トラッカー',
            headerTitleAlign: 'center',
          })}>
          <Tab.Screen name="記録">
            {() => <RecordScreen {...screenProps} />}
          </Tab.Screen>
          <Tab.Screen name="カレンダー">
            {() => <CalendarScreen {...screenProps} />}
          </Tab.Screen>
          <Tab.Screen name="期待値">
            {() => <EVScreen {...screenProps} />}
          </Tab.Screen>
          <Tab.Screen name="電卓">
            {() => <CalcScreen {...screenProps} />}
          </Tab.Screen>
          <Tab.Screen name="ヘルプ">
            {() => <HelpScreen />}
          </Tab.Screen>
        </Tab.Navigator>
      </NavigationContainer>
      <Toast message={toast} />
      {dlg && (
        <ConfirmModal
          visible={!!dlg}
          msg={dlg.msg}
          detail={dlg.detail}
          onOK={() => { dlg.onOK(); hideConfirm(); }}
          onCancel={hideConfirm}
        />
      )}
    </SafeAreaProvider>
  );
}
