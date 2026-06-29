/**
 * 首页 — 搜索、行政区、快捷筛选、精品推荐
 */
import { useCallback, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FixedHeader from '../../src/components/FixedHeader';
import SearchBar from '../../src/components/SearchBar';
import DistrictChips from '../../src/components/DistrictChips';
import QuickFilterChips, { quickFilters } from '../../src/components/QuickFilterChips';
import PropertyCard from '../../src/components/PropertyCard';
import { usePropertyStore } from '../../src/stores/propertyStore';
import { Property, PropertyTag } from '../../src/types';
import { colors, spacing, fontSize, radius } from '../../src/theme';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity, ScrollView } from 'react-native';

const priceRanges = [
  { label: '30万以下', range: '0-30' },
  { label: '30-50万', range: '30-50' },
  { label: '50-70万', range: '50-70' },
  { label: '70-90万', range: '70-90' },
  { label: '90-120万', range: '90-120' },
  { label: '120万以上', range: '120-999' },
];

function PriceRangeChips({ onSelect }: { onSelect: (range: string) => void }) {
  return (
    <View style={{ marginTop: spacing.md }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: spacing.md, gap: spacing.sm }}>
        {priceRanges.map((item) => (
          <TouchableOpacity key={item.range}
            style={{
              flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm + 2, borderRadius: radius.full,
              backgroundColor: colors.chipBg, borderWidth: 1, borderColor: colors.border, gap: spacing.xs,
            }}
            onPress={() => onSelect(item.range)} activeOpacity={0.7}>
            <Ionicons name="cash-outline" size={16} color={colors.primary} />
            <Text style={{ fontSize: fontSize.sm, color: colors.text }}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    allProperties,
    searchByKeyword,
    setCurrentProperty,
    toggleFavorite,
    isFavorite,
    loadProperties,
  } = usePropertyStore();

  // 本地按钮高亮状态（不干扰全局筛选）
  const [localDistrict, setLocalDistrict] = useState<string | null>(null);
  const [localTag, setLocalTag] = useState<PropertyTag | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // 精品推荐：排除已下架，按上架日期排序
  const featuredProperties = allProperties
    .filter((p) => p.status === '在售')
    .sort((a, b) => new Date(b.listedDate).getTime() - new Date(a.listedDate).getTime());

  const handleSearch = useCallback(
    (keyword: string) => {
      searchByKeyword(keyword);
      router.push('/property-list');
    },
    [searchByKeyword, router]
  );

  const handleDistrictSelect = useCallback(
    (district: string) => {
      setLocalDistrict(district);
      router.push(`/properties?district=${encodeURIComponent(district)}`);
      // 返回首页时取消高亮
      setTimeout(() => setLocalDistrict(null), 500);
    },
    [router]
  );

  const handleTagSelect = useCallback(
    (tag: PropertyTag) => {
      setLocalTag(tag);
      router.push(`/properties?tag=${encodeURIComponent(tag)}`);
      setTimeout(() => setLocalTag(null), 500);
    },
    [router]
  );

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

  const renderHeader = () => (
    <View>
      {/* 搜索栏 */}
      <View style={{ paddingTop: spacing.md }}>
        <SearchBar onSearch={handleSearch} />
      </View>

      {/* 行政区 — 第一行 */}
      <DistrictChips selectedDistrict={localDistrict} onSelect={handleDistrictSelect} />

      {/* 快捷筛选 — 第二行（不含室型） */}
      <QuickFilterChips selectedTag={localTag} onSelect={handleTagSelect}
        filters={quickFilters.filter(f => !['1室','2室','3室及以上'].includes(f.tag))}
      />

      {/* 室型筛选 — 第三行 */}
      <QuickFilterChips selectedTag={localTag} onSelect={handleTagSelect}
        filters={quickFilters.filter(f => ['1室','2室','3室及以上'].includes(f.tag))}
      />

      {/* 总价筛选 — 第四行 */}
      <PriceRangeChips onSelect={(range) => {
        router.push(`/properties?priceRange=${encodeURIComponent(range)}`);
      }} />

      {/* 精品推荐标题 */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>精品推荐</Text>
        <Text style={styles.sectionCount}>{featuredProperties.length}套房源</Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>暂无房源数据</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* 固定顶栏 */}
      <FixedHeader />

      {/* 内容区 */}
      <FlatList
        data={featuredProperties}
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
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.text,
  },
  sectionCount: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: fontSize.md,
    color: colors.textTertiary,
  },
});
