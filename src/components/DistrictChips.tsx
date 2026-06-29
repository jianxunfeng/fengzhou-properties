/**
 * 行政区横向滑动选择器
 */
import React, { useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { colors, spacing, radius, fontSize } from '../theme';
import { districts } from '../data/districts';

interface DistrictChipsProps {
  selectedDistrict: string | null;
  onSelect: (district: string) => void;
}

export default function DistrictChips({ selectedDistrict, onSelect }: DistrictChipsProps) {
  const scrollRef = useRef<ScrollView>(null);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        decelerationRate="fast"
        snapToInterval={80}
      >
        {districts.map((district) => {
          const isSelected = selectedDistrict === district;
          return (
            <TouchableOpacity
              key={district}
              style={[styles.chip, isSelected && styles.chipSelected]}
              onPress={() => onSelect(district)}
              activeOpacity={0.7}
            >
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {district}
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
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.full,
    backgroundColor: colors.chipBg,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: fontSize.sm,
    color: colors.text,
    fontWeight: '400',
  },
  chipTextSelected: {
    color: colors.surface,
    fontWeight: '500',
  },
});
