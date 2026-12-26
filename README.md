# dsh-claude-any-bridge

用 Claude Style 的布局和交互，搭配 Any Background 的配色、字体和壁纸。可选支持 DS Bot 和 DeepSeek Chat。插件不读取消息、壁纸文件或账户信息，不改动其他插件。

## 安装

1. 在 DSH 中启用 dsh-claude-style 和 dsh-any-background。需要 Bot 聊天时再启用 ds-bot。桥接插件启用后会自动将 Claude Style 切换为跟随宿主的配色与字体（`palette: host`、`typeface: host`），无需手动修改 Claude Style 设置或 Any 的源文件。
2. 在 DSH 桌面配置目录（Windows 默认是 `%USERPROFILE%\.dsh\profiles\desktop`）中，从 GitHub 安装：

   ```powershell
   pnpm add "dsh-claude-any-bridge@github:Tatakaisama/dsh-claude-any-bridge" --ignore-scripts
   ```

   如果已有离线安装包，也可以将它放入配置目录下的 `local-plugins` 文件夹，改用以下命令：

   ```powershell
   pnpm add ./local-plugins/dsh-claude-any-bridge-1.1.4.tgz --ignore-scripts
   ```

3. 在该目录的 package.json 中，将 `"dsh-claude-any-bridge"` 加入 `dsh.profile.bundles` 数组末尾一次。完全退出并重新启动 DSH。

## 使用

在「设置 → 主题 → 背景」启用 Any 壁纸后，在「界面」调节不透明度和模糊。透明度只作用于底色，文字、图片和按钮保留原有清晰度。

| Any 控件 | 影响区域 |
| --- | --- |
| 输入框与控件 | HARNESS、CHAT 和 DS Bot 的输入框及你发出的消息气泡，CHAT 的「N 个网页」按钮 |
| 侧边栏 | CHAT 右侧的搜索结果面板 |
| 卡片面板 | DS Bot 助手回复气泡、模型选择卡、Claude 弹出菜单 |
| 产出物/高亮内容 | CHAT 正文和思考过程中的行内代码底色、代码块底色与模糊 |

要让用户气泡呈现毛玻璃效果，将「输入框与控件」的不透明度调低、模糊度调高。「对话文本框」控制整个对话区域。关闭壁纸后，气泡恢复原样。

扁平布局中的机器人回复保持无底色。启用壁纸时，Claude 的等待行和展开的思考标题不再叠加实色背景。停用桥接插件并重启即可恢复各插件原有样式。

## DeepSeek Chat

1.1.4 让「N 个网页」按钮和搜索结果面板分别跟随「输入框与控件」和「侧边栏」的不透明度与模糊设置。

1.1.3 修复了启用壁纸时行内代码的浅色底框、代码块底部两个白角和思考标题白条。代码高亮随宿主文字颜色调整。关闭壁纸后恢复官网配色。

启用 dsh-deepseek-chat 并切换到 CHAT 后，可以在左侧对话列表中滚动到「加载更早的对话」。标题、搜索和账户栏保留原位。滚动修复不依赖壁纸开关。

CHAT 的轮次导航条位于聊天区左侧，沿用 HARNESS 的短线样式，当前轮次以较长的亮线标识。悬停时列表向右展开，点击标题可跳转。窄窗口和轮次不足时沿用官网原有的隐藏规则。

启用 Any 壁纸后，聊天网页透出宿主的同一张壁纸。桥接插件只在 CHAT 的官网聊天路径上向 WebView 添加样式，仅同步颜色、透明度和模糊值。壁纸图片和地址保留在宿主。关闭壁纸后保留左侧轮次导航。切回 HARNESS、离开聊天路径或卸载桥接插件时会撤销网页样式。登录页面和外部站点保留原样。

适配版本为 Claude Style 0.23.5、Any Background 0.5.5、DS Bot 0.4.15 和 DeepSeek Chat 0.3.0。官网更新页面标记或类名后，部分控件可能需要重新适配。

## 验证

- `npm test` 检查插件加载、卸载及 Claude 配色和字体同步。
- `node check.cjs .` 使用本地 DSH 桌面配置中的插件和 Playwright，在 Chrome 中验证长列表滚动、壁纸、主题和 DS Bot。配置目录可通过 `DSH_BRIDGE_PROFILE` 指定。
- `electron test/webview.cjs` 在独立 Electron 中用本地模拟页面验证壁纸像素、样式同步、导航和清理。该测试不连接官网或使用登录会话。
