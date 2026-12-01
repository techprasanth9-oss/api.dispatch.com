/**
 * Mailix — Email Template Service
 * Handles all API calls for: Templates, Categories, Gallery
 *
 * Base URL is read from localStorage key "mailix_base_url" (default: http://localhost:3000)
 * Token is read from localStorage key "mailix_token"
 */

const TemplateService = (() => {
  // ── Config ──────────────────────────────────────────────────────────
  const getBaseUrl = () =>
    (localStorage.getItem('mailix_base_url') || 'http://localhost:3000').replace(/\/$/, '');

  const getToken = () => localStorage.getItem('mailix_token') || '';

  const getWsId = () => localStorage.getItem('mailix_workspace_id') || '';

  const headers = (extra = {}) => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${getToken()}`,
    ...extra,
  });

  // ── Core fetch wrapper ───────────────────────────────────────────────
  async function request(method, path, body = null) {
    const url = `${getBaseUrl()}${path}`;
    const opts = {
      method,
      headers: headers(),
    };
    if (body !== null) opts.body = JSON.stringify(body);

    const res = await fetch(url, opts);
    const json = await res.json();

    if (!res.ok) {
      const msg =
        json?.error?.message ||
        json?.message ||
        `Request failed with status ${res.status}`;
      throw new Error(msg);
    }
    return json;
  }

  // ── Template CRUD ───────────────────────────────────────────────────

  /**
   * List templates in a workspace.
   * @param {object} filters { category, status, search, page, limit }
   */
  async function listTemplates(filters = {}) {
    const wsId = getWsId();
    const params = new URLSearchParams();
    if (filters.category) params.set('category', filters.category);
    if (filters.status) params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));
    const qs = params.toString() ? `?${params.toString()}` : '';
    return request('GET', `/api/v1/workspaces/${wsId}/templates${qs}`);
  }

  /**
   * Get a single template by ID.
   */
  async function getTemplate(tplId) {
    const wsId = getWsId();
    return request('GET', `/api/v1/workspaces/${wsId}/templates/${tplId}`);
  }

  /**
   * Create a new template.
   * @param {object} data { name, categoryId?, description?, subjectLine?, editorData, status? }
   */
  async function createTemplate(data) {
    const wsId = getWsId();
    return request('POST', `/api/v1/workspaces/${wsId}/templates`, data);
  }

  /**
   * Update an existing template.
   * @param {string} tplId
   * @param {object} data { name?, categoryId?, description?, subjectLine?, editorData?, status? }
   */
  async function updateTemplate(tplId, data) {
    const wsId = getWsId();
    return request('PATCH', `/api/v1/workspaces/${wsId}/templates/${tplId}`, data);
  }

  /**
   * Soft-delete a template.
   */
  async function deleteTemplate(tplId) {
    const wsId = getWsId();
    return request('DELETE', `/api/v1/workspaces/${wsId}/templates/${tplId}`);
  }

  /**
   * Export a template.
   * @param {string} tplId
   * @param {'ejs'|'mjml'|'html'} format
   * @param {Record<string,string>} variables optional variable substitutions
   */
  async function exportTemplate(tplId, format, variables = undefined) {
    const wsId = getWsId();
    const body = { format };
    if (variables && Object.keys(variables).length) body.variables = variables;
    return request('POST', `/api/v1/workspaces/${wsId}/templates/${tplId}/export`, body);
  }

  /**
   * Preview a template with variable values.
   * @param {string} tplId
   * @param {Record<string,string>} variables
   */
  async function previewTemplate(tplId, variables) {
    const wsId = getWsId();
    return request('POST', `/api/v1/workspaces/${wsId}/templates/${tplId}/preview`, {
      variables,
    });
  }

  /**
   * Duplicate a template.
   */
  async function duplicateTemplate(tplId) {
    const wsId = getWsId();
    return request('POST', `/api/v1/workspaces/${wsId}/templates/${tplId}/duplicate`);
  }

  /**
   * Copy a template from the predefined gallery into the current workspace.
   */
  async function copyFromGallery(tplId) {
    const wsId = getWsId();
    return request('POST', `/api/v1/workspaces/${wsId}/templates/from-gallery/${tplId}`);
  }

  // ── Gallery ─────────────────────────────────────────────────────────

  /**
   * Browse predefined gallery templates.
   * @param {string} category optional category filter
   */
  async function listGallery(category = undefined) {
    const qs = category ? `?category=${encodeURIComponent(category)}` : '';
    return request('GET', `/api/v1/templates/gallery${qs}`);
  }

  // ── Categories ──────────────────────────────────────────────────────

  /**
   * List all categories in the workspace.
   */
  async function listCategories() {
    const wsId = getWsId();
    return request('GET', `/api/v1/workspaces/${wsId}/categories`);
  }

  /**
   * Create a category.
   * @param {object} data { name }
   */
  async function createCategory(data) {
    const wsId = getWsId();
    return request('POST', `/api/v1/workspaces/${wsId}/categories`, data);
  }

  /**
   * Update a category.
   * @param {string} catId
   * @param {object} data { name }
   */
  async function updateCategory(catId, data) {
    const wsId = getWsId();
    return request('PATCH', `/api/v1/workspaces/${wsId}/categories/${catId}`, data);
  }

  /**
   * Delete a category (templates become uncategorized).
   */
  async function deleteCategory(catId) {
    const wsId = getWsId();
    return request('DELETE', `/api/v1/workspaces/${wsId}/categories/${catId}`);
  }

  /**
   * Reorder categories.
   * @param {Array<{id: string, sortOrder: number}>} items
   */
  async function reorderCategories(items) {
    const wsId = getWsId();
    return request('PATCH', `/api/v1/workspaces/${wsId}/categories/reorder`, { items });
  }

  // ── Public API ───────────────────────────────────────────────────────
  return {
    // config helpers
    setToken: (token) => localStorage.setItem('mailix_token', token),
    setWorkspaceId: (id) => localStorage.setItem('mailix_workspace_id', id),
    setBaseUrl: (url) => localStorage.setItem('mailix_base_url', url),
    getToken,
    getWsId,
    getBaseUrl,

    // templates
    listTemplates,
    getTemplate,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    exportTemplate,
    previewTemplate,
    duplicateTemplate,
    copyFromGallery,

    // gallery
    listGallery,

    // categories
    listCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    reorderCategories,
  };
})();

// Make available globally
window.TemplateService = TemplateService;
