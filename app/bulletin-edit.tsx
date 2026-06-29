/**
 * 公告编辑页 — 冯建勋专属
 */
import { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../src/components/FixedHeader';
import { colors, spacing, radius, fontSize } from '../src/theme';

function getBulletin(): string {
  try { return sessionStorage.getItem('bulletin') || ''; } catch { return ''; }
}

export default function BulletinEditScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(getBulletin);

  const handleSave = useCallback(() => {
    sessionStorage.setItem('bulletin', text.trim());
    // 触发storage事件通知其他组件
    window.dispatchEvent(new Event('storage'));
    Alert.alert('保存成功', '公告已更新，所有页面将实时显示');
    router.back();
  }, [text, router]);

  const handleClear = useCallback(() => {
    setText('');
    sessionStorage.setItem('bulletin', '');
    window.dispatchEvent(new Event('storage'));
    Alert.alert('已清除', '公告已清空');
    router.back();
  }, [router]);

  return (
    <View style={styles.container}>
      <FixedHeader />
      <View style={[styles.backRow, { paddingTop: insets.top > 0 ? 0 : spacing.sm }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
          <Text style={styles.backText}>返回</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>发布公告</Text>
        <View style={{ width: 60 }} />
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>公告内容</Text>
        <Text style={styles.hint}>公告将显示在每个页面的固定顶栏下方，所有用户可见</Text>
        <TextInput
          style={styles.input}
          value={text}
          onChangeText={setText}
          placeholder="请输入公告内容..."
          placeholderTextColor={colors.textTertiary}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.9}>
            <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
            <Text style={styles.saveText}>发布公告</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
            <Text style={styles.clearText}>清空公告</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  backText: { fontSize: fontSize.md, color: colors.primary, marginLeft: -spacing.xs },
  pageTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  section: { backgroundColor: colors.surface, margin: spacing.md, padding: spacing.md, borderRadius: radius.md },
  label: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  hint: { fontSize: fontSize.xs, color: colors.textSecondary, marginBottom: spacing.md },
  input: { backgroundColor: colors.chipBg, borderRadius: radius.sm, padding: spacing.md, fontSize: fontSize.md, color: colors.text, minHeight: 100, borderWidth: 1, borderColor: colors.border },
  btnRow: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.md },
  saveBtn: { flex: 1, flexDirection: 'row', backgroundColor: colors.accent, borderRadius: radius.lg, paddingVertical: spacing.md, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  saveText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
  clearBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.md, borderRadius: radius.lg, backgroundColor: colors.chipBg, alignItems: 'center', justifyContent: 'center' },
  clearText: { color: colors.textSecondary, fontSize: fontSize.md },
});
