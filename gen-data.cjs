// 从 mockProperties.ts 提取数据，生成 properties.json
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(path.join(__dirname, 'src', 'data', 'mockProperties.ts'), 'utf-8');

// 用正则提取每个 property 的关键字段
const props = [];
// 匹配每个 property 对象
const blockRegex = /\{\s*\n\s*id:\s*'([^']+)'.*?district:\s*'([^']+)'.*?communityName:\s*'([^']+)'.*?price:\s*([\d.]+).*?latitude:\s*([\d.]+).*?longitude:\s*([\d.]+).*?listedDate:\s*'([^']*)'.*?status:\s*'([^']+)'/gs;

let m;
while ((m = blockRegex.exec(src)) !== null) {
  props.push({
    id: m[1],
    district: m[2],
    communityName: m[3],
    price: parseFloat(m[4]),
    latitude: parseFloat(m[5]),
    longitude: parseFloat(m[6]),
    listedDate: m[7],
    status: m[8],
  });
}

if (props.length === 0) {
  console.error('未能提取房源数据，请检查 mockProperties.ts 格式');
  process.exit(1);
}

fs.writeFileSync(path.join(__dirname, 'dist', 'properties.json'), JSON.stringify(props));
console.log(`已生成 properties.json，包含 ${props.length} 套房源数据`);
