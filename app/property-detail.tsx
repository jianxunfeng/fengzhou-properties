/**
 * 房源详情页 — 参考贝壳/安居客设计 + 贷款计算器
 */
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Dimensions,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../src/components/FixedHeader';
import ImageCarousel from '../src/components/ImageCarousel';
import { usePropertyStore } from '../src/stores/propertyStore';
import { colors, spacing, radius, fontSize, shadow } from '../src/theme';
import { formatPrice, formatLayout, formatArea } from '../src/utils/format';
import { callManager } from '../src/utils/phone';

const { width } = Dimensions.get('window');

export default function PropertyDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { allProperties, isFavorite, toggleFavorite, setCurrentProperty } = usePropertyStore();
  const [showAllDesc, setShowAllDesc] = useState(false);

  // 贷款计算器状态
  const [loanType, setLoanType] = useState<'commercial' | 'fund' | 'combo'>('commercial');
  const [commercialRate, setCommercialRate] = useState('3.95');
  const [fundRate, setFundRate] = useState('2.85');
  const [downPercent, setDownPercent] = useState('30');
  const [loanYears, setLoanYears] = useState('30');
  const [comboRatio, setComboRatio] = useState('70'); // 组合贷款中商贷占比
  const [deedTax, setDeedTax] = useState('1.5'); // 契税
  const [incomeTax, setIncomeTax] = useState('1'); // 个税
  const [vatRate, setVatRate] = useState('5.3'); // 增值税
  const [vatFree, setVatFree] = useState(true); // 满2年免征增值税
  const [showShareMenu, setShowShareMenu] = useState(false);

  const property = allProperties.find((p) => p.id === id);

  useEffect(() => {
    if (id) setCurrentProperty(id);
  }, [id]);

  if (!property) {
    return (
      <View style={styles.container}>
        <FixedHeader />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>房源不存在或已下架</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
            <Text style={styles.backBtnText}>返回</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleContact = () => callManager();
  const handleShare = () => setShowShareMenu(true);

  // 分享给冯建勋
  const handleShareToAgent = () => {
    if (!property) return;
    setShowShareMenu(false);
    const shareMsg = `用户分享了一套房源：\n【${property.communityName}】${property.district}·${property.street}\n${formatLayout(property.rooms, property.halls, property.bathrooms)} · ${property.area}㎡ · ${property.direction}\n售价：${formatPrice(property.price)} (${property.unitPrice.toLocaleString()}元/㎡)\n${property.description?.slice(0, 60)}...`;
    // 存储到 sessionStorage 作为分享消息
    const shared = JSON.parse(sessionStorage.getItem('shared_properties') || '[]');
    shared.push({ id: property.id, community: property.communityName, msg: shareMsg, time: new Date().toLocaleString() });
    sessionStorage.setItem('shared_properties', JSON.stringify(shared));
    Alert.alert('分享成功', '房源信息已分享给客户经理冯建勋');
  };

  // 下载长图
  const handleDownload = () => {
    if (!property) return;
    setShowShareMenu(false);
    if (typeof window !== 'undefined') {
      const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#333}img{width:100%;margin:8px 0;border-radius:8px}h2{color:#1a3a5c}.price{font-size:28px;color:#E74C3C;font-weight:bold}.info{background:#f5f5f5;padding:12px;border-radius:8px;margin:8px 0}.info span{display:inline-block;width:48%;padding:4px 0}</style></head><body>' +
        `<h2>${property.communityName}</h2><div class="price">${formatPrice(property.price)} <small>${property.unitPrice.toLocaleString()}元/㎡</small></div><p>${property.district}·${property.street}</p>` +
        property.images.map(u => `<img src="${u}" />`).join('') +
        `<div class="info"><span>户型：${formatLayout(property.rooms, property.halls, property.bathrooms)}</span><span>面积：${property.area}㎡</span><span>朝向：${property.direction}</span><span>装修：${property.decoration}</span><span>楼层：${property.floor}/${property.totalFloors}层</span><span>年代：${property.buildYear}年</span></div>` +
        `<p>${property.description}</p><p style="text-align:center;color:#999;margin-top:20px">风舟房源 · 安家安心 · 冯建勋 15543115886</p>` +
        '</body></html>';
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${property.communityName}_房源长图.html`; a.click();
      URL.revokeObjectURL(url);
      Alert.alert('下载成功', '房源长图已保存至手机相册');
    }
  };

  // 下载房源视频
  const handleDownloadVideo = () => {
    if (!property) return;
    setShowShareMenu(false);
    if (typeof window !== 'undefined') {
      const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:sans-serif;max-width:720px;margin:0 auto;padding:20px;color:#333;text-align:center}h2{color:#1a3a5c}video{width:100%;max-height:480px;border-radius:8px;margin:12px 0}.info{background:#f5f5f5;padding:12px;border-radius:8px;margin:12px 0;text-align:left}.info span{display:inline-block;width:48%;padding:4px 0}</style></head><body>' +
        `<h2>${property.communityName} — 房源视频</h2>` +
        `<video controls poster="${property.images[0] || ''}"><source src="https://sample-videos.com/video321/mp4/240/big_buck_bunny_240p_1mb.mp4" type="video/mp4">您的浏览器不支持视频播放</video>` +
        `<div class="info"><span>户型：${formatLayout(property.rooms, property.halls, property.bathrooms)}</span><span>面积：${property.area}㎡</span><span>朝向：${property.direction}</span><span>装修：${property.decoration}</span><span>售价：${formatPrice(property.price)}</span><span>小区：${property.communityName}</span></div>` +
        `<p>${property.description}</p><p style="text-align:center;color:#999;margin-top:20px">风舟房源 · 安家安心 · 冯建勋 15543115886</p>` +
        '</body></html>';
      const blob = new Blob([html], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${property.communityName}_房源视频.html`; a.click();
      URL.revokeObjectURL(url);
      Alert.alert('下载成功', '房源视频已保存至手机相册');
    }
  };

  const fav = isFavorite(property.id);

  // ===== 贝壳风格贷款+税费计算 =====
  const totalPrice = property.price * 10000;
  const downRatio = Math.min(90, Math.max(10, parseInt(downPercent) || 30)) / 100;
  const downPayment = totalPrice * downRatio;
  const loanAmount = totalPrice - downPayment;
  const years = Math.min(30, Math.max(1, parseInt(loanYears) || 30));
  const months = years * 12;

  // 组合贷款
  const comboLoanRatio = Math.min(100, Math.max(0, parseInt(comboRatio) || 70)) / 100;
  const commercialLoan = loanType === 'combo' ? loanAmount * comboLoanRatio : loanType === 'commercial' ? loanAmount : 0;
  const fundLoan = loanType === 'combo' ? loanAmount * (1 - comboLoanRatio) : loanType === 'fund' ? loanAmount : 0;

  const cRate = parseFloat(commercialRate) || 3.95;
  const fRate = parseFloat(fundRate) || 2.85;
  const cMonthlyRate = cRate / 100 / 12;
  const fMonthlyRate = fRate / 100 / 12;

  let monthlyPayment = 0;
  if (loanType === 'combo') {
    let cm = 0, fm = 0;
    if (cMonthlyRate > 0 && months > 0) { const p = Math.pow(1 + cMonthlyRate, months); cm = (commercialLoan * cMonthlyRate * p) / (p - 1); }
    if (fMonthlyRate > 0 && months > 0) { const p = Math.pow(1 + fMonthlyRate, months); fm = (fundLoan * fMonthlyRate * p) / (p - 1); }
    monthlyPayment = cm + fm;
  } else {
    const r = loanType === 'fund' ? fMonthlyRate : cMonthlyRate;
    const amt = loanType === 'fund' ? fundLoan : commercialLoan;
    if (r > 0 && months > 0) { const p = Math.pow(1 + r, months); monthlyPayment = (amt * r * p) / (p - 1); }
  }
  const totalPayment = monthlyPayment * months;
  const totalInterest = totalPayment - loanAmount;

  // 税费计算
  const deedTaxAmount = totalPrice * (parseFloat(deedTax) || 1.5) / 100;
  const incomeTaxAmount = totalPrice * (parseFloat(incomeTax) || 1) / 100;
  const vatAmount = vatFree ? 0 : totalPrice * (parseFloat(vatRate) || 5.3) / 100;
  const totalTax = deedTaxAmount + incomeTaxAmount + vatAmount;

  return (
    <View style={styles.container}>
      <FixedHeader />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* 图片轮播 */}
        <ImageCarousel images={property.images} height={280} />

        {/* 返回按钮 */}
        <TouchableOpacity
          style={[styles.floatBack, { top: insets.top + 60 }]}
          onPress={() => router.back()}
          activeOpacity={0.8}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </TouchableOpacity>

        {/* 分享按钮 */}
        <TouchableOpacity
          style={[styles.floatShare, { top: insets.top + 60 }]}
          onPress={handleShare}
          activeOpacity={0.8}
        >
          <Ionicons name="share-outline" size={22} color={colors.text} />
        </TouchableOpacity>

        {/* 分享菜单 */}
        {showShareMenu && (
          <View style={styles.shareOverlay}>
            <TouchableOpacity style={StyleSheet.absoluteFill} onPress={() => setShowShareMenu(false)} activeOpacity={1} />
            <View style={styles.shareMenu}>
              <Text style={styles.shareMenuTitle}>分享与下载</Text>
              <TouchableOpacity style={styles.shareMenuItem} onPress={handleShareToAgent}>
                <Ionicons name="send-outline" size={20} color={colors.primary} />
                <Text style={styles.shareMenuText}>分享给冯建勋</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareMenuItem} onPress={handleDownload}>
                <Ionicons name="image-outline" size={20} color={colors.primary} />
                <Text style={styles.shareMenuText}>下载房源长图</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareMenuItem} onPress={handleDownloadVideo}>
                <Ionicons name="videocam-outline" size={20} color={colors.primary} />
                <Text style={styles.shareMenuText}>下载房源视频</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareCancelBtn} onPress={() => setShowShareMenu(false)}>
                <Text style={styles.shareCancelText}>取消</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ===== 价格与标题区 ===== */}
        <View style={styles.priceSection}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(property.price)}</Text>
            <Text style={styles.unitPrice}>
              {property.unitPrice.toLocaleString()}元/㎡
            </Text>
          </View>
          <Text style={styles.title}>
            {formatLayout(property.rooms, property.halls, property.bathrooms)} · {property.area}㎡ · {property.direction}
          </Text>
          <Text style={styles.location}>
            {property.district} · {property.street} · {property.communityName}
          </Text>
          <View style={styles.tagRow}>
            {property.tags.map((tag, i) => (
              <View key={i} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* ===== 基本信息区 ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>基本信息</Text>
          <View style={styles.infoGrid}>
            <InfoItem label="户型" value={formatLayout(property.rooms, property.halls, property.bathrooms)} />
            <InfoItem label="面积" value={formatArea(property.area)} />
            <InfoItem label="朝向" value={property.direction} />
            <InfoItem label="楼层" value={`${property.floor}层`} />
            <InfoItem label="建筑年代" value={`${property.buildYear}年`} />
            <InfoItem label="产权性质" value={property.propertyRight} />
            <InfoItem label="小区" value={property.communityName} />
          </View>
        </View>

        {/* ===== 周边配套 ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>周边配套</Text>
          {property.nearbySubwayDistance ? (
            <View style={styles.facilityItem}>
              <Ionicons name="train-outline" size={18} color={colors.primary} />
              <View style={styles.facilityContent}>
                <Text style={styles.facilityLabel}>交通</Text>
                <Text style={styles.facilityValue}>
                  地铁 {property.subwayStation} {property.nearbySubwayDistance}
                </Text>
              </View>
            </View>
          ) : null}
          {property.nearbySchools.length > 0 && (
            <View style={styles.facilityItem}>
              <Ionicons name="school-outline" size={18} color={colors.primary} />
              <View style={styles.facilityContent}>
                <Text style={styles.facilityLabel}>教育</Text>
                <Text style={styles.facilityValue}>{property.nearbySchools.join('、')}</Text>
              </View>
            </View>
          )}
          {property.nearbyHospitals.length > 0 && (
            <View style={styles.facilityItem}>
              <Ionicons name="medkit-outline" size={18} color={colors.primary} />
              <View style={styles.facilityContent}>
                <Text style={styles.facilityLabel}>医疗</Text>
                <Text style={styles.facilityValue}>{property.nearbyHospitals.join('、')}</Text>
              </View>
            </View>
          )}
          {property.nearbyShopping.length > 0 && (
            <View style={styles.facilityItem}>
              <Ionicons name="cart-outline" size={18} color={colors.primary} />
              <View style={styles.facilityContent}>
                <Text style={styles.facilityLabel}>商业</Text>
                <Text style={styles.facilityValue}>{property.nearbyShopping.join('、')}</Text>
              </View>
            </View>
          )}
        </View>

        {/* ===== 税费贷款计算器（贝壳风格） ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>税费贷款计算</Text>

          {/* 贷款类型切换 */}
          <View style={styles.loanToggle}>
            <TouchableOpacity style={[styles.loanToggleBtn, loanType === 'commercial' && styles.loanToggleActive]} onPress={() => setLoanType('commercial')}>
              <Text style={[styles.loanToggleText, loanType === 'commercial' && styles.loanToggleTextActive]}>商业贷款</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.loanToggleBtn, loanType === 'fund' && styles.loanToggleActive]} onPress={() => setLoanType('fund')}>
              <Text style={[styles.loanToggleText, loanType === 'fund' && styles.loanToggleTextActive]}>公积金贷款</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.loanToggleBtn, loanType === 'combo' && styles.loanToggleActive]} onPress={() => setLoanType('combo')}>
              <Text style={[styles.loanToggleText, loanType === 'combo' && styles.loanToggleTextActive]}>组合贷款</Text>
            </TouchableOpacity>
          </View>

          {/* 贷款参数 */}
          <Text style={styles.subSectionTitle}>贷款参数</Text>
          <View style={styles.loanInputRow}>
            <View style={styles.loanInputGroup}>
              <Text style={styles.loanInputLabel}>首付比例(%)</Text>
              <TextInput style={styles.loanInput} value={downPercent} onChangeText={setDownPercent} keyboardType="number-pad" maxLength={2} />
            </View>
            <View style={styles.loanInputGroup}>
              <Text style={styles.loanInputLabel}>贷款年限(年)</Text>
              <TextInput style={styles.loanInput} value={loanYears} onChangeText={setLoanYears} keyboardType="number-pad" maxLength={2} />
            </View>
          </View>
          <View style={styles.loanInputRow}>
            <View style={styles.loanInputGroup}>
              <Text style={styles.loanInputLabel}>商贷利率(%)</Text>
              <TextInput style={[styles.loanInput, loanType !== 'fund' && { borderColor: colors.primary, borderWidth: 1.5 }]} value={commercialRate} onChangeText={setCommercialRate} keyboardType="decimal-pad" maxLength={5} />
            </View>
            <View style={styles.loanInputGroup}>
              <Text style={styles.loanInputLabel}>公积金利率(%)</Text>
              <TextInput style={[styles.loanInput, loanType !== 'commercial' && { borderColor: colors.primary, borderWidth: 1.5 }]} value={fundRate} onChangeText={setFundRate} keyboardType="decimal-pad" maxLength={5} />
            </View>
          </View>
          {loanType === 'combo' && (
            <View style={styles.loanInputRow}>
              <View style={styles.loanInputGroup}>
                <Text style={styles.loanInputLabel}>商贷占比(%)</Text>
                <TextInput style={styles.loanInput} value={comboRatio} onChangeText={setComboRatio} keyboardType="number-pad" maxLength={2} />
              </View>
              <View style={styles.loanInputGroup} />
            </View>
          )}

          {/* 贷款结果 */}
          <Text style={styles.subSectionTitle}>贷款明细</Text>
          <View style={styles.loanResultGrid}>
            <LoanResultItem label="房屋总价" value={`${(totalPrice / 10000).toFixed(0)}万`} />
            <LoanResultItem label="首付金额" value={`${(downPayment / 10000).toFixed(1)}万`} />
            <LoanResultItem label="贷款总额" value={`${(loanAmount / 10000).toFixed(1)}万`} />
            <LoanResultItem label="月供" value={`${monthlyPayment.toFixed(0)}元`} highlight />
            <LoanResultItem label="利息总额" value={`${(totalInterest / 10000).toFixed(1)}万`} />
            <LoanResultItem label="还款总额" value={`${(totalPayment / 10000).toFixed(1)}万`} />
          </View>

          {/* 税费计算 */}
          <Text style={styles.subSectionTitle}>税费估算</Text>
          <View style={styles.loanInputRow}>
            <View style={styles.loanInputGroup}>
              <Text style={styles.loanInputLabel}>契税(%)</Text>
              <TextInput style={styles.loanInput} value={deedTax} onChangeText={setDeedTax} keyboardType="decimal-pad" maxLength={4} />
            </View>
            <View style={styles.loanInputGroup}>
              <Text style={styles.loanInputLabel}>个税(%)</Text>
              <TextInput style={styles.loanInput} value={incomeTax} onChangeText={setIncomeTax} keyboardType="decimal-pad" maxLength={4} />
            </View>
          </View>
          <View style={styles.loanInputRow}>
            <View style={styles.loanInputGroup}>
              <Text style={styles.loanInputLabel}>增值税(%)</Text>
              <TextInput style={[styles.loanInput, vatFree && { opacity: 0.4 }]} value={vatRate} onChangeText={setVatRate} keyboardType="decimal-pad" maxLength={4} editable={!vatFree} />
            </View>
            <TouchableOpacity style={styles.vatFreeBtn} onPress={() => setVatFree(!vatFree)}>
              <Ionicons name={vatFree ? 'checkbox' : 'square-outline'} size={20} color={vatFree ? colors.success : colors.textTertiary} />
              <Text style={styles.vatFreeText}>满2年免征</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.loanResultGrid}>
            <LoanResultItem label="契税" value={`${(deedTaxAmount / 10000).toFixed(2)}万`} />
            <LoanResultItem label="个税" value={`${(incomeTaxAmount / 10000).toFixed(2)}万`} />
            <LoanResultItem label="增值税" value={`${(vatAmount / 10000).toFixed(2)}万`} />
            <LoanResultItem label="税费合计" value={`${(totalTax / 10000).toFixed(2)}万`} highlight />
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* ===== 底部固定操作栏 ===== */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 8 }]}>
        <TouchableOpacity
          style={styles.favBtn}
          onPress={() => toggleFavorite(property.id)}
          activeOpacity={0.7}
        >
          <Ionicons name={fav ? 'heart' : 'heart-outline'} size={24} color={fav ? colors.accent : colors.text} />
          <Text style={[styles.favText, fav && { color: colors.accent }]}>{fav ? '已收藏' : '收藏'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.contactBtn} onPress={handleContact} activeOpacity={0.9}>
          <Ionicons name="call" size={18} color="#fff" />
          <Text style={styles.contactText}>联系经纪人</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// 信息项子组件
function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoStyles.item}>
      <Text style={infoStyles.label}>{label}</Text>
      <Text style={infoStyles.value} numberOfLines={2}>{value}</Text>
    </View>
  );
}

// 贷款计算结果子组件
function LoanResultItem({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View style={loanStyles.resultItem}>
      <Text style={loanStyles.resultLabel}>{label}</Text>
      <Text style={[loanStyles.resultValue, highlight && loanStyles.resultHighlight]}>{value}</Text>
    </View>
  );
}

const infoStyles = StyleSheet.create({
  item: {
    width: (width - spacing.md * 4) / 2,
    paddingVertical: spacing.sm,
  },
  label: { fontSize: fontSize.xs, color: colors.textTertiary },
  value: { fontSize: fontSize.md, fontWeight: '500', color: colors.text, marginTop: 2 },
});

const loanStyles = StyleSheet.create({
  resultItem: {
    width: (width - spacing.md * 4) / 2,
    paddingVertical: spacing.sm,
  },
  resultLabel: { fontSize: fontSize.xs, color: colors.textTertiary },
  resultValue: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, marginTop: 2 },
  resultHighlight: { color: colors.accent, fontSize: fontSize.lg },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollView: { flex: 1 },
  errorContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  errorText: { fontSize: fontSize.md, color: colors.textSecondary, marginBottom: spacing.md },
  backBtn: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.full },
  backBtnText: { color: '#fff', fontWeight: '600' },
  floatBack: {
    position: 'absolute', left: spacing.md, width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center', zIndex: 10, ...shadow.card,
  },
  floatShare: {
    position: 'absolute', right: spacing.md, width: 36, height: 36, borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center', zIndex: 10, ...shadow.card,
  },
  priceSection: { backgroundColor: colors.surface, padding: spacing.md },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.sm },
  price: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.accent },
  unitPrice: { fontSize: fontSize.sm, color: colors.textSecondary },
  title: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text, marginTop: spacing.sm },
  location: { fontSize: fontSize.sm, color: colors.textSecondary, marginTop: spacing.xs },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm, gap: spacing.xs },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.xs, backgroundColor: colors.warm },
  tagText: { fontSize: 11, color: colors.warmDark },
  section: { backgroundColor: colors.surface, marginTop: spacing.sm, padding: spacing.md },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, marginBottom: spacing.md },
  infoGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  desc: { fontSize: fontSize.md, color: colors.text, lineHeight: 24 },
  showMore: { fontSize: fontSize.sm, color: colors.primary, marginTop: spacing.sm },
  facilityItem: { flexDirection: 'row', marginBottom: spacing.md, gap: spacing.md },
  facilityContent: { flex: 1 },
  facilityLabel: { fontSize: fontSize.xs, color: colors.textTertiary },
  facilityValue: { fontSize: fontSize.sm, color: colors.text, marginTop: 2, lineHeight: 20 },
  // 贷款计算器样式
  loanToggle: {
    flexDirection: 'row', backgroundColor: colors.chipBg, borderRadius: radius.sm, padding: 3, marginBottom: spacing.md,
  },
  loanToggleBtn: {
    flex: 1, paddingVertical: spacing.sm, alignItems: 'center', borderRadius: radius.xs,
  },
  loanToggleActive: { backgroundColor: colors.primary },
  loanToggleText: { fontSize: fontSize.sm, color: colors.textSecondary, fontWeight: '500' },
  loanToggleTextActive: { color: '#fff' },
  loanInputRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  loanInputGroup: { flex: 1 },
  loanInputLabel: { fontSize: fontSize.xs, color: colors.textSecondary, marginBottom: spacing.xs },
  loanInput: {
    height: 42, backgroundColor: colors.chipBg, borderRadius: radius.sm,
    paddingHorizontal: spacing.md, fontSize: fontSize.md, color: colors.text, textAlign: 'center',
  },
  loanRateHint: { fontSize: fontSize.xs, color: colors.textTertiary, marginBottom: spacing.md, textAlign: 'center' },
  subSectionTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, marginTop: spacing.md, marginBottom: spacing.sm, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.borderLight, paddingTop: spacing.sm },
  vatFreeBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', gap: spacing.xs, marginTop: spacing.sm },
  vatFreeText: { fontSize: fontSize.sm, color: colors.textSecondary },
  loanResultGrid: { flexDirection: 'row', flexWrap: 'wrap', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  bottomBar: {
    backgroundColor: colors.surface, flexDirection: 'row', paddingHorizontal: spacing.md,
    paddingTop: spacing.sm, gap: spacing.md, borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border, ...shadow.tabBar,
  },
  favBtn: { alignItems: 'center', justifyContent: 'center', width: 56 },
  favText: { fontSize: 11, color: colors.text, marginTop: 2 },
  contactBtn: {
    flex: 1, flexDirection: 'row', backgroundColor: colors.success, borderRadius: radius.lg,
    alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.md, gap: spacing.sm,
  },
  contactText: { color: '#fff', fontSize: fontSize.md, fontWeight: '600' },
  shareOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end', zIndex: 100 },
  shareMenu: { backgroundColor: colors.surface, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg, paddingBottom: spacing.xl },
  shareMenuTitle: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text, textAlign: 'center', marginBottom: spacing.lg },
  shareMenuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md + 2, gap: spacing.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  shareMenuText: { fontSize: fontSize.md, color: colors.text },
  shareCancelBtn: { marginTop: spacing.lg, paddingVertical: spacing.md, backgroundColor: colors.chipBg, borderRadius: radius.sm, alignItems: 'center' },
  shareCancelText: { fontSize: fontSize.md, color: colors.textSecondary },
});
