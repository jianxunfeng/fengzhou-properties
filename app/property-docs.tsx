/**
 * 房源单页面 — 直接显示第一份文档 + 返回首页
 */
import { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../src/components/FixedHeader';
import { colors, spacing, fontSize, shadow } from '../src/theme';

interface DocItem { id: string; title: string; filename: string; uploadTime: string; size: string; }

const DEFAULT_DOCS: DocItem[] = [
  { id: 'doc-001', title: '万科金域长春 - 3室2厅 120㎡', filename: 'doc-001.html', uploadTime: '2026-06-01 14:30', size: '12KB' },
  { id: 'doc-002', title: '保利天汇 - 4室2厅 198㎡', filename: 'doc-002.html', uploadTime: '2026-06-03 09:15', size: '11KB' },
];

function getStoredDocs(): DocItem[] {
  try { const s = sessionStorage.getItem('property_docs'); return s ? JSON.parse(s) : DEFAULT_DOCS; }
  catch { return DEFAULT_DOCS; }
}

export default function PropertyDocsScreen() {
  const router = useRouter();
  const [docs] = useState<DocItem[]>(getStoredDocs);
  const [selectedDoc] = useState<DocItem | null>(docs[0] || null);

  if (!selectedDoc) {
    return (
      <View style={styles.container}>
        <FixedHeader />
        <View style={styles.empty}><Text style={styles.emptyText}>暂无房源单</Text></View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FixedHeader />
      <View style={styles.backRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.push('/')} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
          <Text style={styles.backText}>返回首页</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle} numberOfLines={1}>{selectedDoc.title}</Text>
        <View style={{ width: 60 }} />
      </View>
      <iframe src={`/${selectedDoc.filename}`} style={{ flex: 1, width: '100%', border: 'none' }} title={selectedDoc.title} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.md },
  backText: { fontSize: fontSize.md, color: colors.primary, marginLeft: -spacing.xs },
  pageTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, flex: 1, textAlign: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { fontSize: fontSize.md, color: colors.textTertiary },
});
