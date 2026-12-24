import { ApiError } from './errors.mjs';

// Best effort inside one Worker instance: keeps one account from using up the shared Google Sheets quota.
const limitPerMinute = 60;
const recent = new Map();

export function slowDown(account) {
  const now = Date.now();
  if (recent.size > 5000) recent.clear();
  const times = (recent.get(account) ?? []).filter(time => now - time < 60000);
  if (times.length >= limitPerMinute) throw new ApiError(429, 'too_many_requests');
  recent.set(account, [...times, now]);
}

export const forgetLimits = () => recent.clear();
