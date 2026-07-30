# 矩形拼图：外框定姿 DFS

一个带交互式 SVG 演示的中文算法讲解页面，内容包括：

- 外框定姿 DFS 的完整搜索流程
- 底边端点处“继续 / 转弯”的枚举
- 由总面积 `A`、宽度 `W` 计算 `H = A / W`
- 可靠剪枝条件
- 候选排序、边长 DP、碰撞检测和状态缓存等优化

## 直接查看

打开仓库根目录的 `index.html`，不需要安装依赖。

## 本地开发

需要 Node.js `>=22.13.0`：

```bash
npm install
npm run dev
```

## 构建

```bash
npm run build
```

主要页面源码：

- `app/page.tsx`
- `app/globals.css`

重新生成根目录的单文件 HTML：

```bash
node --import tsx scripts/export-static.tsx
```
