import { Linking, Alert, Platform } from 'react-native';

/**
 * 拨打客户经理电话
 */
export async function callManager(phoneNumber: string = '15543115886'): Promise<void> {
  const url = Platform.OS === 'android' ? `tel:${phoneNumber}` : `telprompt:${phoneNumber}`;

  try {
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('提示', '当前设备不支持拨打电话功能');
    }
  } catch (error) {
    Alert.alert('错误', '拨打电话失败，请手动拨打 15543115886');
  }
}
