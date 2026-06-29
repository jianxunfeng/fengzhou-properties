/**
 * 生成房源上传Excel模板 v3.0 — 精简版 + 下拉验证 + 匹配筛选项
 */
import * as ExcelJS from 'exceljs';

// ====== 下拉选项（匹配软件筛选项）======
const opTypes = ['新增', '更新', '下架'];
const districts = ['南关区', '宽城区', '朝阳区', '二道区', '绿园区', '经开区', '高新区', '净月区', '汽开区', '长春北湖新区'];
const directions = ['东', '南', '西', '北', '南北', '东西', '东南', '西南', '东北', '西北'];
const tags = [
  '新上房源', '一楼带花园', '露台', '顶跃', '近商圈', '近地铁',
  '学区房', '满五唯一', '电梯房', '电梯洋房',
  '1室', '2室', '3室及以上', '预售房源', '精装修',
];
const subwayLines = ['1号线', '2号线', '3号线', '4号线', '6号线', '8号线'];
const commercialAreas = [
  '红旗街商圈', '桂林路商圈', '重庆路商圈', '欧亚卖场商圈',
  '卫星广场商圈', '净月大学城商圈', '中东大市场商圈',
  '火车站商圈', '南部新城商圈', '高新硅谷商圈',
  '会展中心商圈', '北湖商圈', '汽车厂商圈', '生态广场商圈',
];

// ====== 列定义 ======
const headers = [
  { header: '操作类型', key: 'op', width: 10 },
  { header: '房源编号', key: 'id', width: 22 },
  { header: '行政区', key: 'district', width: 16 },
  { header: '街道', key: 'street', width: 14 },
  { header: '小区名称', key: 'community', width: 20 },
  { header: '户型-室', key: 'rooms', width: 9 },
  { header: '户型-厅', key: 'halls', width: 9 },
  { header: '户型-卫', key: 'bathrooms', width: 9 },
  { header: '面积(㎡)', key: 'area', width: 10 },
  { header: '所在楼层', key: 'floor', width: 10 },
  { header: '朝向', key: 'direction', width: 8 },
  { header: '售价(万元)', key: 'price', width: 12 },
  { header: '建筑年代', key: 'buildYear', width: 10 },
  { header: '房屋标签', key: 'tags', width: 32 },
  { header: '地铁线路', key: 'subwayLine', width: 10 },
  { header: '地铁站', key: 'subwayStation', width: 16 },
  { header: '商圈', key: 'commercialArea', width: 18 },
  { header: '经度', key: 'lng', width: 11 },
  { header: '纬度', key: 'lat', width: 11 },
  { header: '物业费', key: 'propertyFee', width: 16 },
  { header: '上架日期', key: 'listedDate', width: 14 },
  { header: '最近地铁距离', key: 'subwayDist', width: 18 },
  { header: '周边学校', key: 'schools', width: 30 },
  { header: '周边医院', key: 'hospitals', width: 30 },
  { header: '周边商业', key: 'shopping', width: 30 },
];

// 拼音首字母映射
const pinyinMap: Record<string, string> = {
  '南关区': 'NG', '宽城区': 'KC', '朝阳区': 'CY', '二道区': 'ED', '绿园区': 'LY',
  '经开区': 'JK', '高新区': 'GX', '净月区': 'JY', '汽开区': 'QK', '长春北湖新区': 'BH',
};
function getPinyin(text: string): string {
  return text.split('').map(ch => {
    if (/[a-zA-Z0-9]/.test(ch)) return ch.toUpperCase();
    // 简单常见字映射
    const m: Record<string, string> = {
      '万':'W','科':'K','金':'J','域':'Y','长':'C','春':'C',
      '文':'W','华':'H','公':'G','馆':'G','翡':'F','翠':'C','公':'G','园':'Y',
      '御':'Y','景':'J','中':'Z','海':'H','国':'G','际':'J',
      '保':'B','利':'L','林':'L','语':'Y','天':'T','汇':'H',
      '央':'Y','一':'Y','号':'H','桂':'G','壹':'Y',
      '南':'N','湖':'H','橡':'X','树':'S','湾':'W',
      '龙':'L','舜':'S','府':'F','锦':'J','城':'C',
      '和':'H','置':'Z','地':'D','康':'K','力':'L','旺':'W',
      '远':'Y','洋':'Y','戛':'G','纳':'N','镇':'Z',
      '伟':'W','峰':'F','东':'D','域':'Y','樾':'Y',
      '孔':'K','雀':'Q','林':'L','恒':'H','大':'D',
      '绿':'L','洲':'Z','万':'W','盛':'S','珑':'L','玺':'X',
      '花':'H','园':'Y','江':'J','辉':'H','绣':'X','庭':'T',
      '新':'X','区':'Q','北':'B',
    };
    return m[ch] || ch;
  }).join('');
}

// 示例数据
const samples = [
  { op:'新增', id:'NG-WKJYCC-001', district:'南关区', street:'幸福街', community:'万科金域长春',
    rooms:3, halls:2, bathrooms:1, area:120, floor:12,
    direction:'南北', price:158, buildYear:2019,
    tags:'精装修, 近地铁, 电梯房', subwayLine:'1号线', subwayStation:'卫星广场',
    commercialArea:'卫星广场商圈', lng:125.325, lat:43.838,
    propertyFee:'2.8元/㎡/月', listedDate:'2026-06-01', subwayDist:'距卫星广场站约500m',
    schools:'东北师大附中明珠学校, 长春市第一实验小学',
    hospitals:'吉林大学第二医院, 长春市中心医院',
    shopping:'欧亚三环购物中心, 沃尔玛',
  },
  { op:'新增', id:'CY-WDWHGG-001', district:'朝阳区', street:'红旗街', community:'万达文华公馆',
    rooms:3, halls:2, bathrooms:2, area:142, floor:25,
    direction:'南北', price:280, buildYear:2020,
    tags:'精装修, 近地铁, 近商圈', subwayLine:'2号线', subwayStation:'建设广场',
    commercialArea:'红旗街商圈', lng:125.287, lat:43.862,
    propertyFee:'3.5元/㎡/月', listedDate:'2026-06-01', subwayDist:'距建设广场站约300m',
    schools:'长春市第六十八中学, 朝阳区红旗小学',
    hospitals:'吉林大学白求恩第一医院',
    shopping:'万达广场(红旗街店), 欧亚商都',
  },
  { op:'新增', id:'JY-WKFCGY-001', district:'净月区', street:'生态大街', community:'万科翡翠公园',
    rooms:3, halls:2, bathrooms:2, area:133, floor:9,
    direction:'南北', price:168, buildYear:2020,
    tags:'精装修, 电梯洋房, 学区房', subwayLine:'3号线', subwayStation:'博硕路',
    commercialArea:'净月大学城商圈', lng:125.38, lat:43.8,
    propertyFee:'3.0元/㎡/月', listedDate:'2026-06-03', subwayDist:'距博硕路站约600m',
    schools:'东北师范大学附属实验学校',
    hospitals:'长春中医药大学附属第三临床医院',
    shopping:'迅驰广场, 麦德龙',
  },
];

async function main() {
  const wb = new ExcelJS.Workbook();

  // === Sheet 1: 填写说明 ===
  const wsInfo = wb.addWorksheet('填写说明');
  wsInfo.columns = [{ header: '说明', key: 'info', width: 90 }];
  [
    ['风舟房源 — 房源数据上传模板 v3.0'],
    [''],
    ['📋 填写说明：'],
    ['1. 操作类型：新增 / 更新 / 下架（下拉选择）'],
    ['2. 房源编号格式：行政区拼音首字母-小区拼音首字母-数字（如 NG-WKJYCC-001）'],
    ['3. 行政区：下拉选择（10个区）'],
    ['4. 朝向：下拉选择（10种朝向）'],
    ['5. 房屋标签：多选标签，用逗号分隔（如：精装修, 近地铁, 电梯房）'],
    ['6. 地铁线路：下拉选择（1/2/3/4/6/8号线）'],
    ['7. 商圈：下拉选择（14个商圈）'],
    ['8. 面积单位为㎡，售价单位为万元'],
    ['9. 周边学校/医院/商业：多个用逗号分隔'],
    ['10. 图片/视频：通过App「我的→上传房源图片/视频」单独管理'],
    [''],
    ['⚠️ 上传后将完全替换当前所有房源数据，请确认无误后再上传！'],
    [''],
    ['软件筛选项对应关系：'],
    ['  首页行政区按钮 → 行政区列'],
    ['  首页1室/2室/3室+按钮 → 户型-室列'],
    ['  首页总价按钮 → 售价列'],
    ['  首页快捷按钮(新上房源/一楼带花园等) → 房屋标签列'],
    ['  房源页区域筛选 → 行政区列'],
    ['  房源页商圈筛选 → 商圈列'],
    ['  房源页地铁筛选 → 地铁线路+地铁站列'],
    ['  房源页面价筛选 → 面积列'],
    ['  房源页房型筛选 → 户型-室列'],
    ['  房源页价格筛选 → 售价列'],
    ['  房源页房源类型筛选 → 房屋标签列'],
  ].forEach(r => wsInfo.addRow(r));

  // === Sheet 2: 房源数据 ===
  const ws = wb.addWorksheet('房源数据');
  ws.columns = headers;

  // 表头样式
  const headerRow = ws.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
  headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1A3A5C' } };
  headerRow.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
  headerRow.height = 30;

  // ===== 下拉验证 =====
  // 操作类型 (A列)
  ws.getCell('A2').dataValidation = {
    type: 'list', allowBlank: true, formulae: [`"${opTypes.join(',')}"`],
    showErrorMessage: true, errorTitle: '无效', error: '请从下拉选择操作类型',
  };
  // 行政区 (C列)
  ws.getCell('C2').dataValidation = {
    type: 'list', allowBlank: true, formulae: [`"${districts.join(',')}"`],
    showErrorMessage: true, errorTitle: '无效', error: '请从下拉选择行政区',
  };
  // 朝向 (K列)
  ws.getCell('K2').dataValidation = {
    type: 'list', allowBlank: true, formulae: [`"${directions.join(',')}"`],
    showErrorMessage: true, errorTitle: '无效', error: '请从下拉选择朝向',
  };
  // 房屋标签 (N列) — 下拉参考 + 手动多选
  ws.getCell('N2').dataValidation = {
    type: 'list', allowBlank: true, formulae: [`"${tags.join(',')}"`],
    showErrorMessage: true, errorTitle: '提示', error: '多选请用逗号分隔，如：精装修, 近地铁',
  };
  // 地铁线路 (O列)
  ws.getCell('O2').dataValidation = {
    type: 'list', allowBlank: true, formulae: [`"${subwayLines.join(',')}"`],
    showErrorMessage: true, errorTitle: '无效', error: '请从下拉选择地铁线路',
  };
  // 商圈 (Q列)
  ws.getCell('Q2').dataValidation = {
    type: 'list', allowBlank: true, formulae: [`"${commercialAreas.join(',')}"`],
    showErrorMessage: true, errorTitle: '无效', error: '请从下拉选择商圈',
  };

  // 添加示例数据
  samples.forEach(s => ws.addRow(s));

  // 数据行样式
  for (let i = 2; i <= samples.length + 1; i++) {
    ws.getRow(i).alignment = { vertical: 'middle' };
    ws.getRow(i).height = 22;
  }

  // 冻结首行
  ws.views = [{ state: 'frozen', ySplit: 1 }];

  // 写入文件
  await wb.xlsx.writeFile('./dist3/房源上传模板.xlsx');
  await wb.xlsx.writeFile('./public/房源上传模板.xlsx');
  console.log('✅ Excel模板 v3.0 已生成 (25列, 6列下拉验证)');
}

main().catch(console.error);
