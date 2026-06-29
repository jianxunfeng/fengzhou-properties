/**
 * 快捷筛选横向滑动选择器
 */
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, radius, fontSize } from '../theme';
import { PropertyTag } from '../types';

interface QuickFilterItem {
  tag: PropertyTag;
  icon: keyof typeof Ionicons.glyphMap;
  label?: string;
}

export const quickFilters: QuickFilterItem[] = [
  { tag: '新上房源', icon: 'timer-outline', label: '新上房源(5天内)' },
  { tag: '一楼带花园', icon: 'leaf-outline', label: '一楼带花园(含底跃)' },
  { tag: '露台', icon: 'sunny-outline' },
  { tag: '顶跃', icon: 'arrow-up-outline' },
  { tag: '近商圈', icon: 'cart-outline' },
  { tag: '近地铁', icon: 'train-outline' },
  { tag: '学区房', icon: 'school-outline' },
  { tag: '电梯洋房', icon: 'flower-outline' },
  { tag: '1室', icon: 'home-outline', label: '1室' },
  { tag: '2室', icon: 'home-outline', label: '2室' },
  { tag: '3室及以上', icon: 'home-outline', label: '3室及以上' },
  { tag: '预售房源', icon: 'construct-outline', label: '预售房源（正在装修中）' },
];

interface QuickFilterChipsProps {
  selectedTag: PropertyTag | null;
  onSelect: (tag: PropertyTag) => void;
  filters?: QuickFilterItem[];
}

export default function QuickFilterChips({ selectedTag, onSelect, filters }: QuickFilterChipsProps) {
  const items = filters || quickFilters;
  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        decelerationRate="fast"
      >
        {items.map((item) => {
          const isSelected = selectedTag === item.tag;
          return (
            <TouchableOpacity
              key={item.tag}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onSelect(item.tag)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={item.icon}
                size={16}
                color={isSelected ? colors.surface : colors.primary}
              />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {item.label || item.tag}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.full,
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.text,
  },
  chipTextSelected: {
    color: colors.surface,
    fontWeight: '500',
  },
});
