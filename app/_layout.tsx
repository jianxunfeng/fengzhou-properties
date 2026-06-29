/**
 * 根布局 — Splash → 强制登录 → 主页面
 */
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, StyleSheet, Dimensions, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../src/stores/authStore';
import { colors, fontSize, spacing, radius, shadow } from '../src/theme';

const { width, height } = Dimensions.get('window');

function SplashScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onFinish, 2500);
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={splashStyles.container}>
      <Image source={{ uri: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80' }} style={splashStyles.bg} resizeMode="cover" />
      <View style={splashStyles.overlay}>
        <View style={splashStyles.content}>
          <View style={splashStyles.logoBox}><Text style={splashStyles.logoIcon}>🏠</Text></View>
          <Text style={splashStyles.title}>风舟房源</Text>
          <Text style={splashStyles.subtitle}>安家 · 安心</Text>
          <View style={splashStyles.loadingBar}><View style={splashStyles.loadingProgress} /></View>
        </View>
      </View>
    </View>
  );
}

const splashStyles = StyleSheet.create({
  container: { flex: 1 }, bg: { width, height, position: 'absolute' },
  overlay: { flex: 1, backgroundColor: 'rgba(15,20,30,0.5)', justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center' },
  logoBox: { width: 80, height: 80, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.95)', alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  logoIcon: { fontSize: 40 },
  title: { fontSize: fontSize.xxxl, fontWeight: '300', color: '#fff', letterSpacing: 10 },
  subtitle: { fontSize: fontSize.lg, color: 'rgba(255,255,255,0.65)', marginTop: spacing.sm, letterSpacing: 12 },
  loadingBar: { width: 80, height: 1.5, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 1, marginTop: spacing.xl, overflow: 'hidden' },
  loadingProgress: { width: '45%', height: '100%', backgroundColor: '#fff', borderRadius: 1 },
});

// 内嵌登录页（全屏，不可跳过）
function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const { login, loginWithWechat, isLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'password' | 'register'>('password');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [remUser, setRemUser] = useState(false);
  const [remPass, setRemPass] = useState(false);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPwd, setRegPwd] = useState('');
  const [regCo, setRegCo] = useState('');
  const [wxStage, setWxStage] = useState<'idle' | 'verify' | 'bind'>('idle');
  const [wxName, setWxName] = useState('');
  const [wxPhone, setWxPhone] = useState('');
  const [wxCo, setWxCo] = useState('');

  useEffect(() => {
    try { const s = JSON.parse(localStorage.getItem('remember_login') || '{}'); if (s.phone) setPhone(s.phone); if (s.password) setPassword(s.password); if (s.rememberUser) setRemUser(true); if (s.rememberPass) setRemPass(true); } catch {}
  }, []);

  const doLogin = useCallback(async () => {
    if (!phone || phone.length < 11) { Alert.alert('提示', '请输入正确的手机号'); return; }
    if (!password || password.length < 6) { Alert.alert('提示', '密码至少6位'); return; }
    try { localStorage.setItem('remember_login', JSON.stringify({ phone: remUser ? phone : '', password: remPass ? password : '', rememberUser: remUser, rememberPass: remPass })); } catch {}
    const ok = await login(phone, password);
    if (ok) onSuccess(); else Alert.alert('登录失败', '请检查手机号和密码');
  }, [phone, password, login, onSuccess, remUser, remPass]);

  const doRegister = useCallback(async () => {
    if (!regName.trim()) { Alert.alert('提示', '请输入姓名'); return; }
    if (!regPhone || regPhone.length < 11) { Alert.alert('提示', '请输入正确的手机号'); return; }
    if (!regPwd || regPwd.length < 6) { Alert.alert('提示', '密码至少6位'); return; }
    if (!regCo.trim()) { Alert.alert('提示', '请输入公司名称'); return; }
    try { const s = JSON.parse(sessionStorage.getItem('registered_users') || '[]'); s.push({ name: regName.trim(), phone: regPhone, password: regPwd, company: regCo.trim(), time: new Date().toLocaleString() }); sessionStorage.setItem('registered_users', JSON.stringify(s)); } catch {}
    const ok = await login(regPhone, regPwd);
    if (ok) { Alert.alert('注册成功', `欢迎${regName.trim()}！`); onSuccess(); }
  }, [regName, regPhone, regPwd, regCo, login, onSuccess]);

  const doWxBind = useCallback(async () => {
    if (!wxPhone || wxPhone.length < 11) { Alert.alert('提示', '请输入正确的手机号'); return; }
    if (!wxName.trim()) { Alert.alert('提示', '请输入姓名'); return; }
    if (!wxCo.trim()) { Alert.alert('提示', '请输入公司名称'); return; }
    const ok = await loginWithWechat();
    if (ok) { Alert.alert('绑定成功', `欢迎${wxName.trim()}！`); onSuccess(); }
  }, [wxPhone, wxName, wxCo, loginWithWechat, onSuccess]);

  const inputStyle = { flexDirection: 'row' as const, alignItems: 'center' as const, backgroundColor: colors.chipBg, borderRadius: radius.md, paddingHorizontal: spacing.md, height: 48, gap: spacing.sm };
  const inp = { flex: 1, fontSize: fontSize.md, color: colors.text };
  const btn = { backgroundColor: colors.primary, borderRadius: radius.lg, height: 50, alignItems: 'center' as const, justifyContent: 'center' as const, marginTop: spacing.lg, alignSelf: 'stretch' as const };
  const btnText = { color: '#fff', fontSize: fontSize.lg, fontWeight: '600' as const, letterSpacing: 4 };

  if (wxStage !== 'idle') {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', paddingHorizontal: spacing.xl }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.xl, alignItems: 'center' }}>
          {wxStage === 'verify' ? (
            <>
              <Ionicons name="logo-wechat" size={48} color="#07C160" />
              <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.text, marginTop: spacing.md }}>微信授权登录</Text>
              <View style={{ alignItems: 'center', marginTop: spacing.lg, padding: spacing.md, backgroundColor: '#f0fff4', borderRadius: radius.md }}>
                <Ionicons name="checkmark-circle" size={40} color="#07C160" />
                <Text style={{ fontSize: fontSize.md, fontWeight: '600', color: '#07C160', marginTop: spacing.sm }}>微信验证成功</Text>
              </View>
              <TouchableOpacity style={btn} onPress={() => setWxStage('bind')}><Text style={btnText}>确认授权</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setWxStage('idle')} style={{ marginTop: spacing.md }}><Text style={{ color: colors.textSecondary }}>取消</Text></TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.text }}>绑定信息</Text>
              <View style={{ gap: spacing.md, marginTop: spacing.md, alignSelf: 'stretch' }}>
                <View style={inputStyle}><Ionicons name="person-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={wxName} onChangeText={setWxName} placeholder="请输入姓名" placeholderTextColor={colors.textTertiary} /></View>
                <View style={inputStyle}><Ionicons name="phone-portrait-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={wxPhone} onChangeText={setWxPhone} placeholder="请输入手机号" placeholderTextColor={colors.textTertiary} keyboardType="phone-pad" maxLength={11} /></View>
                <View style={inputStyle}><Ionicons name="business-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={wxCo} onChangeText={setWxCo} placeholder="公司名称（具体店名）" placeholderTextColor={colors.textTertiary} /></View>
              </View>
              <TouchableOpacity style={btn} onPress={doWxBind}><Text style={btnText}>绑定并登录</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setWxStage('idle')} style={{ marginTop: spacing.md }}><Text style={{ color: colors.textSecondary }}>返回</Text></TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', paddingHorizontal: spacing.xl }}>
      <View style={{ alignItems: 'center', marginBottom: spacing.xl }}>
        <View style={{ width: 72, height: 72, borderRadius: 18, backgroundColor: colors.warm, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="home" size={36} color={colors.primary} />
        </View>
        <Text style={{ fontSize: fontSize.xl, fontWeight: '700', color: colors.text, marginTop: spacing.md, letterSpacing: 2 }}>风舟房源</Text>
        <Text style={{ fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs, letterSpacing: 6 }}>安家 · 安心</Text>
      </View>
      <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, ...shadow.card }}>
        <View style={{ flexDirection: 'row', marginBottom: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderLight }}>
          <TouchableOpacity style={{ flex: 1, paddingVertical: spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: activeTab === 'password' ? colors.primary : 'transparent' }} onPress={() => setActiveTab('password')}>
            <Text style={{ fontSize: fontSize.md, color: activeTab === 'password' ? colors.primary : colors.textTertiary, fontWeight: activeTab === 'password' ? '600' : '400' }}>密码登录</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ flex: 1, paddingVertical: spacing.md, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: activeTab === 'register' ? colors.primary : 'transparent' }} onPress={() => setActiveTab('register')}>
            <Text style={{ fontSize: fontSize.md, color: activeTab === 'register' ? colors.primary : colors.textTertiary, fontWeight: activeTab === 'register' ? '600' : '400' }}>注册</Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'register' ? (
          <View style={{ gap: spacing.md }}>
            <View style={inputStyle}><Ionicons name="person-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={regName} onChangeText={setRegName} placeholder="请输入姓名" placeholderTextColor={colors.textTertiary} /></View>
            <View style={inputStyle}><Ionicons name="phone-portrait-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={regPhone} onChangeText={setRegPhone} placeholder="请输入手机号" placeholderTextColor={colors.textTertiary} keyboardType="phone-pad" maxLength={11} /></View>
            <View style={inputStyle}><Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={regPwd} onChangeText={setRegPwd} placeholder="请设置密码（至少6位）" placeholderTextColor={colors.textTertiary} secureTextEntry /></View>
            <View style={inputStyle}><Ionicons name="business-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={regCo} onChangeText={setRegCo} placeholder="公司名称（具体店名）" placeholderTextColor={colors.textTertiary} /></View>
            <TouchableOpacity style={btn} onPress={doRegister}><Text style={btnText}>注 册</Text></TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={{ gap: spacing.md }}>
              <View style={inputStyle}><Ionicons name="phone-portrait-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={phone} onChangeText={setPhone} placeholder="请输入手机号" placeholderTextColor={colors.textTertiary} keyboardType="phone-pad" maxLength={11} /></View>
              <View style={inputStyle}><Ionicons name="lock-closed-outline" size={20} color={colors.textSecondary} /><TextInput style={inp} value={password} onChangeText={setPassword} placeholder="请输入密码" placeholderTextColor={colors.textTertiary} secureTextEntry={!showPwd} /><TouchableOpacity onPress={() => setShowPwd(!showPwd)}><Ionicons name={showPwd ? 'eye-outline' : 'eye-off-outline'} size={20} color={colors.textTertiary} /></TouchableOpacity></View>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.xs, marginTop: spacing.sm }}>
              <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }} onPress={() => setRemUser(!remUser)}><Ionicons name={remUser ? 'checkbox' : 'square-outline'} size={20} color={remUser ? colors.primary : colors.textTertiary} /><Text style={{ fontSize: fontSize.sm, color: colors.textSecondary }}>记住用户名</Text></TouchableOpacity>
              <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }} onPress={() => setRemPass(!remPass)}><Ionicons name={remPass ? 'checkbox' : 'square-outline'} size={20} color={remPass ? colors.primary : colors.textTertiary} /><Text style={{ fontSize: fontSize.sm, color: colors.textSecondary }}>记住密码</Text></TouchableOpacity>
            </View>
            <TouchableOpacity style={btn} onPress={doLogin} disabled={isLoading}>{isLoading ? <ActivityIndicator color="#fff" /> : <Text style={btnText}>登 录</Text>}</TouchableOpacity>
            <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: spacing.md, paddingVertical: spacing.md, gap: spacing.sm, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg }} onPress={() => setWxStage('verify')}>
              <Ionicons name="logo-wechat" size={22} color="#07C160" /><Text style={{ fontSize: fontSize.md, color: '#07C160', fontWeight: '500' }}>微信登录</Text>
            </TouchableOpacity>
          </>
        )}
        <Text style={{ textAlign: 'center', fontSize: fontSize.xs, color: colors.textTertiary, marginTop: spacing.md }}>{activeTab === 'register' ? '注册即表示同意服务条款' : '演示：冯建勋 15543115886 / 123456'}</Text>
      </View>
    </View>
  );
}

// 登录守卫
function LoginGuard({ children }: { children: React.ReactNode }) {
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const [needLogin, setNeedLogin] = useState(false);
  useEffect(() => { if (!isLoggedIn) { const t = setTimeout(() => setNeedLogin(true), 200); return () => clearTimeout(t); } else setNeedLogin(false); }, [isLoggedIn]);
  if (needLogin) return <LoginScreen onSuccess={() => setNeedLogin(false)} />;
  return <>{children}</>;
}

export default function RootLayout() {
  const hasParams = typeof window !== 'undefined' && window.location.search.length > 0;
  const alreadyLoaded = typeof window !== 'undefined' && sessionStorage.getItem('app_loaded') === '1';
  const [showSplash, setShowSplash] = useState(!hasParams && !alreadyLoaded);

  useEffect(() => { if (typeof window !== 'undefined') sessionStorage.setItem('app_loaded', '1'); }, []);

  if (showSplash) return <SplashScreen onFinish={() => setShowSplash(false)} />;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LoginGuard>
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', animationDuration: 300, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="property-list" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="property-detail" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="map" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="chat" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="property-docs" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="favorites" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="history" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="bug-reports" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="property-media" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="bulletin-edit" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="login" options={{ animation: 'fade', presentation: 'modal' }} />
            <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
          </Stack>
        </LoginGuard>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
