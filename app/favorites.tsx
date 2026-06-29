/**
 * 我的收藏 — 显示已收藏房源列表
 */
import { useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../src/components/FixedHeader';
import PropertyCard from '../src/components/PropertyCard';
import { usePropertyStore } from '../src/stores/propertyStore';
import { Property } from '../src/types';
import { colors, spacing, fontSize } from '../src/theme';

export default function FavoritesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { allProperties, favorites, toggleFavorite, isFavorite, setCurrentProperty } = usePropertyStore();

  const favProperties = allProperties.filter(p => favorites.has(p.id));

  const handleGoBack = useCallback(() => router.back(), [router]);
  const handlePropertyPress = useCallback((property: Property) => {
    setCurrentProperty(property.id);
    router.push(`/property-detail?id=${property.id}`);
  }, [setCurrentProperty, router]);

  return (
    <View style={styles.container}>
      <FixedHeader />
      <View style={styles.backRow}>
        <TouchableOpacity style={styles.backBtn} onPress={handleGoBack} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
          <Text style={styles.backText}>返回</Text>
        </TouchableOpacity>
        <Text style={styles.pageTitle}>我的收藏</Text>
        <View style={{ width: 60 }} />
      </View>
      <FlatList
        data={favProperties}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <PropertyCard property={item} onPress={handlePropertyPress} isFavorite={isFavorite(item.id)} onToggleFavorite={toggleFavorite} />
        )}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💝</Text>
            <Text style={styles.emptyTitle}>暂无收藏房源</Text>
            <Text style={styles.emptySubtitle}>浏览房源时点击♡即可收藏</Text>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 2 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.md },
  backText: { fontSize: fontSize.md, color: colors.primary, marginLeft: -spacing.xs },
  pageTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  empty: { paddingVertical: 80, alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: spacing.md },
  emptyTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginBottom: spacing.xs },
  emptySubtitle: { fontSize: fontSize.sm, color: colors.textSecondary },
});
