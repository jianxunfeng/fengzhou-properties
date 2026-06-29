/**
 * 图片轮播组件 — 支持左右箭头滑动
 */
import { useState, useRef } from 'react';
import {
  View,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

const { width: screenWidth } = Dimensions.get('window');

interface ImageCarouselProps {
  images: string[];
  height?: number;
}

export default function ImageCarousel({ images, height = 280 }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<ScrollView>(null);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / screenWidth);
    setCurrentIndex(index);
  };

  const goToPrev = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      scrollRef.current?.scrollTo({ x: newIndex * screenWidth, animated: true });
      setCurrentIndex(newIndex);
    }
  };

  const goToNext = () => {
    if (currentIndex < images.length - 1) {
      const newIndex = currentIndex + 1;
      scrollRef.current?.scrollTo({ x: newIndex * screenWidth, animated: true });
      setCurrentIndex(newIndex);
    }
  };

  if (!images || images.length === 0) {
    return (
      <View style={[styles.placeholder, { height }]}>
        <Ionicons name="image-outline" size={48} color={colors.textTertiary} />
        <Text style={styles.placeholderText}>暂无图片</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScrollEndDrag={handleScroll}
        onMomentumScrollEnd={handleScroll}
        decelerationRate="fast"
      >
        {images.map((uri, index) => (
          <Image
            key={index}
            source={{ uri }}
            style={[styles.image, { height }]}
            resizeMode="cover"
          />
        ))}
      </ScrollView>

      {/* 左箭头 */}
      {currentIndex > 0 && (
        <TouchableOpacity style={[styles.arrow, styles.arrowLeft]} onPress={goToPrev} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={24} color="#fff" />
        </TouchableOpacity>
      )}

      {/* 右箭头 */}
      {currentIndex < images.length - 1 && (
        <TouchableOpacity style={[styles.arrow, styles.arrowRight]} onPress={goToNext} activeOpacity={0.7}>
          <Ionicons name="chevron-forward" size={24} color="#fff" />
        </TouchableOpacity>
      )}

      {/* 页码指示器 */}
      {images.length > 1 && (
        <View style={styles.indicator}>
          <View style={styles.indicatorBg}>
            <Text style={styles.indicatorText}>
              {currentIndex + 1}/{images.length}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    width: screenWidth,
  },
  placeholder: {
    backgroundColor: colors.chipBg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  placeholderText: {
    color: colors.textTertiary,
    fontSize: 15,
  },
  arrow: {
    position: 'absolute',
    top: '50%',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -18,
  },
  arrowLeft: {
    left: 10,
  },
  arrowRight: {
    right: 10,
  },
  indicator: {
    position: 'absolute',
    bottom: 12,
    right: 16,
  },
  indicatorBg: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  indicatorText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
});
