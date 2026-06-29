/**
 * 地图页 — 直接跳转到独立 map.html 页面
 */
import { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { colors, spacing, fontSize } from '../src/theme';

export default function MapScreen() {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.location.href = '/map.html';
    }
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={styles.text}>正在打开地图...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.background, gap: spacing.md,
  },
  text: { fontSize: fontSize.md, color: colors.textSecondary },
});
