/**
 * 信息Tab — 仅与冯建勋沟通
 */
import { useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../../src/components/FixedHeader';
import { useChatStore } from '../../src/stores/chatStore';
import { useAuthStore } from '../../src/stores/authStore';
import { colors, spacing, radius, fontSize } from '../../src/theme';

export default function MessagesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { conversation, loadConversation } = useChatStore();
  const { isLoggedIn } = useAuthStore();

  // 首次进入时加载对话
  useEffect(() => {
    if (!conversation) loadConversation();
  }, [conversation, loadConversation]);

  const handlePress = useCallback(() => {
    router.push('/chat');
  }, [router]);

  const conv = conversation || {
    participantName: '冯建勋',
    participantAvatar: null,
    lastMessage: '您好！欢迎使用风舟房源，我是您的专属客户经理冯建勋。',
    lastMessageTime: '',
    unreadCount: 0,
  };

  return (
    <View style={styles.container}>
      <FixedHeader />
      <View style={[styles.content, { paddingTop: spacing.md }]}>
        <Text style={styles.pageTitle}>消息</Text>

        {!isLoggedIn ? (
          <View style={styles.loginPrompt}>
            <Ionicons name="lock-closed-outline" size={48} color={colors.textTertiary} />
            <Text style={styles.loginTitle}>登录后可查看消息</Text>
            <Text style={styles.loginSub}>登录后即可与客户经理沟通</Text>
            <TouchableOpacity style={styles.loginBtn} onPress={() => router.push('/login')} activeOpacity={0.7}>
              <Text style={styles.loginBtnText}>立即登录</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <TouchableOpacity style={styles.conversationCard} onPress={handlePress} activeOpacity={0.7}>
              <View style={styles.avatar}>
                <Ionicons name="person" size={28} color={colors.primary} />
              </View>
              <View style={styles.convInfo}>
                <View style={styles.convTop}>
                  <Text style={styles.convName}>{conv.participantName}</Text>
                  <Text style={styles.convTime}>{conv.lastMessageTime}</Text>
                </View>
                <View style={styles.convBottom}>
                  <Text style={styles.convLastMsg} numberOfLines={1}>{conv.lastMessage}</Text>
                  {conv.unreadCount > 0 && (
                    <View style={styles.badge}><Text style={styles.badgeText}>{conv.unreadCount}</Text></View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
            <View style={styles.notice}>
              <Ionicons name="information-circle-outline" size={18} color={colors.textTertiary} />
              <Text style={styles.noticeText}>您仅可与客户经理冯建勋进行沟通</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  pageTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.lg,
  },
  conversationCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  convInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  convTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  convName: {
    fontSize: fontSize.md,
    fontWeight: '600',
    color: colors.text,
  },
  convTime: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
  },
  convBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
  convLastMsg: {
    flex: 1,
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginRight: spacing.sm,
  },
  badge: {
    backgroundColor: colors.accent,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
    gap: spacing.xs,
  },
  noticeText: { fontSize: fontSize.xs, color: colors.textTertiary },
  loginPrompt: { alignItems: 'center', paddingVertical: 60 },
  loginTitle: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginTop: spacing.lg },
  loginSub: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.sm },
  loginBtn: { marginTop: spacing.xl, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm + 4, backgroundColor: colors.primary, borderRadius: radius.full },
  loginBtnText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
});
