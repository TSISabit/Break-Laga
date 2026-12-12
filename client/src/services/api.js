const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(endpoint, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'সার্ভারে সমস্যা হয়েছে');
    }
    return data;
  } finally {
    clearTimeout(timeout);
  }
}

export async function submitScore(payload) {
  return request('/api/scores', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchLeaderboard() {
  return request('/api/leaderboard');
}

export async function fetchStats() {
  return request('/api/stats');
}