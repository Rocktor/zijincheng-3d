# 导览离线验收

把 `check-navigation.py` 放在项目的 `tools/`，或保留在独立目录中。只需事先装好的 Python 3、Playwright 和 Chromium，无需联网。脚本自动识别根目录中的平铺文件或 `dist/`。仅在回环地址提供临时本地页面，拦截站外请求。

```sh
python3 docs/performance/navigation-v18/check-navigation.py
python3 docs/performance/navigation-v18/check-navigation.py --quick --output smoke.json
```

也可传入项目目录作为位置参数。Chromium 可以由 Playwright 管理，或使用环境变量 `PALACE_BROWSER`、参数 `--browser` 指定。默认写入 `navigation-report.json`，检查失败时退出码为非零。

完整检查遍历全部地点、视角入口、介绍和底部按钮，再核对 13 种视口的可用空间、文案、重叠和可访问名称。`--quick` 只跑 3 个尺寸的代表性页面。这里使用真实 HTML、CSS、导览数据和界面模块，通过轻量相机替身隔离布局测试。3D 画面和真实设备帧率需要另行复核。

`navigation-v18.json` 是本次 13 档完整布局实测原始报告，覆盖 734 个镜头和 12,870 个状态。对应的检查逻辑整理为此单文件后，另复测 3 档快速模式共 912 项。
