# dsh-claude-any-bridge

用 Claude Style 的布局和交互，搭配 Any Background 的配色、字体和壁纸。DS Bot 可选。插件只在网页界面加载样式，不读消息、壁纸文件或账户信息，不改动其他插件。

## 安装

1. 在 DSH 中启用 dsh-claude-style 和 dsh-any-background。需要 Bot 聊天时再启用 ds-bot。桥接插件启用后会自动将 Claude Style 切换为跟随宿主的配色与字体（`palette: host`、`typeface: host`），无需手动修改 Claude Style 设置或 Any 的源文件。
2. 在 DSH 桌面配置目录（Windows 默认是 `%USERPROFILE%\.dsh\profiles\desktop`）中，从 GitHub 安装：

   ```powershell
   pnpm add "dsh-claude-any-bridge@github:Tatakaisama/dsh-claude-any-bridge" --ignore-scripts
   ```

   如果已有离线安装包，也可以将它放入配置目录下的 `local-plugins` 文件夹，改用以下命令：

   ```powershell
   pnpm add ./local-plugins/dsh-claude-any-bridge-1.0.1.tgz --ignore-scripts
   ```

3. 在该目录的 package.json 中，将 `"dsh-claude-any-bridge"` 加入 `dsh.profile.bundles` 数组末尾一次。完全退出并重新启动 DSH。

## 使用

在「设置 → 主题 → 背景」启用 Any 壁纸后，在「界面」调节不透明度和模糊。透明度只作用于底色，文字、图片和按钮保留原有清晰度。

| Any 控件 | 影响区域 |
| --- | --- |
| 输入框与控件 | DS Bot 输入框 |
| 卡片面板 | DS Bot 双方消息气泡、模型选择卡、Claude 弹出菜单 |

扁平布局中的机器人回复保持无底色。启用壁纸时，Claude 的等待行和展开的思考标题不再叠加实色背景。停用桥接插件并重启即可恢复各插件原有样式。

适配版本为 Claude Style 0.23.5、Any Background 0.5.5 和 DS Bot 0.4.15。升级后如果界面标记变化，可能需要更新桥接插件。
