# 把已有 SVG 符号加入图库

平面图上的管口、接头等符号通常只需调整大小和整体配色。可以直接注册设计师交付的 SVG 文件。若要让压力值同时驱动弧长、颜色和文字，直接看[声明式 SVG 图元](/guide/base/import-custom-svg)。

## 从文件注册一个符号

在 Vue 项目中新建 `src/assets/pipe-joint.svg`。这里让圆继承填充色，方便设计人员在属性面板改色。

~~~svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
  <circle cx="20" cy="20" r="16" stroke="#193c42" stroke-width="3"/>
</svg>
~~~

在 Vite 应用入口读取文件原文，注册到自己的分类。在编辑器搜索“管道接头”，拖到画布，将右侧的「填充色」改为橙色，检查圆面是否变色。

~~~ts
import { leftAsideStore } from 'maotu';
import svg from './assets/pipe-joint.svg?raw';

leftAsideStore.registerConfig('项目符号', [{
  id: 'pipe-joint', title: '管道接头', type: 'svg',
  svg, width: 40, height: 40,
  thumbnail: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
  props: { fill: { title: '填充色', type: 'color', val: '#8dc9b5' } }
}]);
~~~

![演示编辑器选中普通 SVG 符号，右侧填充色为红色，画布上的波纹符号同步显示红色](/library/plain-svg.png)

*图中用演示库的波纹符号验证整体填充色。上例的管道接头使用同一种注册方式。*

从接口拿到 SVG 字符串时，可直接传给同一个 `svg` 字段。普通 SVG 的属性写在引用图形的 `<use>` 上，再由内部形状继承。若图形某个区域保持原色，先检查对应路径上是否写死了 `fill` 或内联样式。需要单独控制这个区域时，可给它加 ID 并使用声明式绑定。

## 一次导入一组符号

将同一分类的所有定义一次交给 `registerConfig`。同名分类再次注册时，会替换整组内容。下面使用 Vite 的原文导入，文件名需在当前目录内唯一。

~~~ts
import { leftAsideStore } from 'maotu';

const files = import.meta.glob('./assets/symbols/*.svg', {
  eager: true, query: '?raw', import: 'default'
});
const definitions = Object.entries(files).map(([path, raw]) => {
  const name = path.split('/').pop()!.replace(/\.svg$/, '');
  const svg = String(raw);
  return {
    id: 'symbol-' + name, title: name, type: 'svg' as const, svg,
    thumbnail: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg),
    props: {}
  };
});
leftAsideStore.registerConfig('工艺符号', definitions);
~~~
