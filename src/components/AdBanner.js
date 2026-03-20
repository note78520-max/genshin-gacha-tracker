import React from 'react';
import { View } from 'react-native';

export default function AdBanner({ style }) {
  return <View style={[{ height: 0 }, style]} />;
}