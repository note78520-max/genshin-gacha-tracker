import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { C } from '../theme';

export default function ConfirmModal({ visible, msg, detail, onOK, onCancel }) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <TouchableOpacity style={styles.overlay} activeOpacity={1} onPress={onCancel}>
        <TouchableOpacity activeOpacity={1} style={styles.box}>
          <Text style={styles.msg}>{msg}</Text>
          {!!detail && <Text style={styles.detail}>{detail}</Text>}
          <View style={styles.row}>
            <TouchableOpacity style={styles.cancel} onPress={onCancel}>
              <Text style={styles.cancelTxt}>CANCEL</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.ok} onPress={onOK}>
              <Text style={styles.okTxt}>OK</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.78)',
    alignItems: 'center', justifyContent: 'center', padding: 20,
  },
  box: {
    backgroundColor: C.bgc, borderWidth: 1, borderColor: C.bor,
    borderRadius: 16, padding: 22, width: '100%', maxWidth: 320,
  },
  msg: {
    fontFamily: 'NotoSerifJP_600SemiBold', fontSize: 16, color: C.gl,
    textAlign: 'center', marginBottom: 6,
  },
  detail: {
    fontSize: 12, color: C.t2, textAlign: 'center',
    marginBottom: 18, lineHeight: 20,
  },
  row: { flexDirection: 'row', gap: 10 },
  cancel: {
    flex: 1, padding: 11, borderRadius: 9,
    borderWidth: 1, borderColor: C.bord, alignItems: 'center',
  },
  cancelTxt: { fontSize: 13, color: C.t2, fontFamily: 'NotoSansJP_400Regular' },
  ok: {
    flex: 1, padding: 11, borderRadius: 9,
    borderWidth: 1, borderColor: C.gd,
    backgroundColor: 'rgba(200,168,75,0.12)', alignItems: 'center',
  },
  okTxt: {
    fontSize: 13, color: C.gl, fontWeight: '700',
    fontFamily: 'NotoSansJP_700Bold',
  },
});
