export function parseTimeFromInput(date: string, time: string): bigint {
  const dateTime = new Date(`${date}T${time}`);
  return BigInt(dateTime.getTime()) * BigInt(1_000_000);
}

export function formatTimeForDisplay(time: bigint): string {
  const milliseconds = Number(time / BigInt(1_000_000));
  const date = new Date(milliseconds);
  
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };
  
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: '2-digit',
    minute: '2-digit',
  };
  
  const dateStr = date.toLocaleDateString('en-GB', dateOptions);
  const timeStr = date.toLocaleTimeString('en-GB', timeOptions);
  
  return `${dateStr} at ${timeStr}`;
}
