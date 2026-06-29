import { mockProperties } from './src/data/mockProperties';
import * as fs from 'fs';
import * as path from 'path';

const data = mockProperties.map(p => ({
  id: p.id,
  district: p.district,
  communityName: p.communityName,
  price: p.price,
  latitude: p.latitude,
  longitude: p.longitude,
  listedDate: p.listedDate,
  status: p.status,
}));

const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(path.join(distDir, 'properties.json'), JSON.stringify(data));
console.log(`Generated properties.json with ${data.length} properties`);
