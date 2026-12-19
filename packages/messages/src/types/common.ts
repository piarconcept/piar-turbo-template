/**
 * Common messages used across the application
 */
export interface CommonMessages {
  // Navigation
  nav: {
    menu: string;
    expandSidebar: string;
    collapseSidebar: string;
    notifications: string;
    home: string;
    about: string;
    programs: string;
    contact: string;
    login: string;
    logout: string;
  };

  // Actions
  actions: {
    save: string;
    cancel: string;
    delete: string;
    view: string;
    edit: string;
    create: string;
    confirm: string;
    close: string;
    back: string;
    next: string;
    submit: string;
    search: string;
    clear: string;
    retry: string;
  };

  // Status
  status: {
    loading: string;
    success: string;
    error: string;
    warning: string;
    info: string;
    draftSaved: string;
  };

  // General
  general: {
    confirmDelete: string;
    yes: string;
    no: string;
    ok: string;
    notAvailable: string;
    required: string;
    optional: string;
    all: string;
    noResults: string;
    unsavedChanges: string;
  };

  table: { actions: string; page: string; of: string; previous: string };
  server_error: string;
  network_error: string;
  unauthorized: string;
  account_last_admin_required: string;
  account_cannot_demote_self: string;
  account_cannot_delete_self: string;
  account_code_exists: string;
  account_email_exists: string;
  account_not_found: string;
  invalid_credentials: string;
  invalid_refresh_token: string;
  missing_page_title: string;
  account_version_conflict: string;

  // Footer & Layout
  home: string;
  aboutUs: string;
  contact: string;
  description: string;
  quickLinks: string;
  allRightsReserved: string;
  privacy: string;
  terms: string;
}
