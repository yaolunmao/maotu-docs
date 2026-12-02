# 给画面保存一张可辨认的缩略图

画面列表里同时出现多个泵站时，一张缩略图比文件名更容易认。源码演示编辑器可从顶栏生成 PNG，生成时会将当前画面的 JSON 一同写入 PNG 的 `mtJson` 元数据。

![编辑器的缩略图生成示例](/expansion/gen-thumbnail.png)

**交付画面时保留原始 PNG 和 JSON。** PNG 适合列表预览，JSON 便于存入业务系统、做版本管理和重新加载。图片压缩服务可能会清除元数据。

源码演示通过 `useThumbnail` 显示按钮并在 `onThumbnailClick` 回调中处理下载。npm 模式隐藏这个工具栏按钮；宿主可以通过编辑器的保存事件取得画面数据。[保存事件](/guide/attr-event/mt-edit) · [从 PNG 恢复画面](/guide/expansion/thumb-second-edit)
