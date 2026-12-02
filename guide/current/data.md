# 实时数据接入

## 怎样确认一个点位确实更新了整幅画面？

在主项目运行 `pnpm mock`，打开演示页 `/realtime-test`，选一种协议，再切到「泵跳闸」工况。先看水泵状态和频率，再看出口阀及流量卡。恢复正常工况，几处读数应一起恢复。这样可以同时检验收到的值、点位名称和画面绑定。

![实时联调页面，顶部显示四项指标，中部有水池、泵、阀和流量计，右侧列出连接状态](/current/realtime-test.png)

*右侧看连接是否成功，中部和顶部看点位是否绑定正确。单有“已连接”还无法确认压力、流量等值已写入对应设备。*

## 画面数据源

在编辑器中点击画布空白处，打开右侧「数据源」添加配置。选中图元后，在「绑定」中选择或输入点位标识，再选择图元属性。配置随画面保存。打开示例路由 `/datasource` 可看到模拟水位每秒更新。

下面的配置放在画面 JSON 的顶层。在目标图元的 `binds` 中将绑定项的 `bind_id` 设为 `level`，`bind_attr` 填要更新的属性路径（如键值对图元的 `props.value.val`），即可显示循环水位值。

```json
{
  "dataSources": [
    {
      "id": "tank",
      "type": "mock",
      "intervalMs": 1000,
      "points": [{ "id": "level", "generator": "sequence", "values": [1.2, 1.45, 1.8] }]
    }
  ]
}
```

每个数据源使用画面内唯一的 `id`。各类型的配置如下。

| 类型 | 配置 |
| --- | --- |
| `mock` | `points` 支持随机游走 `walk`（`min/max/step`）、正弦 `sine` 和方波 `square`（`min/max/periodMs`）、序列循环 `sequence`（`values`）。`intervalMs` 默认 1000 毫秒。 |
| `http` | `url`、`method`（默认 GET）、`headers`（字符串键值对象）、`body`（文本）。首次立即请求，完成后等待 `intervalMs` 再次请求，默认 1000 毫秒。 |
| `websocket` | `url`、`protocols`（可选字符串数组）、`subscribe`（每次连上后发送的文本）。`reconnect` 默认开启，重试从 `retryMs`（1000 毫秒）开始，按 `backoff`（2 倍）增长，直至 `maxRetryMs`（30000 毫秒）。 |
| `mqtt` | `url` 使用 Broker 的 MQTT over WebSocket 端点（`ws://` 或 `wss://`）。`subscriptions` 至少一项，每项包含 `topic` 和可选 `qos`（0、1、2，默认 0）。重连参数及默认值同 WebSocket。 |

HTTP 响应和 WebSocket 文本消息使用 JSON。可选的 `mapping` 默认为 `{ "type": "object" }`，直接读取键值对象。数组消息可用 `{ "type": "array", "path": "data.points", "idField": "code", "valueField": "reading" }`，字段默认是 `id`、`value`。单点消息可用 `{ "type": "single", "path": "data.points[0].value", "pointId": "level" }`。路径留空取整条消息。mock 产生的原始消息是以点位标识为键的对象。

`MtPreview` 在导入时自动启动数据源，再次调用 `setImportJson` 或卸载时清理旧连接和定时器。组件实例提供 `stopDataSources()`、`startDataSources()` 控制当前画面的全部数据源。监听 `@data-source-data` 可取得 `{ sourceId, points }`，包括尚未绑定的点位。`@data-source-status` 返回 `{ sourceId, status, message? }`，状态为 `connecting`、`connected`、`disconnected` 或 `error`。旧画面可省略 `dataSources`。

### MQTT 订阅与主题映射

把下面的配置加入 `dataSources`。向 `plant/pump-1/freq` 发布 `49.8`，绑定 `pump-1.freq` 的图元就会收到数值。浏览器需要 WebSocket 监听端口，HTTPS 页面请使用 `wss://`。

```json
{
  "id": "pumps",
  "type": "mqtt",
  "url": "ws://127.0.0.1:8083/mqtt",
  "subscriptions": [{ "topic": "plant/+/+", "qos": 1 }],
  "mapping": {
    "type": "topic",
    "topicTemplate": "plant/{device}/{point}",
    "pointTemplate": "{device}.{point}"
  }
}
```

订阅过滤器中的 `+` 匹配一层，末尾 `#` 匹配零或多层。按主题映射也支持这两种通配符。`{name}` 提取一个非空层，名称由英文字母、数字或下划线组成，且不能以数字开头。每个名称在主题模板中只能定义一次，在点位模板中可重复引用。通配符开头的模板不匹配以 `$` 开头的系统主题。主题或消息路径未匹配时返回空点位集合。

消息按 UTF-8 解码，有效 JSON（包括数值、布尔值和带引号的字符串）按 JSON 取值，其他文本保留原样。对于 `{"reading":49.8}`，可加 `"path":"reading"`。MQTT 也支持原有的 `object`（默认）、`array`、`single` 映射。

`clientId` 留空时自动生成，同一轮启动中的重连复用该标识。`keepalive` 默认 60 秒，0 表示关闭心跳。`clean` 默认 true。跨页面恢复持久会话时，请设为 false 并提供唯一、稳定的 `clientId`。可选的 `publishOnConnect` 如 `{"topic":"requests/snapshot","payload":"all","qos":1}`，每次成功订阅全部主题后发送一次。省略该字段时仅订阅。

**凭据与部署。** 表单中的 `username`、`password` 会随画面 JSON 明文保存。生产环境可留空，给 `MtPreview` 传入 `:mqtt-credentials="getCredentials"`。运行时在每次连接前调用该函数，支持异步返回，返回的字段覆盖画面配置。宿主应校验数据源标识和 Broker 地址，再发放限定主题的短期凭据。例如下例中的 `fetchBrokerToken` 由宿主实现。

```ts
import type { MqttCredentialsProvider } from 'maotu';

const getCredentials: MqttCredentialsProvider = async ({ id, url }, signal) => {
  if (id !== 'pumps' || url !== 'wss://broker.example.com/mqtt') {
    throw new Error('未授权的 Broker');
  }
  return { username: 'viewer', password: await fetchBrokerToken(signal) };
};
```

仅启动 MQTT 数据源或点击「测试连接」时才动态加载 `mqtt`。使用打包工具的宿主由工具解析 npm 依赖；直接用浏览器加载库脚本时，请用 import map 将 `mqtt` 指向部署的 `mqtt/dist/mqtt.esm.js`。

## 本地实时测试后端

在项目目录使用 Node.js 22.12 或更高版本运行 `pnpm mock`。保持终端打开，另一个终端运行 `npx vite --host 127.0.0.1 --port 5246 --strictPort`，浏览器打开 <http://127.0.0.1:5246/realtime-test>。默认同时连接三路数据；在「启用通道」里选择单个协议，可以分别观察连接状态、最近收数时间和设备读数。

若在共享 `node_modules` 目录联接的 Windows worktree 中遇到 pnpm 11 的 `ERR_PNPM_UNSAFE_MODULES_DIR`，可在当前 PowerShell 会话先运行 `$env:pnpm_config_verify_deps_before_run='warn'` 再运行 `pnpm mock`，或直接运行 `node scripts/mock-server/index.mjs` 使用现有依赖。

| 通道 | 默认端点 | 编辑器配置 |
| --- | --- | --- |
| WebSocket | `ws://127.0.0.1:8090/realtime` | 键值对象，路径 `points`，连接后立即发送快照 |
| HTTP 轮询 | `http://127.0.0.1:8091/api/points` | GET，键值对象，路径 `points`，支持跨域读取 |
| MQTT over WebSocket | `ws://127.0.0.1:8083/mqtt` | 订阅 `plant/+/+`，主题模板 `plant/{device}/{point}`，点位模板 `{device}.{point}` |
| MQTT TCP | `mqtt://127.0.0.1:1883` | MQTTX 等桌面客户端，选择 MQTT 3.1.1，主题与 WebSocket 相同 |

默认每秒采样一次。HTTP 与 WebSocket 共用 `{ timestamp, scenario, points }`，时间戳为 Unix 毫秒。MQTT 对每个点位发布一个保留的 JSON 标量，例如主题 `plant/pump-1/freq` 的载荷为 `46.2`。模型还提供 `pump-1.current`、`pump-1.status`、`tank.level`、`tank.alarm`、`valve.open`、`outlet.flow`、`outlet.pressure` 和 `station.scenario`。

在演示页点击「切换工况」，或在后端终端按数字键，即可立即更新三个通道。也可向 HTTP 服务发送请求，例如 `curl -X POST http://127.0.0.1:8091/api/scenario/pump-trip`。

| 按键 | 场景名 | 可观察的变化 |
| --- | --- | --- |
| 0 | `normal` | 正常供水，恢复基准曲线 |
| 1 | `pump-trip` | 泵故障、频率和流量归零、出口阀关闭 |
| 2 | `low-level` | 清水池液位低于 20%，液位报警，水泵降频 |
| 3 | `overpressure` | 出口压力超过 0.8 MPa，流量下降 |

`pnpm mock --help` 列出参数。`--services ws,http,mqtt-ws,mqtt-tcp` 可保留其中任意几项，例如 `pnpm mock --services ws,http --ws-port 8092 --interval 500`。四个端口参数分别为 `--ws-port`、`--http-port`、`--mqtt-ws-port` 和 `--mqtt-tcp-port`。使用自定义端口或 TLS 时，在启动 Vite 前设置环境变量 `VITE_MOCK_WS_URL`、`VITE_MOCK_HTTP_URL`、`VITE_MOCK_MQTT_URL` 为对应的完整端点。页面上的工况按钮使用 HTTP 服务，终端按键可用于任意服务组合。按 Ctrl+C 停止。

后端仅监听本机回环地址。需要 HTTPS/WSS 时，可使用本机已有的 mkcert，在证书存放目录运行：

```sh
mkcert -install
mkcert -cert-file local-cert.pem -key-file local-key.pem localhost 127.0.0.1
```

回到项目目录运行 `pnpm mock --cert <证书路径> --key <私钥路径>`。HTTP 和两个 WebSocket 端点分别切换为 `https://` 与 `wss://`，MQTT TCP 仍为明文。证书由使用者生成和信任，私钥保存在仓库外。
