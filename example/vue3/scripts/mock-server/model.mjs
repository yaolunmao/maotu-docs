import { createRequire } from 'node:module';

export const scenarios = createRequire(import.meta.url)('./scenarios.json');

// 相位由采样经过的毫秒数决定，同一时刻切回正常场景即可恢复到原来的曲线。
export function sampleStation(elapsedMs, scenario = 'normal') {
  if (!Object.hasOwn(scenarios, scenario)) throw new RangeError('未知场景：' + scenario);
  const wave = Math.sin(elapsedMs / 8500);
  const tripped = scenario === 'pump-trip';
  const low = scenario === 'low-level';
  const high = scenario === 'overpressure';
  const freq = tripped ? 0 : (low ? 34 : 46) + wave * 1.8;
  return {
    'station.scenario': scenarios[scenario],
    'tank.level': Math.round((low ? 12 : 68) + 4 * Math.sin(elapsedMs / 14000)),
    'tank.alarm': low,
    'pump-1.status': tripped ? 'fault' : 'run',
    'pump-1.freq': Number(freq.toFixed(1)),
    'pump-1.current': Number((freq * 0.64).toFixed(1)),
    'valve.open': !tripped,
    'outlet.flow': Math.round(freq * (high ? 15 : 36)),
    'outlet.pressure': Number(
      ((tripped ? 0.08 : high ? 0.88 : low ? 0.3 : 0.47) + wave * 0.02).toFixed(2)
    )
  };
}
