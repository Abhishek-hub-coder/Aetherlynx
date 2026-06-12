/* ==========================================================================
   AetherLynx Role-Based Access Control (RBAC) Logic Engine
   ========================================================================== */

const AetherRBAC = (() => {
  // 1. Core Definitions
  const DEPARTMENTS = {
    HR: "Human Resources",
    ENG: "Engineering",
    FIN: "Finance",
    OPS: "Operations",
    SALES: "Sales",
    MKTG: "Marketing",
    PROD: "Product"
  };

  const SENIORITY_LEVELS = {
    ASSOCIATE: 1,  // L1
    MANAGER: 2,    // L2 - includes Leads/Staff
    DIRECTOR: 3,   // L3 - includes Controllers
    VP: 4,         // L4
    C_LEVEL: 5     // L5 - COO/CEO/Founder/Superadmin
  };

  // Default Permission Matrices
  const DEFAULT_ROLE_PERMISSIONS = {
    // C-Level / COO / Superadmin
    "C-Level": {
      views: ["dashboard", "approvals", "cfo", "policy", "workforce", "compliance", "compliance-ai", "twin", "ledger", "org-chart", "whatsapp", "rewards", "onboarding", "settings", "project", "releases", "devdocs"],
      actions: ["view", "create", "edit", "approve", "export", "delete"],
      scopes: {
        employee_records: "ALL",
        financials: "ALL",
        approvals: "ALL",
        project_workspace: "ALL",
        policies: "ALL"
      }
    },
    // VP Engineering / VP Sales / VP Marketing
    "VP": {
      Engineering: {
        views: ["dashboard", "approvals", "workforce", "twin", "org-chart", "whatsapp", "rewards", "project", "releases", "devdocs"],
        actions: ["view", "create", "edit", "approve", "export"],
        scopes: {
          employee_records: "DEPARTMENT",
          financials: "OWN",
          approvals: "DEPARTMENT",
          project_workspace: "ALL",
          policies: "OWN"
        }
      },
      Sales: {
        views: ["dashboard", "approvals", "twin", "org-chart", "rewards"],
        actions: ["view", "create", "edit", "approve"],
        scopes: {
          employee_records: "DEPARTMENT",
          financials: "OWN",
          approvals: "DEPARTMENT",
          project_workspace: "OWN",
          policies: "OWN"
        }
      }
    },
    // HR Director / Finance Controller
    "Director": {
      "Human Resources": {
        views: ["dashboard", "approvals", "workforce", "compliance", "compliance-ai", "twin", "ledger", "org-chart", "whatsapp", "rewards", "onboarding", "settings"],
        actions: ["view", "create", "edit", "approve", "export"],
        scopes: {
          employee_records: "ALL",
          financials: "OWN",
          approvals: "ALL",
          project_workspace: "OWN",
          policies: "ALL"
        }
      },
      "Finance": {
        views: ["dashboard", "approvals", "cfo", "policy", "compliance", "compliance-ai", "twin", "ledger", "org-chart", "rewards", "settings"],
        actions: ["view", "create", "edit", "approve", "export"],
        scopes: {
          employee_records: "ALL",
          financials: "ALL",
          approvals: "ALL",
          project_workspace: "OWN",
          policies: "ALL"
        }
      },
      // Fallback/Operations Director
      "Operations": {
        views: ["dashboard", "approvals", "workforce", "twin", "ledger", "org-chart", "rewards"],
        actions: ["view", "create", "edit", "approve"],
        scopes: {
          employee_records: "DEPARTMENT",
          financials: "DEPARTMENT",
          approvals: "DEPARTMENT",
          project_workspace: "OWN",
          policies: "OWN"
        }
      }
    },
    // Staff Engineer / Tech Lead / Operations Manager / Marketing Head
    "Manager": {
      Engineering: {
        views: ["dashboard", "approvals", "twin", "org-chart", "rewards", "project", "devdocs"],
        actions: ["view", "create", "edit", "approve"],
        scopes: {
          employee_records: "DEPARTMENT",
          financials: "OWN",
          approvals: "DEPARTMENT",
          project_workspace: "DEPARTMENT",
          policies: "OWN"
        }
      },
      "Human Resources": {
        views: ["dashboard", "approvals", "workforce", "twin", "ledger", "org-chart", "rewards", "onboarding"],
        actions: ["view", "create", "edit", "approve"],
        scopes: {
          employee_records: "DEPARTMENT",
          financials: "OWN",
          approvals: "DEPARTMENT",
          project_workspace: "OWN",
          policies: "OWN"
        }
      },
      Operations: {
        views: ["dashboard", "approvals", "twin", "ledger", "org-chart", "rewards"],
        actions: ["view", "create", "edit", "approve"],
        scopes: {
          employee_records: "DEPARTMENT",
          financials: "OWN",
          approvals: "DEPARTMENT",
          project_workspace: "OWN",
          policies: "OWN"
        }
      },
      Marketing: {
        views: ["dashboard", "approvals", "twin", "org-chart", "rewards"],
        actions: ["view", "create", "edit", "approve"],
        scopes: {
          employee_records: "DEPARTMENT",
          financials: "OWN",
          approvals: "DEPARTMENT",
          project_workspace: "OWN",
          policies: "OWN"
        }
      }
    },
    // Engineer II / HRBP / Sales Associate
    "Associate": {
      Engineering: {
        views: ["dashboard", "rewards", "project", "devdocs"],
        actions: ["view", "create"],
        scopes: {
          employee_records: "OWN",
          financials: "OWN",
          approvals: "NONE",
          project_workspace: "OWN",
          policies: "OWN"
        }
      },
      "Human Resources": {
        views: ["dashboard", "rewards", "workforce"],
        actions: ["view", "create"],
        scopes: {
          employee_records: "OWN", // "assigned only" handled dynamically in filtering
          financials: "OWN",
          approvals: "NONE",
          project_workspace: "OWN",
          policies: "OWN"
        }
      },
      Sales: {
        views: ["dashboard", "rewards"],
        actions: ["view", "create"],
        scopes: {
          employee_records: "OWN",
          financials: "OWN",
          approvals: "NONE",
          project_workspace: "OWN",
          policies: "OWN"
        }
      }
    }
  };

  // Helper to get custom roles from localStorage
  function getCustomRoles() {
    const rolesJson = localStorage.getItem("aetherlynx_custom_roles");
    return rolesJson ? JSON.parse(rolesJson) : {};
  }

  // Helper to save custom roles to localStorage
  function saveCustomRoles(roles) {
    localStorage.setItem("aetherlynx_custom_roles", JSON.stringify(roles));
  }

  // 2. Main API methods
  return {
    DEPARTMENTS,
    SENIORITY_LEVELS,

    // Map employee properties to seniority level enum
    getSeniorityLevel(roleName) {
      const lower = roleName.toLowerCase();
      if (lower.includes("vp") || lower.includes("vice president")) return SENIORITY_LEVELS.VP;
      if (lower.includes("head") || lower.includes("director") || lower.includes("controller") || lower.includes("chro") || lower.includes("cfo")) return SENIORITY_LEVELS.DIRECTOR;
      if (lower.includes("manager") || lower.includes("lead") || lower.includes("staff")) return SENIORITY_LEVELS.MANAGER;
      if (lower.includes("coo") || lower.includes("ceo") || lower.includes("founder")) return SENIORITY_LEVELS.C_LEVEL;
      return SENIORITY_LEVELS.ASSOCIATE;
    },

    // Get seniority name for UI display
    getSeniorityName(level) {
      return Object.keys(SENIORITY_LEVELS).find(key => SENIORITY_LEVELS[key] === level) || "ASSOCIATE";
    },

    // Map employee properties to simple seniority bracket (C-Level, VP, Director, Manager, Associate)
    getSeniorityBracket(employee) {
      const role = employee.role || "";
      const dept = employee.department || "";
      
      // Override for Siddharth Rao (AL-001) as Founder/COO/C-Level
      if (employee.id === "AL-001") return "C-Level";
      
      const level = this.getSeniorityLevel(role);
      if (level === SENIORITY_LEVELS.C_LEVEL) return "C-Level";
      if (level === SENIORITY_LEVELS.VP) return "VP";
      if (level === SENIORITY_LEVELS.DIRECTOR) return "Director";
      if (level === SENIORITY_LEVELS.MANAGER) return "Manager";
      return "Associate";
    },

    // Fetch user permissions configuration
    getUserPermissions(employee) {
      if (!employee) return null;

      // Check for Custom Role assignments first
      const customRoles = getCustomRoles();
      if (employee.customRole && customRoles[employee.customRole]) {
        return customRoles[employee.customRole];
      }

      // Check standard matrices
      const bracket = this.getSeniorityBracket(employee);
      
      // C-Level/Founder maps directly
      if (bracket === "C-Level") {
        return DEFAULT_ROLE_PERMISSIONS["C-Level"];
      }

      const dept = employee.department || "Engineering";
      const bracketObj = DEFAULT_ROLE_PERMISSIONS[bracket];
      
      if (bracketObj) {
        // Return department specific matrix or fallback to Engineering matrix
        return bracketObj[dept] || bracketObj["Engineering"];
      }

      // Safe fallback (Associate Engineering)
      return DEFAULT_ROLE_PERMISSIONS["Associate"]["Engineering"];
    },

    // Enforce view restriction
    hasViewAccess(employee, viewName) {
      if (!employee) return false;
      const perms = this.getUserPermissions(employee);
      if (!perms) return false;
      if (viewName === 'ledger' && perms.views.includes('audit_logs')) return true;
      return perms.views.includes(viewName);
    },

    // Enforce action permission (view, create, edit, approve, export, delete)
    hasActionAccess(employee, actionType) {
      if (!employee) return false;
      const perms = this.getUserPermissions(employee);
      if (!perms) return false;
      return perms.actions.includes(actionType);
    },

    // Enforce data scope limit (OWN, DEPARTMENT, ALL)
    getDataScope(employee, resourceName) {
      if (!employee) return "OWN";
      const perms = this.getUserPermissions(employee);
      if (!perms || !perms.scopes) return "OWN";
      return perms.scopes[resourceName] || "OWN";
    },

    // Create a new custom role
    createCustomRole(roleName, permissions, actions, scopes) {
      const roles = getCustomRoles();
      roles[roleName] = {
        views: permissions,
        actions: actions,
        scopes: scopes
      };
      saveCustomRoles(roles);
    },

    // Get list of all custom role names
    getCustomRoleNames() {
      return Object.keys(getCustomRoles());
    },

    // Get permissions for a specific custom role name
    getCustomRolePermissions(roleName) {
      return getCustomRoles()[roleName] || null;
    },

    // Delete a custom role
    deleteCustomRole(roleName) {
      const roles = getCustomRoles();
      delete roles[roleName];
      saveCustomRoles(roles);
    }
  };
})();

// Export for Node environment testing compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AetherRBAC;
}
