/**
 * 房源图片视频上传 — 冯建勋专属
 */
import { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import FixedHeader from '../src/components/FixedHeader';
import { usePropertyStore } from '../src/stores/propertyStore';
import { colors, spacing, radius, fontSize, shadow } from '../src/theme';

export default function PropertyMediaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { allProperties, replaceAllProperties } = usePropertyStore();

  const [selectedId, setSelectedId] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [photoUrl, setPhotoUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [video, setVideo] = useState('');

  const selectedProp = allProperties.find(p => p.id === selectedId);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
    setShowDropdown(false);
    const prop = allProperties.find(p => p.id === id);
    if (prop) {
      setPhotos([...prop.images]);
      setVideo(prop.videoUrl || '');
      setPhotoUrl('');
      setVideoUrl('');
    }
  }, [allProperties]);

  const handleAddPhoto = useCallback(() => {
    const url = photoUrl.trim();
    if (!url) { Alert.alert('提示', '请输入图片URL'); return; }
    if (!url.startsWith('http')) { Alert.alert('提示', '请输入有效的图片URL（以http开头）'); return; }
    setPhotos(prev => [...prev, url]);
    setPhotoUrl('');
  }, [photoUrl]);

  // 从本地文件上传图片
  const handleLocalPhotoUpload = useCallback(() => {
    if (typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.multiple = true;
    input.onchange = (e: any) => {
      const files = e.target.files;
      if (!files || files.length === 0) return;
      Array.from(files).forEach((file: any) => {
        const reader = new FileReader();
        reader.onload = (ev: any) => {
          setPhotos(prev => [...prev, ev.target.result]);
        };
        reader.readAsDataURL(file);
      });
    };
    input.click();
  }, []);

  // 从本地文件上传视频
  const handleLocalVideoUpload = useCallback(() => {
    if (typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'video/*';
    input.onchange = (e: any) => {
      const file = e.target.files?.[0];
      if (!file) return;
      // 视频较大，使用对象URL
      const url = URL.createObjectURL(file);
      setVideo(url);
      Alert.alert('提示', '视频已选择（临时链接，刷新后失效。建议同时输入网络URL以持久保存）');
    };
    input.click();
  }, []);

  const handleRemovePhoto = useCallback((index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  }, []);

  const handleSave = useCallback(() => {
    if (!selectedId) { Alert.alert('提示', '请先选择房源'); return; }
    if (!selectedProp) return;

    const updated = allProperties.map(p => {
      if (p.id === selectedId) {
        return { ...p, images: photos, videoUrl: video };
      }
      return p;
    });
    replaceAllProperties(updated);
    Alert.alert('保存成功', '房源图片和视频已更新');
  }, [selectedId, selectedProp, photos, video, allProperties, replaceAllProperties]);

  return (
    <View style={styles.container}>
      <FixedHeader />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 40 }} showsVerticalScrollIndicator={false}>
        <View style={styles.backRow}>
          <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} activeOpacity={0.7}>
            <Ionicons name="chevron-back" size={24} color={colors.text} />
            <Text style={styles.backText}>返回</Text>
          </TouchableOpacity>
          <Text style={styles.pageTitle}>上传图片/视频</Text>
          <View style={{ width: 60 }} />
        </View>

        {/* 房源选择 */}
        <View style={styles.section}>
          <Text style={styles.label}>选择房源</Text>
          <TouchableOpacity style={styles.selector} onPress={() => setShowDropdown(!showDropdown)} activeOpacity={0.7}>
            <Text style={[styles.selectorText, !selectedProp && { color: colors.textTertiary }]}>
              {selectedProp ? `${selectedProp.communityName} · ${selectedProp.district}` : '请选择要更新的房源...'}
            </Text>
            <Ionicons name={showDropdown ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
          </TouchableOpacity>
          {showDropdown && (
            <View style={styles.dropdown}>
              <ScrollView style={{ maxHeight: 260 }}>
                {allProperties.filter(p => p.status === '在售').map(p => (
                  <TouchableOpacity key={p.id} style={[styles.dropItem, selectedId === p.id && styles.dropItemActive]} onPress={() => handleSelect(p.id)}>
                    <Text style={[styles.dropItemText, selectedId === p.id && { color: '#fff' }]}>{p.communityName} · {p.district} · {p.rooms}室{p.area}㎡</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        {selectedProp && (
          <>
            {/* 图片管理 */}
            <View style={styles.section}>
              <Text style={styles.label}>房源图片（{photos.length}张）</Text>
              <View style={styles.photoGrid}>
                {photos.map((url, i) => (
                  <View key={i} style={styles.photoItem}>
                    <Image source={{ uri: url }} style={styles.photo} />
                    <TouchableOpacity style={styles.photoRemove} onPress={() => handleRemovePhoto(i)}>
                      <Ionicons name="close-circle" size={22} color={colors.accent} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <View style={styles.addRow}>
                <TextInput style={styles.input} value={photoUrl} onChangeText={setPhotoUrl} placeholder="输入图片URL（https://...）" placeholderTextColor={colors.textTertiary} />
                <TouchableOpacity style={styles.addBtn} onPress={handleAddPhoto}><Text style={styles.addBtnText}>添加URL</Text></TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.uploadBtn} onPress={handleLocalPhotoUpload} activeOpacity={0.7}>
                <Ionicons name="images-outline" size={18} color={colors.primary} />
                <Text style={styles.uploadBtnText}>从电脑/手机相册选择图片</Text>
              </TouchableOpacity>
            </View>

            {/* 视频管理 */}
            <View style={styles.section}>
              <Text style={styles.label}>房源视频</Text>
              {video ? (
                <View style={styles.videoRow}>
                  <Ionicons name="videocam" size={24} color={colors.success} />
                  <Text style={styles.videoUrl} numberOfLines={1}>{video.startsWith('blob:') ? '本地视频文件' : video}</Text>
                  <TouchableOpacity onPress={() => setVideo('')}><Ionicons name="trash-outline" size={20} color={colors.accent} /></TouchableOpacity>
                </View>
              ) : (
                <Text style={{ color: colors.textTertiary, fontSize: fontSize.sm }}>暂未设置视频</Text>
              )}
              <View style={[styles.addRow, { marginTop: spacing.sm }]}>
                <TextInput style={styles.input} value={videoUrl} onChangeText={setVideoUrl} placeholder="输入视频URL（https://...）" placeholderTextColor={colors.textTertiary} />
                <TouchableOpacity style={styles.addBtn} onPress={() => { if (videoUrl.trim()) { setVideo(videoUrl.trim()); setVideoUrl(''); } }}>
                  <Text style={styles.addBtnText}>设置URL</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.uploadBtn} onPress={handleLocalVideoUpload} activeOpacity={0.7}>
                <Ionicons name="videocam-outline" size={18} color={colors.primary} />
                <Text style={styles.uploadBtnText}>从电脑/手机相册选择视频</Text>
              </TouchableOpacity>
            </View>

            {/* 保存 */}
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.9}>
              <Ionicons name="save-outline" size={20} color="#fff" />
              <Text style={styles.saveBtnText}>保存更新</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  backRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, backgroundColor: colors.surface, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border },
  backBtn: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.md },
  backText: { fontSize: fontSize.md, color: colors.primary, marginLeft: -spacing.xs },
  pageTitle: { fontSize: fontSize.md, fontWeight: '600', color: colors.text },
  section: { backgroundColor: colors.surface, marginHorizontal: spacing.md, marginTop: spacing.md, borderRadius: radius.md, padding: spacing.md, ...shadow.card },
  label: { fontSize: fontSize.md, fontWeight: '600', color: colors.text, marginBottom: spacing.sm },
  selector: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.chipBg, borderRadius: radius.sm, padding: spacing.md },
  selectorText: { fontSize: fontSize.md, color: colors.text, flex: 1 },
  dropdown: { backgroundColor: colors.surface, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.border, marginTop: spacing.xs, ...shadow.card },
  dropItem: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm + 2, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderLight },
  dropItemActive: { backgroundColor: colors.primary },
  dropItemText: { fontSize: fontSize.sm, color: colors.text },
  photoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  photoItem: { position: 'relative' },
  photo: { width: 80, height: 60, borderRadius: radius.xs, backgroundColor: colors.chipBg },
  photoRemove: { position: 'absolute', top: -8, right: -8 },
  addRow: { flexDirection: 'row', gap: spacing.sm },
  input: { flex: 1, height: 42, backgroundColor: colors.chipBg, borderRadius: radius.sm, paddingHorizontal: spacing.md, fontSize: fontSize.sm, color: colors.text },
  addBtn: { paddingHorizontal: spacing.md, backgroundColor: colors.primary, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  addBtnText: { color: '#fff', fontSize: fontSize.sm, fontWeight: '500' },
  uploadBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: spacing.sm, paddingVertical: spacing.sm + 2, borderWidth: 1.5, borderColor: colors.primary, borderStyle: 'dashed', borderRadius: radius.sm, gap: spacing.sm },
  uploadBtnText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '500' },
  videoRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.chipBg, borderRadius: radius.sm, padding: spacing.sm },
  videoUrl: { flex: 1, fontSize: fontSize.xs, color: colors.textSecondary },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginHorizontal: spacing.md, marginTop: spacing.lg, backgroundColor: colors.success, borderRadius: radius.lg, paddingVertical: spacing.md + 2, gap: spacing.sm },
  saveBtnText: { color: '#fff', fontSize: fontSize.lg, fontWeight: '600' },
});
