# 从缩略图恢复可编辑画面

拿到另一位设计人员交付的 MaoTu PNG，可以把**保留画面元数据的原始文件**拖进编辑器画图区，继续调整其中的图元。

![从编辑器保存含有画面配置的 PNG](/expansion/thumb-second-edit1.gif)

1. 在原编辑器生成缩略图，保留下载的 PNG。
2. 将文件拖入目标画布。编辑器读取 PNG 内的 `mtJson`，恢复图元及配置。
3. 选中一个图元修改属性，确认它可以独立编辑。

![把原始缩略图拖回画布，图元恢复后可独立选中](/expansion/thumb-second-edit2.gif)

普通截图只有像素。若文件经过聊天软件压缩或图片编辑器重存，取回原 PNG，或让交付方提供[画面 JSON](/guide/current/integration)。
