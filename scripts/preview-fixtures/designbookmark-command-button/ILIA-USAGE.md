# DesignBookmark Command Button · Ilia 宿主接入示例

在 React 19 项目中安装 `motion`，启用 Tailwind CSS v4，把 `CommandButton.tsx` 与 `IliaCommandButtonHost.tsx` 放在同一目录。前者为 DesignBookmark 的 MIT 原件，后者是 Ilia 写的键盘焦点示例。

```tsx
import IliaCommandButtonHost from "./IliaCommandButtonHost";

<IliaCommandButtonHost shortcut="mod+k" onSearch={runSearch}>Search</IliaCommandButtonHost>
```

将 `runSearch` 换成项目的搜索回调。按 ⌘K（Mac）或 Ctrl+K，输入查询，按 Enter 提交。按 Esc 关闭后，宿主等输入框退出动画结束，把焦点交给刚才的启动按钮。再按 Enter 应能重新打开搜索。点击外部控件时，焦点应留在所点击的控件。

## English

Place the original MIT-licensed `CommandButton.tsx` by DesignBookmark next to `IliaCommandButtonHost.tsx` in a React 19 project with Motion and Tailwind CSS v4. Import the Ilia host as shown above and supply your search handler. Press ⌘K on macOS or Ctrl+K elsewhere, type a query and press Enter to submit. Escape should return focus to the same launcher after the input exits. Press Enter to reopen it. Clicking another control should leave focus on that control.
