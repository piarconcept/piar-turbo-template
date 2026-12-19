export interface FieldsMessages {
  fields: {
    base: {
      id: { label: string; description: string };
      createdAt: { label: string; description: string };
      updatedAt: { label: string; description: string };
    };
    account: {
      accountCode: { label: string; description: string; placeholder: string; helpText: string };
      email: { label: string; description: string; placeholder: string };
      role: { label: string; description: string };
    };
    contactSubmission: {
      consent: { label: string; description: string };
      email: { label: string; description: string; placeholder: string };
      lastPages: { label: string; description: string };
      locale: { label: string; description: string; placeholder: string };
      message: { label: string; description: string; placeholder: string };
      metadata: { label: string; description: string };
      name: { label: string; description: string; placeholder: string };
      source: { label: string; description: string; placeholder: string };
      status: { label: string; description: string };
    };
    dynamicPage: {
      hero: { label: string; description: string };
      isActive: { label: string; description: string };
      metadata: { label: string; description: string };
      pageCode: { label: string; description: string; placeholder: string; helpText: string };
      sections: { label: string; description: string };
      seo: { label: string; description: string };
      showOnPublicWeb: { label: string; description: string };
      slug: { label: string; description: string; placeholder: string; helpText: string };
      status: { label: string; description: string };
      webPriority: { label: string; description: string; placeholder: string; helpText: string };
    };
  };
  options: {
    account: { role: { admin: { label: string }; user: { label: string } } };
    contactSubmission: { status: { archived: { label: string }; new: { label: string } } };
    dynamicPage: {
      status: {
        archived: { label: string };
        draft: { label: string };
        published: { label: string };
      };
    };
  };
  validation: {
    required: string;
    email: string;
    url: string;
    number: string;
    phone: string;
    date: string;
    json: string;
    account: { email: string; accountCode: string };
    dynamicPage: {
      pageCode: { minLength: string; maxLength: string; pattern: string };
      slug: { minLength: string; maxLength: string; pattern: string };
      webPriority: { min: string; max: string; integer: string };
    };
  };
  groups: {
    system: string;
    account: string;
    contact: string;
    message: string;
    context: string;
    status: string;
    metadata: string;
    dynamicPage: string;
    hero: string;
    content: string;
    seo: string;
    publication: string;
  };
}
