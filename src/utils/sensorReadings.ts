function hashString(value: string): number {
  let hash = 0
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

export function getRawReading(grossSensorWeight: number): number {
  return grossSensorWeight
}

export function getFilteredReading(bibId: string, grossSensorWeight: number): number {
  const noise = (hashString(bibId) % 20) / 200
  return grossSensorWeight - noise
}

export function getSensorHealthLabel(
  bibId: string,
  sensorWarningBibIds: string[],
): { label: string; status: 'healthy' | 'warning' | 'critical' } {
  if (sensorWarningBibIds.includes(bibId)) {
    return { label: 'Unstable readings detected', status: 'warning' }
  }

  const drift = hashString(bibId) % 100
  if (drift > 92) {
    return { label: 'Minor calibration drift', status: 'warning' }
  }

  return { label: 'Sensor operating normally', status: 'healthy' }
}
