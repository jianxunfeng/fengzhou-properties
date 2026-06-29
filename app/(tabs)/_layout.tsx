/**
 * Tab 导航布局 — 首页 | 房源 | 信息 | 我的
 */
import { Tabs } from 'expo-router';
import { StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadow } from '../../src/theme';
import { useChatStore } from '../../src/stores/chatStore';

function UnreadBadge() {
  const unread = useChatStore((s) => s.conversation?.unreadCount || 0);
  return unread > 0 ? unread : undefined;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          ...shadow.tabBar,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '500',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarLabel: '首页',
          tabBarIcon: ({ color, size }: any) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="properties"
        options={{
          tabBarLabel: '房源',
          tabBarIcon: ({ color, size }: any) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          tabBarLabel: '信息',
          tabBarIcon: ({ color, size }: any) => (
            <Ionicons name="chatbubble-outline" size={size} color={color} />
          ),
          tabBarBadge: UnreadBadge(),
          tabBarBadgeStyle: {
            fontSize: 10,
            minWidth: 16,
            height: 16,
            lineHeight: 16,
            backgroundColor: colors.accent,
          },
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarLabel: '我的',
          tabBarIcon: ({ color, size }: any) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
