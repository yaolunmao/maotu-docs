import { leftAsideStore } from 'maotu'
import { waterDevices } from './devices/water'
import { powerDevices } from './devices/power'
import { scadaScene } from './scada-demo/scene'

leftAsideStore.registerConfig('水处理设备', waterDevices)
leftAsideStore.registerConfig('电力设备', powerDevices)
leftAsideStore.registerConfig('组态示例', [
  {
    id: 'scada-demo-model',
    title: '泵站供水监控',
    type: 'model',
    thumbnail: `${import.meta.env.BASE_URL}demo-covers/scada.webp`,
    props: {},
    model_json: scadaScene
  }
])
