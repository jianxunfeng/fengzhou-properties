/**
 * 搜索栏组件
 * 支持placeholder轮播 + 地图图标入口
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Text,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { colors, spacing, radius, fontSize } from '../theme';

interface SearchBarProps {
  onSearch?: (keyword: string) => void;
}

const placeholders = [
  '输入小区名',
  '输入行政区',
  '输入地铁站',
  '输入商圈',
];

export default function SearchBar({ onSearch }: SearchBarProps) {
  const router = useRouter();
  const [keyword, setKeyword] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  // Placeholder 轮播动画
  useEffect(() => {
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleSubmit = () => {
    if (keyword.trim() && onSearch) {
      onSearch(keyword.trim());
    }
  };

  const handleMapPress = () => {
    router.push('/map');
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputWrapper}>
        <Ionicons name="search" size={18} color={colors.textSecondary} style={styles.icon} />
        <TextInput
          style={styles.input}
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={handleSubmit}
          returnKeyType="search"
          placeholderTextColor={colors.textTertiary}
          placeholder=""
        />
        {!keyword && (
          <Animated.Text
            style={[styles.placeholderText, { opacity: fadeAnim }]}
            pointerEvents="none"
          >
            {placeholders[placeholderIndex]}
          </Animated.Text>
        )}
      </View>
      <TouchableOpacity style={styles.mapBtn} onPress={handleMapPress} activeOpacity={0.7}>
        <Ionicons name="map-outline" size={22} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 42,
    backgroundColor: colors.chipBg,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    position: 'relative',
  },
  icon: {
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: fontSize.md,
    color: colors.text,
    zIndex: 2,
  },
  placeholderText: {
    position: 'absolute',
    left: 42,
    fontSize: fontSize.md,
    color: colors.textTertiary,
    zIndex: 1,
  },
  mapBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.chipBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
