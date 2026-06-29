/**
 * 报错反馈列表 — 冯建勋查看所有用户的BUG提交
 */
import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../src/components/FixedHeader';
import { colors, spacing, radius, fontSize, shadow } from '../src/theme';

interface BugItem { user: string; phone: string; text: string; time: string; }

function getBugs(): BugItem[] {
  try { return JSON.parse(sessionStorage.getItem('bugs') || '[]'); }
  catch { return []; }
}

export default function BugReportsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [bugs, setBugs] = useState<BugItem[]>(getBugs);

  useFocusEffect(useCallback(() => { setBugs(getBugs()); }, []));

  const handleGoBack = useCallback(() => router.back(), [router]);

  return (
    <View style={styles.container}>
      <FixedHeader />
      <View style={styles.backRow}>
        <TouchableOpacity style={styles.backBtn} onPress={handleGoBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
          <Text style={styles.backText}>返回</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>报错反馈</Text>
        <Text style={styles.count}>{bugs.length}条</Text>
      </View>
      <FlatList
        data={bugs}
        keyExtractor={(_, i) => String(i)}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20, paddingHorizontal: spacing.md, paddingTop: spacing.sm }}
        ListEmptyComponent={
          <View style={styles.empty}><Text style={styles.emptyIcon}>✅</Text><Text style={styles.emptyTitle}>暂无报错信息</Text></View>
        }
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardUser}>{item.user}</Text>
              <Text style={styles.cardPhone}>{item.phone}</Text>
              <Text style={styles.cardIndex}>#{bugs.length - index}</Text>
            </View>
            <Text style={styles.cardText}>{item.text}</Text>
            <Text style={styles.cardTime}>{item.time}</Text>
          </View>
        )}
        ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  backBtn: { flexDirection: 'row', alignItems: 'center' },
  backText: { fontSize: fontSize.md, color: colors.primary, marginLeft: -spacing.xs },
  pageTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  count: { fontSize: fontSize.xs, color: colors.textSecondary },
  card: { backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, ...shadow.card },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, gap: spacing.sm },
  cardUser: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  cardPhone: { fontSize: fontSize.xs, color: colors.textSecondary },
  cardIndex: { fontSize: fontSize.xs, color: colors.textTertiary, marginLeft: 'auto' },
  cardText: { fontSize: fontSize.md, color: colors.text, lineHeight: 22, marginBottom: spacing.sm },
  cardTime: { fontSize: fontSize.xs, color: colors.textTertiary },
  empty: { paddingVertical: 80, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: spacing.md },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
});
