import { parseArgs } from 'node:util';

const defaults = {
  'ws-port': 8090,
  'http-port': 8091,
  'mqtt-ws-port': 8083,
  'mqtt-tcp-port': 1883,
  interval: 1000
};
const serviceNames = ['ws', 'http', 'mqtt-ws', 'mqtt-tcp'];

export function parseOptions(args = []) {
  const options = Object.fromEntries(
    Object.keys(defaults).map((name) => [name, { type: 'string', default: String(defaults[name]) }])
  );
  const { values } = parseArgs({
    args,
    options: {
      ...options,
      services: { type: 'string', default: serviceNames.join(',') },
      cert: { type: 'string' },
      key: { type: 'string' },
      help: { type: 'boolean', short: 'h' }
    }
  });
  for (const name of Object.keys(defaults)) {
    const num = Number(values[name]);
    const interval = name === 'interval';
    if (
      !/^\d+$/.test(values[name]) ||
      num < (interval ? 1 : 0) ||
      num > (interval ? 2147483647 : 65535)
    )
      throw new RangeError('参数超出范围：--' + name);
    values[name] = num;
  }
  const services = values.services.split(',');
  if (!services.every((name) => serviceNames.includes(name)))
    throw new Error('--services 可选 ' + serviceNames.join(','));
  if (!!values.cert !== !!values.key) throw new Error('--cert 和 --key 必须同时提供');
  return { ...values, services };
}
