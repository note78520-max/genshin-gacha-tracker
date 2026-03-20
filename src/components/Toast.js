import React, { useEffect, useRef } from 'react';
import { Animated, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, TAB_BAR_HEIGHT } from '../theme';

export default function Toast({ message }) {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!message) return;
    Animated.sequence([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.delay(2000),
      Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [message]);

  if (!message) return null;

  return (
    <Animated.View style={[styles.toast, { bottom: TAB_BAR_HEIGHT + insets.bottom + 10, opacity }]}>
      <Text style={styles.txt}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute', alignSelf: 'center',
    backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bor,
    borderRadius: 10, paddingVertical: 9, paddingHorizontal: 16,
    zIndex: 400, maxWidth: '92%',
  },
  txt: { fontSize: 12, color: C.gl, fontFamily: 'NotoSansJP_400Regular' },
});
