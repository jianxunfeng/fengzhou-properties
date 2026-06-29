/**
 * 底部固定 Tab 导航栏 — 首页 | 房源 | 信息 | 我的
 * 用于 Stack 页面上保持 Tab 可见
 */
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow, fontSize } from '../theme';

const tabs = [
  { name: '首页', icon: 'home-outline', route: '/' },
  { name: '房源', icon: 'grid-outline', route: '/properties' },
  { name: '信息', icon: 'chatbubble-outline', route: '/messages' },
  { name: '我的', icon: 'person-outline', route: '/profile' },
];

export default function BottomTabBar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        // 高亮逻辑：首页= '/'，房源Tab= '/properties' 或 '/property-list' 或 '/property-detail'
        let isActive = false;
        if (tab.route === '/') {
          isActive = pathname === '/' || pathname === '/index';
        } else if (tab.route === '/properties') {
          isActive = pathname.startsWith('/property');
        } else {
          isActive = pathname.startsWith(tab.route);
        }
        return (
          <TouchableOpacity
            key={tab.route}
            style={styles.tab}
            onPress={() => router.push(tab.route as any)}
            activeOpacity={0.6}
          >
            <Ionicons
              name={isActive ? tab.icon.replace('-outline', '') as any : tab.icon as any}
              size={22}
              color={isActive ? colors.primary : colors.textTertiary}
            />
            <Text style={[styles.label, isActive && styles.labelActive]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    height: Platform.OS === 'ios' ? 88 : 64,
    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
    paddingTop: 8,
    ...shadow.tabBar,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  label: {
    fontSize: 11,
    fontWeight: '500',
    color: colors.textTertiary,
    marginTop: 2,
  },
  labelActive: {
    color: colors.primary,
  },
});
