const sequenceCounters: Map<string, number> = new Map();

function getDatePrefix(): string {
  const now = new Date();
  const year = now.getFullYear().toString();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  const day = now.getDate().toString().padStart(2, '0');
  return `${year}${month}${day}`;
}

export function generateTaskNo(): string {
  const datePrefix = getDatePrefix();
  const currentCount = sequenceCounters.get(datePrefix) || 0;
  const nextCount = currentCount + 1;
  sequenceCounters.set(datePrefix, nextCount);

  const sequence = nextCount.toString().padStart(4, '0');
  return `TASK${datePrefix}${sequence}`;
}
