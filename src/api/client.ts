import type {AccountMode, AutoTradeConfig, WorkspaceSnapshot} from '../types.ts';

const SESSION_KEY = 'vektordesk_session_id';

export function getSessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id || !/^[a-zA-Z0-9_-]{6,64}$/.test(id)) {
    id = `vd_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'x-session-id': getSessionId(),
      ...(options.headers || {}),
    },
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('GENERIC');
  }
  const data = (await res.json()) as T & {error?: string};
  if (!res.ok) {
    throw new Error(data.error || 'GENERIC');
  }
  return data;
}

export async function fetchSnapshot(): Promise<WorkspaceSnapshot> {
  const data = await apiFetch<WorkspaceSnapshot>('/api/snapshot');
  if (!data || !data.account || !Array.isArray(data.assets)) {
    throw new Error('GENERIC');
  }
  return data;
}

export function registerAccount(payload: {
  email: string;
  password: string;
  riskConfirmed: boolean;
  referralLinkVisited: boolean;
}) {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/account/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function setStrictReferralMode(enabled: boolean) {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/account/strict-mode', {
    method: 'POST',
    body: JSON.stringify({enabled}),
  });
}

export function triggerPostbackSim(params: {event: 'reg' | 'ftd'; email: string; sumdep?: number}) {
  const qs = new URLSearchParams({
    event: params.event,
    email: params.email,
    ...(params.sumdep ? {sumdep: String(params.sumdep)} : {}),
  });
  return apiFetch<{ok: boolean}>(`/api/postback/pocketoption?${qs.toString()}`);
}

export function syncPocketBalance(payload: {demoBalance?: number; realBalance?: number; ssid?: string}) {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/account/sync-balance', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function checkDepositStatus() {
  return apiFetch<{hasDeposit: boolean; depositAmount: number; account: WorkspaceSnapshot['account']}>(
    '/api/account/check-deposit',
    {method: 'POST'},
  );
}

export function simulateDeposit(payload: {amount?: number; resetToNoDeposit?: boolean}) {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/account/simulate-deposit', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function purchaseTokenPack(pack: 100 | 200 | 400 | 1000) {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/tokens/purchase', {
    method: 'POST',
    body: JSON.stringify({pack}),
  });
}

export function resetDemoBalance() {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/account/reset-demo', {
    method: 'POST',
  });
}

export function disconnectAccount() {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/account/disconnect', {
    method: 'POST',
  });
}

export function updateAutoTradeConfig(patch: Partial<AutoTradeConfig> & {resetSession?: boolean}) {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/autotrade/config', {
    method: 'POST',
    body: JSON.stringify(patch),
  });
}

export function executeManualTrade(payload: {
  symbol: string;
  direction: 'CALL' | 'PUT';
  stake: number;
  expirationSec: number;
  accountMode: AccountMode;
}) {
  return apiFetch<{account: WorkspaceSnapshot['account']}>('/api/trades/execute', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
