# 用两张图片显示阀门开关

有真实设备照片、面板图标或开关两态素材时，可以在一个图元里配置状态清单。以出水阀为例，先准备一张关阀图和一张开阀图。

## 进入编辑器前注册素材

把两张图片放在宿主项目的 `public/imgs` 下，再注册阀门。下面预先配置好两个状态；只需展示静态图片时，将 `props` 设为 `{}` 即可。

~~~ts
import { leftAsideStore } from 'maotu';

leftAsideStore.registerConfig('现场设备', [{
  id: 'outlet-valve-photo', title: '出水阀', type: 'img',
  thumbnail: '/imgs/valve-closed.png', width: 100, height: 80,
  props: {
    state: {
      title: '阀门状态', type: 'imageState', val: 'closed',
      options: [
        { label: '关闭', value: 'closed', image: '/imgs/valve-closed.png' },
        { label: '开启', value: 'open', image: '/imgs/valve-open.png' }
      ]
    }
  }
}]);
~~~

## 手动选一次，再接设备点位

1. 拖入出水阀，选中它，在右侧「配置」的「当前状态」中从“关闭”切换为“开启”，确认图像随之变化。
2. 要在当前实例增加外观，打开「配置状态图片」，点「添加状态」。填写「状态名」「状态值」，上传图片或填入「图片地址」，点「完成」。
3. 进入「绑定」，将阀门点位绑定到 `props.state.val`。例如设备上报数字 `1`，而清单使用字符串 `open`，在点位映射里把 `1` 转为 `open`。

![当前编辑器中的多状态信号灯，右侧显示当前状态和配置状态图片按钮](/library/image-states.png)

![多状态图片配置窗口中分别填写状态名称、值和图片地址](/library/image-options.png)

*演示库用信号灯展示红、黄、绿三种状态。把状态值和图片换成阀门的开关状态，就可以沿用同一操作。*

需要跨页面或交付给同事时，就像上面的注册示例一样，将 `state.options` 放进项目图库定义，并在目标宿主注册同一图元 ID。导出的实例属性保存当前状态值，在面板临时添加的选项清单应一并补回图库定义。

匹配时值和类型都要相同。遇到始终显示原图，检查当前值能否匹配某个选项，以及对应图片地址是否有效；未匹配或选项图片为空时会回到 `thumbnail`。

如果用户需要看到从 0.49 到 0.51 MPa 的变化，可用[声明式 SVG 压力表](/guide/base/import-custom-svg)同时更新弧形和读数。
