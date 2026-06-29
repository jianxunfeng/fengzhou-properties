/**
 * 构建后脚本：向 index.html 注入 PWA 所需标签
 */
const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, 'dist3');
const htmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(htmlPath)) {
  console.log('index.html 不存在，跳过PWA注入');
  process.exit(0);
}

let html = fs.readFileSync(htmlPath, 'utf-8');

// 注入 manifest 链接（在 </head> 前）
const manifestLink = '\n  <link rel="manifest" href="/manifest.json" />\n  <meta name="theme-color" content="#1E2A3A" />\n  <link rel="apple-touch-icon" href="/icon-192.png" />\n';
html = html.replace('</head>', manifestLink + '</head>');

// 注入 Service Worker 注册脚本（在 </body> 前）
const swScript = `
  <script>
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js').then(function(reg) {
          console.log('PWA ServiceWorker 注册成功:', reg.scope);
        }).catch(function(err) {
          console.log('ServiceWorker 注册失败:', err);
        });
      });
    }
  </script>
`;
html = html.replace('</body>', swScript + '\n</body>');

fs.writeFileSync(htmlPath, html, 'utf-8');
console.log('✅ PWA 标签已注入 index.html');
