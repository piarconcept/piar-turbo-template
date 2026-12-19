export interface DashboardMessages {
  management: string;
  title: string;
  subtitle: string;
  recentActivity: string;
  profile: {
    title: string;
    viewProfile: string;
    email: string;
    userId: string;
    role: string;
    logout: string;
  };
  nav: {
    accounts: string;
    contactSubmissions: string;
    dashboard: string;
    dynamicPages: string;
    modules: string;
  };
  accounts: {
    editTitle: string;
    selfDeleteNotice: string;
    confirmDelete: string;
  };
  stats: {
    users: string;
    content: string;
    views: string;
    conversion: string;
  };
  search: {
    resultsFor: string;
    resultsLabel: string;
    prompt: string;
    noResultsFor: string;
    adjustHint: string;
    emptyTitle: string;
    emptyDescription: string;
    loading: string;
  };
}
