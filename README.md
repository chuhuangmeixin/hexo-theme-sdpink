# sdpink Hexo 主题 · 优化版

一款粉色、奶油、可爱风的 Hexo 主题。此版本继续优化了颜色搭配、卡片不透明度、可爱动效，并加入完全离线的本地音乐播放器。

## 主要优化

- 修复 `favicon.ico` 占位文件，替换为真实可用图标。
- 背景图路径从 `/img/y.png` 改为相对路径，最终版固定使用 `y.png` 作为背景。
- 抽离公共 `<head>`，加入 canonical、Open Graph、Twitter Card、主题色等 SEO 元信息。
- CSS / JS 引入增加版本号，减少浏览器缓存导致的旧样式问题。
- JavaScript 改为 `defer` 加载，并优化滚动监听，减少卡顿。
- 修复 footer 重复和残缺结构，增加安全的 `rel="noopener noreferrer"`。
- 新增首页欢迎卡片、当前页文章搜索框、明暗模式切换、回到顶部、代码复制按钮。
- 侧边栏改为桌面端 sticky，不再强制 fixed 遮挡内容。
- 优化手机端导航、卡片玻璃拟态、表格横向滚动、图片 lazy loading。
- v1.2 新增奶油粉配色、漂浮点点、鼠标星星、卡片弹入与按钮悬浮动画。
- v1.2 新增本地离线音乐播放器，默认读取 `source/music/` 目录里的音频。

## 安装方式

把 `sdpink` 文件夹放到 Hexo 根目录的 `themes/` 目录：

```bash
themes/sdpink
```

然后在 Hexo 根目录的 `_config.yml` 中设置：

```yaml
theme: sdpink
```

启动预览：

```bash
hexo clean
hexo g
hexo s
```

## 推荐站点配置

在 Hexo 根目录 `_config.yml` 中建议配置：

```yaml
title: 楚煌妹芯的博客
subtitle: 可爱又认真地记录学习
language: zh-CN
description: 这是我的 Hexo 博客，记录编程、生活和灵感。
url: https://chuhuangmeixin.github.io
permalink: :year/:month/:day/:title/
```

## 主题配置

主题配置在：

```bash
themes/sdpink/_config.yml
```

常用项：

```yaml
since: "2026-01-01"

menu:
  首页: /
  档案馆: /archives/
  好伙伴: /links/
  关于: /about/

social:
  github: https://github.com/chuhuangmeixin
  bilibili: 
  email: 

theme_config:
  layout:
    sidebar: true
  home:
    show_latest_posts: true
    show_categories: true
    show_tags: true
```


## 本地离线音乐播放器

主题已内置播放器，不依赖外链。把音乐文件放到：

```bash
themes/sdpink/source/music/
```

然后修改 `themes/sdpink/_config.yml`：

```yaml
music:
  enable: true
  title: "糖果音乐盒"
  autoplay: false
  loop: "all"
  volume: 0.55
  mini: true
  tracks:
    - name: "我的歌曲"
      artist: "本地音乐"
      url: "music/my-song.mp3"
```

说明：

- `autoplay` 建议保持 `false`，浏览器通常会拦截自动播放。
- `url` 是相对 `themes/sdpink/source/` 的路径。
- 支持浏览器能播放的 `.mp3`、`.ogg`、`.wav`。
- 主题自带 `sweet-demo.wav` 和 `star-demo.wav` 两个本地示例音效。

## 目录结构

```text
sdpink/
├── _config.yml
├── layout/
│   ├── index.ejs
│   ├── page.ejs
│   ├── post.ejs
│   ├── _partial/
│   │   ├── head.ejs
│   │   ├── header.ejs
│   │   └── footer.ejs
│   └── _widget/
│       └── sidebar.ejs
├── source/
│   ├── css/style.css
│   ├── js/main.js
│   └── img/
│       ├── favicon.ico
│       ├── y.png
└── scripts/demo.js
```

## 注意事项

1. 如果部署到 GitHub Pages 项目页，例如 `https://用户名.github.io/仓库名/`，请在 Hexo 根目录 `_config.yml` 正确设置 `url` 和 `root`。
2. 如果使用搜索插件，请安装并启用 `hexo-generator-search` 或同类插件；主题自带的是当前页面文章搜索框。
3. 你可以替换 `source/img/y.png` 为自己的背景图，文件名保持一致即可。


## v1.3.0 最终可爱布局版

- 已强制使用 `source/img/y.png` 作为全站主背景。
- 首页改为糖果卡片布局：欢迎区、文章卡片、统计角标更可爱。
- 卡片不再过度透明，文字可读性更强。
- 侧边栏新增可爱个人小卡片。
- 保留离线本地音乐播放器：音乐文件放入 `source/music/`，再在 `_config.yml` 的 `music.tracks` 中配置。
