/**
 * 登录页 — 密码登录 / 微信登录 / 注册
 */
import { useCallback, useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, Alert,
  KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/stores/authStore';
import { colors, spacing, radius, fontSize, shadow } from '../src/theme';

type LoginTab = 'password' | 'register';
type WxStage = 'idle' | 'verify' | 'bind';

function loadRemembered(): { phone: string; password: string; rememberUser: boolean; rememberPass: boolean } {
  try { return JSON.parse(localStorage.getItem('remember_login') || '{}'); } catch { return {} as any; }
}
function saveRemember(phone: string, password: string, rememberUser: boolean, rememberPass: boolean) {
  try { localStorage.setItem('remember_login', JSON.stringify({ phone, password, rememberUser, rememberPass })); } catch {}
}

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { login, loginWithWechat, isLoading } = useAuthStore();

  const remembered = loadRemembered();
  const [activeTab, setActiveTab] = useState<LoginTab>('password');
  const [phone, setPhone] = useState(remembered.phone || '');
  const [password, setPassword] = useState(remembered.password || '');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberUser, setRememberUser] = useState(remembered.rememberUser || false);
  const [rememberPass, setRememberPass] = useState(remembered.rememberPass || false);

  // 注册字段
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regCompany, setRegCompany] = useState('');

  useEffect(() => {
    saveRemember(rememberUser ? phone : '', rememberPass ? password : '', rememberUser, rememberPass);
  }, [rememberUser, rememberPass]);

  // 密码登录
  const handlePasswordLogin = useCallback(async () => {
    if (!phone || phone.length < 11) { Alert.alert('提示', '请输入正确的手机号'); return; }
    if (!password || password.length < 6) { Alert.alert('提示', '密码至少6位'); return; }
    saveRemember(rememberUser ? phone : '', rememberPass ? password : '', rememberUser, rememberPass);
    const success = await login(phone, password);
    if (success) { router.back(); } else { Alert.alert('登录失败', '请检查手机号和密码'); }
  }, [phone, password, login, router, rememberUser, rememberPass]);

  // 微信登录流程
  const [wxStage, setWxStage] = useState<WxStage>('idle');
  const [wxPhone, setWxPhone] = useState('');
  const [wxName, setWxName] = useState('');
  const [wxCompany, setWxCompany] = useState('');

  const handleWechatLogin = useCallback(() => {
    setWxStage('verify');
  }, []);

  const handleWxVerify = useCallback(async () => {
    // 模拟微信验证
    setWxStage('bind');
  }, []);

  const handleWxBind = useCallback(async () => {
    if (!wxPhone || wxPhone.length < 11) { Alert.alert('提示', '请输入正确的手机号'); return; }
    if (!wxName.trim()) { Alert.alert('提示', '请输入姓名'); return; }
    if (!wxCompany.trim()) { Alert.alert('提示', '请输入公司名称（具体店名）'); return; }
    const success = await loginWithWechat();
    if (success) {
      // 保存绑定信息
      const bindings = JSON.parse(sessionStorage.getItem('wx_bindings') || '[]');
      bindings.push({ name: wxName.trim(), phone: wxPhone, company: wxCompany.trim(), time: new Date().toLocaleString() });
      sessionStorage.setItem('wx_bindings', JSON.stringify(bindings));
      Alert.alert('绑定成功', `微信账号已绑定 · 欢迎${wxName.trim()}！`);
      router.back();
    }
  }, [wxPhone, wxName, wxCompany, loginWithWechat, router]);

  // 注册
  const handleRegister = useCallback(async () => {
    if (!regName.trim()) { Alert.alert('提示', '请输入姓名'); return; }
    if (!regPhone || regPhone.length < 11) { Alert.alert('提示', '请输入正确的手机号'); return; }
    if (!regPassword || regPassword.length < 6) { Alert.alert('提示', '密码至少6位'); return; }
    if (!regCompany.trim()) { Alert.alert('提示', '请输入公司名称（具体店名）'); return; }
    const saved = JSON.parse(sessionStorage.getItem('registered_users') || '[]');
    saved.push({ name: regName.trim(), phone: regPhone, password: regPassword, company: regCompany.trim(), time: new Date().toLocaleString() });
    sessionStorage.setItem('registered_users', JSON.stringify(saved));
    const success = await login(regPhone, regPassword);
    if (success) {
      Alert.alert('注册成功', `欢迎${regName.trim()}！已自动登录`);
      router.back();
    }
  }, [regName, regPhone, regPassword, regCompany, login, router]);

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <TouchableOpacity style={[styles.closeBtn, { top: insets.top + spacing.md }]} onPress={() => router.back()} activeOpacity={0.7}>
        <Ionicons name="close" size={24} color={colors.text} />
      </TouchableOpacity>

      <View style={styles.content}>
        <View style={styles.brandArea}>
          <View style={styles.brandLogo}><Ionicons name="home" size={36} color={colors.primary} /></View>
          <Text style={styles.brandName}>风舟房源</Text>
          <Text style={styles.brandSlogan}>安家 · 安心</Text>
        </View>

        <View style={styles.card}>
          {/* Tab切换 */}
          <View style={styles.tabRow}>
            <TouchableOpacity style={[styles.tab, activeTab === 'password' && styles.tabActive]} onPress={() => setActiveTab('password')}>
              <Text style={[styles.tabText, activeTab === 'password' && styles.tabTextActive]}>密码登录</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.tab, activeTab === 'register' && styles.tabActive]} onPress={() => setActiveTab('register')}>
              <Text style={[styles.tabText, activeTab === 'register' && styles.tabTextActive]}>注册</Text>
            </TouchableOpacity>
          </View>

          {/* 注册表单 */}
          {activeTab === 'register' ? (
            <View style={styles.inputGroup}>
              <View style={styles.inputRow}>
                <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
                <TextInput style={styles.input} value={regName} onChangeText={setRegName} placeholder="请输入姓名" placeholderTextColor={colors.textTertiary} />
              </View>
              <View style={styles.inputRow}>
                <Ionicons name="phone-portrait-outline" size={20} color={colors.textSecondary} />
                <TextInput style={styles.input} value={regPhone} onChangeText={setRegPhone} placeholder="请输入手机号" placeholderTextColor={colors.textTertiary} keyboardType="phone-pad" maxLength={11} />
              </View>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />
                <TextInput style={styles.input} value={regPassword} onChangeText={setRegPassword} placeholder="请设置密码（至少6位）" placeholderTextColor={colors.textTertiary} secureTextEntry />
              </View>
              <View style={styles.inputRow}>
                <Ionicons name="business-outline" size={20} color={colors.textSecondary} />
                <TextInput style={styles.input} value={regCompany} onChangeText={setRegCompany} placeholder="请输入公司名称（具体店名）" placeholderTextColor={colors.textTertiary} />
              </View>
              <TouchableOpacity style={styles.loginBtn} onPress={handleRegister} activeOpacity={0.9}>
                <Text style={styles.loginBtnText}>注 册</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.inputGroup}>
                <View style={styles.inputRow}>
                  <Ionicons name="phone-portrait-outline" size={20} color={colors.textSecondary} />
                  <TextInput style={styles.input} value={phone} onChangeText={setPhone} placeholder="请输入手机号" placeholderTextColor={colors.textTertiary} keyboardType="phone-pad" maxLength={11} />
                </View>
                <View style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} />
                  <TextInput style={styles.input} value={password} onChangeText={setPassword} placeholder="请输入密码" placeholderTextColor={colors.textTertiary} secureTextEntry={!showPassword} />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons name={showPassword ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textTertiary} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* 记住密码选项 */}
              <View style={styles.checkRow}>
                <TouchableOpacity style={styles.checkItem} onPress={() => setRememberUser(!rememberUser)}>
                  <Ionicons name={rememberUser ? 'checkbox' : 'square-outline'} size={20} color={rememberUser ? colors.primary : colors.textTertiary} />
                  <Text style={styles.checkText}>记住用户名</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.checkItem} onPress={() => setRememberPass(!rememberPass)}>
                  <Ionicons name={rememberPass ? 'checkbox' : 'square-outline'} size={20} color={rememberPass ? colors.primary : colors.textTertiary} />
                  <Text style={styles.checkText}>记住密码</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.loginBtn} onPress={handlePasswordLogin} disabled={isLoading} activeOpacity={0.9}>
                {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginBtnText}>登 录</Text>}
              </TouchableOpacity>

              <TouchableOpacity style={styles.wechatBtn} onPress={handleWechatLogin} activeOpacity={0.7}>
                <Ionicons name="logo-wechat" size={22} color="#07C160" />
                <Text style={styles.wechatBtnText}>微信登录</Text>
              </TouchableOpacity>
            </>
          )}

          <Text style={styles.hint}>
            {activeTab === 'register' ? '注册即表示同意服务条款 · 已有账号？切换登录' : '首次登录自动注册 · 演示：冯建勋 15543115886'}
          </Text>
        </View>

        {/* 微信登录流程覆盖层 */}
        {wxStage !== 'idle' && (
          <View style={styles.wxOverlay}>
            <View style={styles.wxCard}>
              {wxStage === 'verify' ? (
                <>
                  <Ionicons name="logo-wechat" size={48} color="#07C160" />
                  <Text style={styles.wxTitle}>微信授权登录</Text>
                  <Text style={styles.wxSub}>将跳转至微信进行身份验证</Text>
                  <View style={styles.wxSimulate}>
                    <Ionicons name="checkmark-circle" size={40} color="#07C160" />
                    <Text style={styles.wxSimText}>微信验证成功</Text>
                    <Text style={styles.wxSimSub}>微信用户 (模拟)</Text>
                  </View>
                  <TouchableOpacity style={styles.loginBtn} onPress={handleWxVerify} activeOpacity={0.9}>
                    <Text style={styles.loginBtnText}>确认授权</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setWxStage('idle')} style={{ marginTop: spacing.md }}>
                    <Text style={{ color: colors.textSecondary, fontSize: fontSize.sm }}>取消</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={styles.wxTitle}>绑定信息</Text>
                  <Text style={styles.wxSub}>微信验证成功，请绑定以下信息</Text>
                  <View style={[styles.inputGroup, { marginTop: spacing.md }]}>
                    <View style={styles.inputRow}>
                      <Ionicons name="person-outline" size={20} color={colors.textSecondary} />
                      <TextInput style={styles.input} value={wxName} onChangeText={setWxName} placeholder="请输入姓名" placeholderTextColor={colors.textTertiary} />
                    </View>
                    <View style={styles.inputRow}>
                      <Ionicons name="phone-portrait-outline" size={20} color={colors.textSecondary} />
                      <TextInput style={styles.input} value={wxPhone} onChangeText={setWxPhone} placeholder="请输入手机号" placeholderTextColor={colors.textTertiary} keyboardType="phone-pad" maxLength={11} />
                    </View>
                    <View style={styles.inputRow}>
                      <Ionicons name="business-outline" size={20} color={colors.textSecondary} />
                      <TextInput style={styles.input} value={wxCompany} onChangeText={setWxCompany} placeholder="请输入公司名称（具体店名）" placeholderTextColor={colors.textTertiary} />
                    </View>
                  </View>
                  <TouchableOpacity style={styles.loginBtn} onPress={handleWxBind} activeOpacity={0.9}>
                    <Text style={styles.loginBtnText}>绑定并登录</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setWxStage('idle')} style={{ marginTop: spacing.md }}>
                    <Text style={{ color: colors.textSecondary, fontSize: fontSize.sm }}>返回</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  closeBtn: { position: 'absolute', left: spacing.md, zIndex: 10, width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.xl },
  brandArea: { alignItems: 'center', marginBottom: spacing.xl },
  brandLogo: { width: 72, height: 72, borderRadius: 18, backgroundColor: colors.warm, alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text, marginTop: spacing.md, letterSpacing: 2 },
  brandSlogan: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs, letterSpacing: 6 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card },
  tabRow: { flexDirection: 'row', marginBottom: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  tab: { flex: 1, paddingVertical: spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.primary },
  tabText: { fontSize: fontSize.md, color: colors.textTertiary },
  tabTextActive: { color: colors.primary, fontWeight: '600' },
  inputGroup: { gap: spacing.md },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.chipBg, borderRadius: radius.md, paddingHorizontal: spacing.md, height: 48, gap: spacing.sm },
  input: { flex: 1, fontSize: fontSize.md, color: colors.text },
  checkRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xs, marginTop: spacing.sm, marginBottom: spacing.xs },
  checkItem: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  checkText: { fontSize: fontSize.sm, color: colors.textSecondary },
  loginBtn: { backgroundColor: colors.primary, borderRadius: radius.lg, height: 50, alignItems: 'center', justifyContent: 'center', marginTop: spacing.lg },
  loginBtnText: { color: '#fff', fontSize: fontSize.lg, fontWeight: '600', letterSpacing: 4 },
  wechatBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: spacing.md, paddingVertical: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  wechatBtnText: { fontSize: fontSize.md, color: '#07C160', fontWeight: '500' },
  hint: { textAlign: 'center', fontSize: fontSize.xs, color: colors.textTertiary, marginTop: spacing.md, lineHeight: 18 },
  wxOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: spacing.xl, zIndex: 100 },
  wxCard: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center', width: '100%', maxWidth: 360 },
  wxTitle: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text, marginTop: spacing.md },
  wxSub: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs },
  wxSimulate: { alignItems: 'center', marginTop: spacing.lg, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, backgroundColor: '#f0fff4', borderRadius: radius.md, borderWidth: 1, borderColor: '#c6f6d5' },
  wxSimText: { fontSize: fontSize.md, fontWeight: '600', color: '#07C160', marginTop: spacing.sm },
  wxSimSub: { fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
});
