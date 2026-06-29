@echo off
chcp 65001 >nul
echo ============================================
echo   风舟房源 PWA 构建脚本
echo ============================================
echo.

echo [1/5] 清理旧构建...
if exist dist3 rmdir /s /q dist3
mkdir dist3

echo [2/5] 导出 Web 应用...
call npx expo export --platform web --output-dir dist3
if errorlevel 1 goto :error

echo [3/5] 生成地图数据 + PWA图标...
call npx tsx gen-data.ts
copy dist\properties.json dist3\ >nul 2>&1
node generate-icons.js
if errorlevel 1 echo   图标生成跳过（可手动放置）

echo [4/5] 复制静态资源...
copy public\map.html dist3\ >nul
copy public\leaflet.min.js dist3\ >nul
copy public\leaflet.css dist3\ >nul
copy public\doc-001.html dist3\ >nul
copy public\doc-002.html dist3\ >nul
copy public\manifest.json dist3\ >nul
copy public\sw.js dist3\ >nul
copy public\icon-192.png dist3\ >nul 2>&1
copy public\icon-512.png dist3\ >nul 2>&1
if exist public\房源上传模板.xlsx copy public\房源上传模板.xlsx dist3\ >nul

echo [5/5] 注入 PWA 标签...
node inject-pwa.js

echo.
echo ============================================
echo   构建完成！运行以下命令启动：
echo   node server.js
echo   然后浏览器打开: http://127.0.0.1:3000
echo ============================================
goto :end

:error
echo ❌ 构建失败！
:end
pause
