/**
 * 固定顶栏 — Logo + 房源单 + 房间密码 + 客户经理
 */
import { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking, Platform, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, fontSize, shadow, radius } from '../theme';

function getBulletin(): string {
  try { return sessionStorage.getItem('bulletin') || ''; } catch { return ''; }
}

export default function FixedHeader() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [bulletin, setBulletin] = useState(getBulletin);

  useEffect(() => {
    const onStorage = () => setBulletin(getBulletin());
    window.addEventListener('storage', onStorage);
    // Poll for sessionStorage changes (same-tab)
    const interval = setInterval(() => { const b = getBulletin(); if (b !== bulletin) setBulletin(b); }, 2000);
    return () => { window.removeEventListener('storage', onStorage); clearInterval(interval); };
  }, [bulletin]);

  const handleCall = async () => {
    const phoneNumber = '15543115886';
    const url = Platform.OS === 'android' ? `tel:${phoneNumber}` : `telprompt:${phoneNumber}`;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('提示', '当前设备不支持拨打电话');
      }
    } catch {
      Alert.alert('提示', '拨打电话失败，请手动拨打 15543115886');
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }]}>
      <View style={styles.inner}>
        {/* 左侧 Logo */}
        <View style={styles.left}>
          <View style={styles.logoBox}>
            <Ionicons name="home" size={22} color={colors.primary} />
          </View>
          <Text style={styles.brandName}>风舟房源</Text>
        </View>

        {/* 中间 — 房源单按钮 + 房间密码 */}
        <View style={styles.center}>
          <TouchableOpacity style={styles.docBtn} onPress={() => router.push('/property-docs')} activeOpacity={0.7}>
            <Ionicons name="document-text-outline" size={14} color="#fff" />
            <Text style={styles.docBtnText}>房源单</Text>
          </TouchableOpacity>
          <View style={styles.pwdBox}>
            <Text style={styles.pwdText}>房间密码：077077</Text>
          </View>
        </View>

        {/* 右侧 客户经理 */}
        <TouchableOpacity style={styles.right} onPress={handleCall} activeOpacity={0.7}>
          <View style={styles.managerInfo}>
            <Text style={styles.managerLabel}>客户经理</Text>
            <Text style={styles.managerName}>冯建勋</Text>
          </View>
          <View style={styles.phoneBtn}>
            <Ionicons name="call" size={14} color={colors.surface} />
          </View>
        </TouchableOpacity>
      </View>
      {bulletin ? (
        <View style={styles.bulletinBar}>
          <Ionicons name="notifications-outline" size={14} color="#fff" />
          <Text style={styles.bulletinText} numberOfLines={1}>{bulletin}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    ...shadow.header,
  },
  inner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 44,
  },
  left: { flexDirection: 'row', alignItems: 'center' },
  logoBox: {
    width: 34, height: 34, borderRadius: 8,
    backgroundColor: colors.warm, alignItems: 'center', justifyContent: 'center',
  },
  brandName: {
    fontSize: fontSize.lg, fontWeight: '600', color: colors.text,
    marginLeft: spacing.sm, letterSpacing: 0.5,
  },
  center: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.xs,
  },
  docBtn: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 10, paddingVertical: 5,
    backgroundColor: colors.primary, borderRadius: radius.full,
    gap: 4,
  },
  docBtnText: { fontSize: 12, color: '#fff', fontWeight: '500' },
  pwdBox: {
    paddingHorizontal: 8, paddingVertical: 5,
    backgroundColor: colors.accent, borderRadius: radius.full,
  },
  pwdText: {
    fontSize: 12, color: '#fff', fontWeight: '700', letterSpacing: 1,
  },
  right: { flexDirection: 'row', alignItems: 'center' },
  managerInfo: { alignItems: 'flex-end', marginRight: spacing.sm },
  managerLabel: { fontSize: 10, color: colors.textSecondary, lineHeight: 14 },
  managerName: { fontSize: fontSize.sm, fontWeight: '500', color: colors.text, lineHeight: 18 },
  phoneBtn: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center',
  },
  bulletinBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: colors.accent, paddingHorizontal: spacing.md, paddingVertical: 4,
    gap: spacing.sm, marginTop: spacing.xs, marginBottom: -spacing.xs,
    borderRadius: 4,
  },
  bulletinText: { flex: 1, color: '#fff', fontSize: 12, fontWeight: '500' },
});
