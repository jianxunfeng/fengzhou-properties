/**
 * 我的页面 — 用户信息 + 设置项 + 冯建勋专属Excel上传
 */
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as XLSX from 'xlsx';
import FixedHeader from '../../src/components/FixedHeader';
import { useAuthStore } from '../../src/stores/authStore';
import { usePropertyStore } from '../../src/stores/propertyStore';
import { colors, spacing, radius, fontSize } from '../../src/theme';
import { Property } from '../../src/types';
import { generateId } from '../../src/utils/format';
import { lookupCommunity, getDistrictCenter } from '../../src/data/communityCoords';

interface MenuItem {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  color?: string;
  showArrow?: boolean;
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isLoggedIn, user, logout } = useAuthStore();
  const { allProperties, replaceAllProperties } = usePropertyStore();
  const [showBugReport, setShowBugReport] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [bugText, setBugText] = useState('');

  const handleLogin = useCallback(() => {
    router.push('/login');
  }, [router]);

  const handleLogout = useCallback(() => {
    if (typeof window !== 'undefined' && window.confirm('确定要退出登录吗？')) {
      logout();
    } else {
      Alert.alert('退出登录', '确定要退出登录吗？', [
        { text: '取消' },
        { text: '确定退出', onPress: () => logout() },
      ]);
    }
  }, [logout]);

  const handleChangePassword = useCallback(() => {
    setNewPassword('');
    setShowPasswordModal(true);
  }, []);

  const handlePasswordSubmit = useCallback(() => {
    if (newPassword.length >= 6) {
      Alert.alert('成功', '密码修改成功');
      setShowPasswordModal(false);
    } else {
      Alert.alert('错误', '密码至少6位');
    }
  }, [newPassword]);

  // 智能定位：优先根据小区名查找真实坐标，找不到则用行政区中心
  const getCoord = (community: string, district: string): { lng: number; lat: number } => {
    const coords = lookupCommunity(community);
    if (coords) return coords;
    return getDistrictCenter(district);
  };

  const handleExcelUpload = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'application/vnd.ms-excel',
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      // 读取Excel
      const response = await fetch(file.uri);
      const blob = await response.blob();
      const reader = new FileReader();

      reader.onload = (e: any) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          let added = 0;
          let updated = 0;
          let removed = 0;
          const errors: string[] = [];

          const currentProperties = [...allProperties];

          jsonData.forEach((row: any, index: number) => {
            try {
              const opType = row['操作类型'] || '新增';
              const id = row['房源编号'] || generateId();

              if (opType === '下架' || opType === '删除') {
                const idx = currentProperties.findIndex((p) => p.id === id);
                if (idx !== -1) {
                  currentProperties.splice(idx, 1);
                  removed++;
                }
                return;
              }

              const area = Number(row['面积(㎡)']) || 0;
              const price = Number(row['售价(万元)']) || 0;
              const property: Property = {
                id,
                district: row['行政区'] || '',
                street: row['街道'] || '',
                communityName: row['小区名称'] || '',
                rooms: Number(row['户型-室']) || 0,
                halls: Number(row['户型-厅']) || 0,
                bathrooms: Number(row['户型-卫']) || 0,
                area,
                floor: Number(row['所在楼层']) || 1,
                totalFloors: 1,
                direction: row['朝向'] || '南北',
                decoration: '精装' as any,
                price,
                unitPrice: area > 0 ? Math.round((price * 10000) / area) : 0,
                buildYear: Number(row['建筑年代']) || 2020,
                propertyRight: '70年',
                tags: (row['房屋标签'] || '').split(/[,，]/).map((t: string) => t.trim()).filter(Boolean) as any,
                images: [],
                videoUrl: '',
                longitude: Number(row['经度']) || getCoord(row['小区名称'] || '', row['行政区']).lng,
                latitude: Number(row['纬度']) || getCoord(row['小区名称'] || '', row['行政区']).lat,
                subwayStation: row['地铁站'] || '',
                commercialArea: row['商圈'] || '',
                propertyFee: row['物业费'] || '',
                greenRate: '',
                plotRatio: '',
                parkingRatio: '',
                listedDate: row['上架日期'] || new Date().toISOString().split('T')[0],
                status: '在售',
                description: `${row['小区名称'] || ''}`,
                nearbySubwayDistance: row['最近地铁距离'] || '',
                nearbySchools: (row['周边学校'] || '').split(/[,，]/).map((s: string) => s.trim()).filter(Boolean),
                nearbyHospitals: (row['周边医院'] || '').split(/[,，]/).map((s: string) => s.trim()).filter(Boolean),
                nearbyShopping: (row['周边商业'] || '').split(/[,，]/).map((s: string) => s.trim()).filter(Boolean),
              };

              const existingIdx = currentProperties.findIndex((p) => p.id === id);
              if (existingIdx !== -1) {
                currentProperties[existingIdx] = property;
                updated++;
              } else {
                currentProperties.push(property);
                added++;
              }
            } catch (err: any) {
              errors.push(`第${index + 2}行: ${err.message}`);
            }
          });

          replaceAllProperties(currentProperties);

          const summary = `导入完成！\n新增: ${added} 套\n更新: ${updated} 套\n下架: ${removed} 套`;
          if (errors.length > 0) {
            Alert.alert('导入结果（部分成功）', `${summary}\n\n错误:\n${errors.slice(0, 5).join('\n')}`);
          } else {
            Alert.alert('导入成功', summary);
          }
        } catch (err: any) {
          Alert.alert('解析错误', `Excel文件解析失败: ${err.message}`);
        }
      };

      reader.readAsArrayBuffer(blob);
    } catch (err: any) {
      Alert.alert('错误', `文件选择失败: ${err.message}`);
    }
  }, [allProperties]);

  const isAgent = user?.accountType === 'agent';

  const handleBugSubmit = useCallback(() => {
    const text = bugText.trim();
    if (text.length < 10) {
      Alert.alert('提示', '请至少输入10个字描述BUG信息\n\n当前已输入 ' + text.length + ' 字');
      return;
    }
    try {
      const storedBugs = JSON.parse(sessionStorage.getItem('bugs') || '[]');
      storedBugs.push({
        user: user?.name || '匿名用户',
        phone: user?.phone || '',
        text: text,
        time: new Date().toLocaleString(),
      });
      sessionStorage.setItem('bugs', JSON.stringify(storedBugs));
      setBugText('');
      setShowBugReport(false);
      setTimeout(() => {
        Alert.alert('提交成功', '您的BUG反馈已提交！\n审核采纳后将获得50元奖励。\n\n冯建勋可在「我的」→「报错反馈」中查看。');
      }, 200);
    } catch (e: any) {
      Alert.alert('提交失败', e.message || '未知错误');
    }
  }, [bugText, user]);

  const handleDocUpload = useCallback(() => {
    // Web端：使用文件输入上传房源单
    if (typeof document !== 'undefined') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.html,.pdf';
      input.onchange = (e: any) => {
        const file = e.target.files?.[0];
        if (file) {
          const storedDocs = JSON.parse(sessionStorage.getItem('property_docs') || '[]');
          const newDoc = {
            id: 'doc-' + Date.now(),
            title: file.name.replace(/\.(html|pdf)$/, ''),
            filename: file.name,
            uploadTime: new Date().toLocaleString(),
            size: Math.round(file.size / 1024) + 'KB',
          };
          storedDocs.unshift(newDoc);
          sessionStorage.setItem('property_docs', JSON.stringify(storedDocs));
          Alert.alert('上传成功', `房源单"${newDoc.title}"已上传`);
        }
      };
      input.click();
    } else {
      Alert.alert('提示', '请使用Web版上传房源单');
    }
  }, []);

  const menuItems: MenuItem[] = [
    ...(isLoggedIn
      ? [
          {
            icon: 'heart-outline' as const,
            label: '我的收藏',
            onPress: () => router.push('/favorites'),
            showArrow: true,
          },
          {
            icon: 'time-outline' as const,
            label: '浏览记录',
            onPress: () => router.push('/history'),
            showArrow: true,
          },
          {
            icon: 'lock-closed-outline' as const,
            label: '修改密码',
            onPress: handleChangePassword,
            showArrow: true,
          },
          ...(isAgent
            ? [
                {
                  icon: 'cloud-upload-outline' as const,
                  label: '上传Excel更新房源',
                  onPress: handleExcelUpload,
                  color: colors.primary,
                  showArrow: true,
                },
                {
                  icon: 'document-attach-outline' as const,
                  label: '上传房源单',
                  onPress: handleDocUpload,
                  color: colors.primary,
                  showArrow: true,
                },
                {
                  icon: 'image-outline' as const,
                  label: '上传房源图片/视频',
                  onPress: () => router.push('/property-media'),
                  color: colors.primary,
                  showArrow: true,
                },
                {
                  icon: 'notifications-outline' as const,
                  label: '发布公告',
                  onPress: () => router.push('/bulletin-edit'),
                  color: colors.accent,
                  showArrow: true,
                },
                {
                  icon: 'bug-outline' as const,
                  label: '报错反馈',
                  onPress: () => router.push('/bug-reports'),
                  color: colors.warning,
                  showArrow: true,
                },
              ]
            : [
                {
                  icon: 'bug-outline' as const,
                  label: '报错（发现BUG并采纳后每条BUG奖励50元）',
                  onPress: () => setShowBugReport(true),
                  color: colors.accent,
                  showArrow: true,
                },
              ]),
          {
            icon: 'log-out-outline' as const,
            label: '退出登录',
            onPress: handleLogout,
            color: colors.accent,
            showArrow: false,
          },
        ]
      : []),
  ];

  return (
    <View style={styles.container}>
      <FixedHeader />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 用户信息区 */}
        <View style={styles.userCard}>
          {isLoggedIn && user ? (
            <>
              <View style={styles.avatarLarge}>
                <Ionicons name="person" size={40} color={colors.primary} />
              </View>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userPhone}>{user.phone || '未绑定手机'}</Text>
              {isAgent && (
                <View style={styles.agentBadge}>
                  <Text style={styles.agentBadgeText}>客户经理</Text>
                </View>
              )}
            </>
          ) : (
            <TouchableOpacity style={styles.loginPrompt} onPress={handleLogin} activeOpacity={0.7}>
              <View style={styles.avatarLarge}>
                <Ionicons name="person-outline" size={40} color={colors.textTertiary} />
              </View>
              <Text style={styles.loginText}>点击登录</Text>
              <Text style={styles.loginSubtext}>登录后可收藏房源、查看记录</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* 菜单列表 */}
        {menuItems.length > 0 && (
          <View style={styles.menuSection}>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.menuItem,
                  index === menuItems.length - 1 && styles.menuItemLast,
                ]}
                onPress={item.onPress}
                activeOpacity={0.6}
              >
                <View style={styles.menuLeft}>
                  <Ionicons
                    name={item.icon}
                    size={22}
                    color={item.color || colors.text}
                  />
                  <Text
                    style={[styles.menuLabel, item.color ? { color: item.color } : undefined]}
                  >
                    {item.label}
                  </Text>
                </View>
                {item.showArrow && (
                  <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* 底部品牌 */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>风舟房源 v1.0.0</Text>
          <Text style={styles.footerSubtext}>安家 · 安心</Text>
        </View>
      </ScrollView>

      {/* 修改密码弹窗 */}
      {showPasswordModal && (
        <View style={styles.bugModal}>
          <View style={styles.bugCard}>
            <Text style={styles.bugTitle}>修改密码</Text>
            <TextInput
              style={styles.bugInput}
              value={newPassword}
              onChangeText={setNewPassword}
              placeholder="请输入新密码（至少6位）"
              placeholderTextColor={colors.textTertiary}
              secureTextEntry
            />
            <View style={styles.bugBtns}>
              <TouchableOpacity style={styles.bugCancelBtn} onPress={() => setShowPasswordModal(false)}>
                <Text style={styles.bugCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.bugSubmitBtn} onPress={handlePasswordSubmit}>
                <Text style={styles.bugSubmitText}>确认修改</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* 报错输入弹窗 */}
      {showBugReport && (
        <View style={styles.bugModal}>
          <View style={styles.bugCard}>
            <Text style={styles.bugTitle}>提交BUG反馈</Text>
            <Text style={styles.bugHint}>请详细描述遇到的问题，审核采纳后奖励50元/条</Text>
            <TextInput
              style={styles.bugInput}
              value={bugText}
              onChangeText={setBugText}
              placeholder="请描述您遇到的问题（至少10个字）..."
              placeholderTextColor={colors.textTertiary}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
            <View style={styles.bugBtns}>
              <TouchableOpacity style={styles.bugCancelBtn} onPress={() => { setShowBugReport(false); setBugText(''); }}>
                <Text style={styles.bugCancelText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.bugSubmitBtn} onPress={handleBugSubmit}>
                <Text style={styles.bugSubmitText}>提交反馈</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  userCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: radius.lg,
    padding: spacing.lg,
    alignItems: 'center',
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.warm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
  },
  userPhone: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  agentBadge: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radius.full,
    marginTop: spacing.sm,
  },
  agentBadgeText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '500',
  },
  loginPrompt: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  loginText: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.primary,
    marginTop: spacing.md,
  },
  loginSubtext: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  menuSection: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.borderLight,
  },
  menuItemLast: {
    borderBottomWidth: 0,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  menuLabel: {
    fontSize: fontSize.md,
    color: colors.text,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  footerText: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
  },
  footerSubtext: {
    fontSize: fontSize.xs,
    color: colors.textTertiary,
    marginTop: 4,
    letterSpacing: 4,
  },
  bugModal: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center',
    paddingHorizontal: spacing.lg, zIndex: 9999,
  },
  bugCard: {
    backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg,
    width: '100%', maxWidth: 400, pointerEvents: 'auto',
  },
  bugTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.xs },
  bugHint: { fontSize: fontSize.xs, color: colors.textSecondary, marginBottom: spacing.md },
  bugInput: {
    height: 120, backgroundColor: colors.chipBg, borderRadius: radius.sm,
    padding: spacing.md, fontSize: fontSize.md, color: colors.text,
    marginBottom: spacing.md, borderWidth: 1, borderColor: colors.border,
  },
  bugBtns: { flexDirection: 'row', gap: spacing.md },
  bugCancelBtn: {
    flex: 1, paddingVertical: spacing.sm + 4, borderRadius: radius.sm,
    backgroundColor: colors.chipBg, alignItems: 'center', cursor: 'pointer',
  },
  bugCancelText: { fontSize: fontSize.md, color: colors.textSecondary },
  bugSubmitBtn: {
    flex: 1, paddingVertical: spacing.sm + 4, borderRadius: radius.sm,
    backgroundColor: colors.accent, alignItems: 'center', cursor: 'pointer',
  },
  bugSubmitText: { fontSize: fontSize.md, color: '#fff', fontWeight: '600' },
});
