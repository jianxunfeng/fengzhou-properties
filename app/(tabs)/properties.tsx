/**
 * 房源Tab — 直接展示筛选+列表
 */
import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FixedHeader from '../../src/components/FixedHeader';
import SearchBar from '../../src/components/SearchBar';
import FilterBar from '../../src/components/FilterBar';
import PropertyCard from '../../src/components/PropertyCard';
import { usePropertyStore } from '../../src/stores/propertyStore';
import { Property } from '../../src/types';
import { colors, spacing, fontSize } from '../../src/theme';

export default function PropertiesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { district, tag, priceRange, community, from } = useLocalSearchParams<{ district?: string; tag?: string; priceRange?: string; community?: string; from?: string }>();

  const {
    filteredProperties,
    filter,
    setFilter,
    clearFilter,
    searchByKeyword,
    setCurrentProperty,
    toggleFavorite,
    isFavorite,
    loadProperties,
  } = usePropertyStore();

  // 从首页/地图跳转过来时应用筛选参数
  useEffect(() => {
    const updates: any = {};
    if (district) updates.district = district;
    if (tag) updates.tag = tag as any;
    if (priceRange) updates.priceRange = priceRange;
    if (community) updates.keyword = community;
    if (Object.keys(updates).length > 0) {
      setFilter(updates);
      loadProperties();
    }
  }, [district, tag, priceRange, community]);

  const [refreshing, setRefreshing] = useState(false);

  const handleSearch = useCallback((keyword: string) => { searchByKeyword(keyword); }, [searchByKeyword]);
  const handleFilterChange = useCallback((partial: any) => { setFilter(partial); loadProperties(); }, [setFilter, loadProperties]);
  const handleClearAll = useCallback(() => {
    clearFilter();
    // 清除 URL 参数中的小区名
    if (community || district || tag || priceRange) {
      router.replace('/properties');
    }
  }, [clearFilter, community, district, tag, priceRange, router]);

  const hasActiveFilter = filter.district || filter.tag || filter.commercialArea || filter.subwayStation || filter.keyword || filter.areaRange || filter.roomCount || filter.priceRange || !!community;

  const handlePropertyPress = useCallback(
    (property: Property) => {
      setCurrentProperty(property.id);
      router.push(`/property-detail?id=${property.id}`);
    },
    [setCurrentProperty, router]
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    loadProperties();
    setRefreshing(false);
  }, [loadProperties]);

  const priceLabel = filter.priceRange ? (() => { const [min,max] = filter.priceRange.split('-'); return max === '999' ? `${min}万以上` : `${min}-${max}万`; })() : '';

  const renderHeader = () => (
    <View>
      <View style={{ paddingTop: spacing.md }}>
        <SearchBar onSearch={handleSearch} />
      </View>
      <FilterBar filter={filter} onFilterChange={handleFilterChange} />
      {hasActiveFilter && (
        <View style={styles.activeFilterRow}>
          <View style={styles.activeFilterChips}>
            {community ? <TouchableOpacity style={styles.activeChip} onPress={() => router.replace('/properties')}><Text style={styles.activeChipText}>小区: {community} ✕</Text></TouchableOpacity> : null}
            {filter.keyword && filter.keyword !== community ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ keyword: null })}><Text style={styles.activeChipText}>"{filter.keyword}" ✕</Text></TouchableOpacity> : null}
            {filter.district ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ district: null })}><Text style={styles.activeChipText}>{filter.district} ✕</Text></TouchableOpacity> : null}
            {filter.tag ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ tag: null })}><Text style={styles.activeChipText}>{filter.tag} ✕</Text></TouchableOpacity> : null}
            {filter.commercialArea ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ commercialArea: null })}><Text style={styles.activeChipText}>{filter.commercialArea} ✕</Text></TouchableOpacity> : null}
            {filter.subwayStation ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ subwayStation: null, subwayLine: null })}><Text style={styles.activeChipText}>{filter.subwayStation} ✕</Text></TouchableOpacity> : null}
            {filter.areaRange ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ areaRange: null })}><Text style={styles.activeChipText}>{filter.areaRange} ✕</Text></TouchableOpacity> : null}
            {filter.roomCount ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ roomCount: null })}><Text style={styles.activeChipText}>{filter.roomCount} ✕</Text></TouchableOpacity> : null}
            {filter.priceRange ? <TouchableOpacity style={styles.activeChip} onPress={() => handleFilterChange({ priceRange: null })}><Text style={styles.activeChipText}>{priceLabel} ✕</Text></TouchableOpacity> : null}
            <TouchableOpacity onPress={handleClearAll}><Text style={styles.clearText}>清除全部</Text></TouchableOpacity>
          </View>
        </View>
      )}
      <View style={styles.resultBar}>
        <Text style={styles.resultText}>
          共找到 <Text style={styles.resultCount}>{filteredProperties.length}</Text> 套房源
        </Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🏠</Text>
      <Text style={styles.emptyTitle}>暂无符合条件的房源</Text>
      <Text style={styles.emptySubtitle}>试试调整筛选条件</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FixedHeader />
      <FlatList
        data={filteredProperties}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={handlePropertyPress}
            isFavorite={isFavorite(item.id)}
            onToggleFavorite={toggleFavorite}
          />
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ItemSeparatorComponent={() => <View style={{ height: 2 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: 20,
  },
  resultBar: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  resultText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  resultCount: {
    color: colors.accent,
    fontWeight: '600',
  },
  emptyContainer: {
    paddingVertical: 80,
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptySubtitle: { fontSize: fontSize.sm, color: colors.textSecondary },
  activeFilterRow: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs },
  activeFilterChips: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs },
  activeChip: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 12, backgroundColor: colors.primary },
  activeChipText: { fontSize: 11, color: '#fff' },
  clearText: { fontSize: fontSize.xs, color: colors.accent, fontWeight: '500', marginLeft: spacing.xs },
});
