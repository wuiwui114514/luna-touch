# 月糖岛

[打开游戏](https://wuiwui114514.github.io/luna-touch/) · [轻量版](https://wuiwui114514.github.io/luna-touch/lite.html)

拖拽、按压或用双指拉伸软糖兔和史莱姆。点击右下角「全部 8」可打开玩具箱。

## 构建

修改 page.html 和各玩法脚本后，在仓库根目录运行 `node build.mjs`。提交生成的 index.html 与 lite.html。GitHub Pages 从 main 分支根目录发布。

两个入口都能单文件离线打开。默认版使用内嵌的 Three.js（MIT，见 LICENSE-three）和 Canvas 2D。轻量版仅使用 Canvas 2D。

## 手机验收

- 竖屏、横屏各打开一次，切换八个玩具，验证按住、滑动、中断触摸、松手和重玩。
- 拉动耳朵，双指拉伸史莱姆，划碎糖壳，连续划过琴键，戳完整板泡泡。
- 纵向削完一层肥皂，绘制及擦除彩沙，击中地鼠后重置计时。
- 测试 WebGL 不可用时的自动回退和轻量入口。
