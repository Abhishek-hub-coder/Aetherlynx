/* ==========================================================================
   AetherLynx Centralized API Client (Multi-Tenant & Session-Aware)
   ========================================================================== */

const AetherAPI = (() => {
  const BACKEND_URL = 'http://localhost:8000';
  const COMPLIANCE_URL = 'http://localhost:8000';

  /**
   * Helper method to issue requests with credentials, automatic JWT attachment, 
   * X-API-Key handling, and centralized 401 session expiration routing.
   */
  async function fetchWithAuth(url, options = {}) {
    const headers = options.headers || {};
    
    // 1. Attach JWT token if logged in
    const token = localStorage.getItem("aetherlynx_auth_token");
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // 2. Attach API Key context if custom headers require it
    const apiKey = localStorage.getItem("aetherlynx_api_key");
    if (apiKey) {
      headers['X-API-Key'] = apiKey;
    }

    headers['Content-Type'] = 'application/json';

    const mergedOptions = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, mergedOptions);

      // 3. Centralized Session-Aware Error Handling
      if (response.status === 401) {
        console.warn("[API CLIENT] HTTP 401 Unauthorized detected. Expirating session...");
        
        // Trigger global sign-out
        if (typeof handleSignOut === 'function') {
          handleSignOut();
        } else {
          localStorage.setItem("aetherlynx_logged_in", "false");
          location.reload();
        }
        throw new Error("Unauthorized: Invalid credentials or session expired.");
      }

      return response;
    } catch (error) {
      console.error(`[API CLIENT] Fetch failed on ${url}:`, error);
      throw error;
    }
  }

  return {
    // ── Auth Endpoints ─────────────────────────────────────────────────────────
    async login(email, password, empId) {
      const body = empId ? { empId } : { email, password };
      const res = await fetch(`${BACKEND_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      if (!res.ok) throw new Error("Authentication failed");
      const data = await res.json();
      localStorage.setItem("aetherlynx_auth_token", data.token);
      return data;
    },

    async register(tenantName, apiKey, name, email, password, department) {
      const res = await fetch(`${BACKEND_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tenantName, apiKey, name, email, password, department })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Tenant registration failed");
      }
      return res.json();
    },

    async getMe() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/auth/me`);
      if (!res.ok) throw new Error("Failed to fetch user session");
      return res.json();
    },

    // ── HRMS / Employees Endpoints ──────────────────────────────────────────────
    async getEmployees() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/hrms/employees`);
      if (!res.ok) throw new Error("Failed to load employee list");
      return res.json();
    },

    async onboardEmployee(empData) {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/hrms/onboard`, {
        method: 'POST',
        body: JSON.stringify(empData)
      });
      if (!res.ok) throw new Error("Failed to onboard candidate");
      return res.json();
    },

    // ── Rewards / Benefits Endpoints ────────────────────────────────────────────
    async getClaims() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/claims`);
      if (!res.ok) throw new Error("Failed to retrieve claimed rewards");
      return res.json();
    },

    async createClaim(claimData) {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/claims`, {
        method: 'POST',
        body: JSON.stringify(claimData)
      });
      if (!res.ok) throw new Error("Failed to record reward claim");
      return res.json();
    },

    async approveClaim(claimCode) {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/claims/${claimCode}/approve`, {
        method: 'POST'
      });
      if (!res.ok) throw new Error("Failed to approve reward claim");
      return res.json();
    },

    async getCampaigns() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/campaigns`);
      if (!res.ok) throw new Error("Failed to retrieve campaigns");
      return res.json();
    },

    async createCampaign(campaignData) {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/campaigns`, {
        method: 'POST',
        body: JSON.stringify(campaignData)
      });
      if (!res.ok) throw new Error("Failed to record campaign");
      return res.json();
    },

    async getSocialWall() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/social-wall`);
      if (!res.ok) throw new Error("Failed to retrieve social wall feed");
      return res.json();
    },

    async createSocialWallPost(postData) {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/social-wall`, {
        method: 'POST',
        body: JSON.stringify(postData)
      });
      if (!res.ok) throw new Error("Failed to add social post");
      return res.json();
    },

    async getBudgets() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/rewards/budgets`);
      if (!res.ok) throw new Error("Failed to retrieve department budgets");
      return res.json();
    },

    // ── Ledger / Transactions Endpoints ─────────────────────────────────────────
    async getTransactions() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/ledger/transactions`);
      if (!res.ok) throw new Error("Failed to fetch ledger transactions");
      return res.json();
    },

    async createTransaction(txData) {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/ledger/transaction`, {
        method: 'POST',
        body: JSON.stringify(txData)
      });
      if (!res.ok) throw new Error("Failed to record transaction");
      return res.json();
    },

    // ── Audit Logs Endpoints ─────────────────────────────────────────────────────
    async getAuditLogs() {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/audit/logs`);
      if (!res.ok) throw new Error("Failed to fetch audit logs");
      return res.json();
    },

    async createAuditLog(action, resource, details) {
      const res = await fetchWithAuth(`${BACKEND_URL}/api/audit/log`, {
        method: 'POST',
        body: JSON.stringify({ action, resource, details })
      });
      if (!res.ok) throw new Error("Failed to record audit log");
      return res.json();
    }
  };
})();

// Export for module systems
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AetherAPI;
}
