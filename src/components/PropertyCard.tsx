/**
 * 房源卡片组件 — 用于列表展示
 * 左侧图片，右侧信息
 */
import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Property } from '../types';
import { colors, spacing, radius, fontSize, shadow } from '../theme';
import { formatPrice, formatLayout } from '../utils/format';

interface PropertyCardProps {
  property: Property;
  onPress: (property: Property) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (id: string) => void;
}

export default function PropertyCard({
  property,
  onPress,
  isFavorite = false,
  onToggleFavorite,
}: PropertyCardProps) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(property)}
      activeOpacity={0.95}
    >
      {/* 左侧图片 */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: property.images[0] || 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=400' }}
          style={styles.image}
          resizeMode="cover"
        />
        {property.tags.includes('新上房源') && (
          <View style={styles.newTag}>
            <Text style={styles.newTagText}>新上</Text>
          </View>
        )}
        {property.tags.includes('顶跃') && (
          <View style={styles.topTag}>
            <Text style={styles.newTagText}>顶跃</Text>
          </View>
        )}
        {property.tags.includes('一楼带花园') && (
          <View style={styles.gardenTag}>
            <Text style={styles.newTagText}>花园</Text>
          </View>
        )}
      </View>

      {/* 右侧信息 */}
      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text style={styles.location} numberOfLines={1}>
            {property.district}·{property.street}
          </Text>
          {onToggleFavorite && (
            <TouchableOpacity
              onPress={() => onToggleFavorite(property.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={20}
                color={isFavorite ? colors.accent : colors.textTertiary}
              />
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.community} numberOfLines={1}>
          {property.communityName}
        </Text>

        <Text style={styles.layout}>
          {formatLayout(property.rooms, property.halls, property.bathrooms)} · {property.area}㎡
        </Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatPrice(property.price)}</Text>
          <Text style={styles.unitPrice}>{property.unitPrice.toLocaleString()}元/㎡</Text>
        </View>

        <View style={styles.tagRow}>
          {property.tags.slice(0, 2).map((tag) => (
            <View key={tag} style={styles.tag}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    marginHorizontal: spacing.md,
    marginVertical: spacing.xs + 2,
    overflow: 'hidden',
    ...shadow.card,
  },
  imageContainer: {
    width: 120,
    height: 130,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
    borderTopLeftRadius: radius.md,
    borderBottomLeftRadius: radius.md,
  },
  newTag: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    backgroundColor: colors.tagNew,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  topTag: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    backgroundColor: colors.accent,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  gardenTag: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    backgroundColor: colors.success,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.xs,
  },
  newTagText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  info: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  location: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
    flex: 1,
    marginRight: spacing.xs,
  },
  community: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
    marginTop: 2,
  },
  layout: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginTop: spacing.xs,
    gap: spacing.sm,
  },
  price: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.accent,
  },
  unitPrice: {
    fontSize: fontSize.xs,
    color: colors.textSecondary,
  },
  tagRow: {
    flexDirection: 'row',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  tag: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.xs,
    backgroundColor: colors.warm,
  },
  tagText: {
    fontSize: 10,
    color: colors.warmDark,
  },
});
