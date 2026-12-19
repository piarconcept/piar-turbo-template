import type { FieldsMessages } from '../types/fields';

export const fields: FieldsMessages = {
  fields: {
    base: {
      id: {
        label: 'ID',
        description: 'Unique identifier',
      },
      createdAt: {
        label: 'Created At',
        description: 'Creation date',
      },
      updatedAt: {
        label: 'Updated At',
        description: 'Last update',
      },
    },
    account: {
      accountCode: {
        label: 'Account Code',
        description: 'Unique code for this account',
        placeholder: 'ACC-001',
        helpText: 'Use 1–64 letters, numbers, hyphens or underscores.',
      },
      email: {
        label: 'Email',
        description: 'Email used to sign in',
        placeholder: 'name@example.org',
      },
      role: {
        label: 'Role',
        description: 'Access level for this account',
      },
    },
    contactSubmission: {
      consent: {
        label: 'Consent',
        description: 'Consent recorded at submission',
      },
      email: {
        label: 'Email',
        description: 'Sender email address',
        placeholder: 'name@example.org',
      },
      lastPages: {
        label: 'Last Pages',
        description: 'Pages visited before sending',
      },
      locale: {
        label: 'Locale',
        description: 'Language of the form',
        placeholder: 'en',
      },
      message: {
        label: 'Message',
        description: 'Original message',
        placeholder: 'Message',
      },
      metadata: {
        label: 'Metadata',
        description: 'Additional submission data',
      },
      name: {
        label: 'Name',
        description: 'Name supplied by the sender',
        placeholder: 'Full name',
      },
      source: {
        label: 'Source',
        description: 'Where the message came from',
        placeholder: 'Website',
      },
      status: {
        label: 'Status',
        description: 'Archive processed messages here',
      },
    },
    dynamicPage: {
      hero: {
        label: 'Hero',
        description: 'Header content in JSON',
      },
      isActive: {
        label: 'Is Active',
        description: 'Enable this page',
      },
      metadata: {
        label: 'Metadata',
        description: 'Internal page data',
      },
      pageCode: {
        label: 'Page Code',
        description: 'Unique identifier for this page',
        placeholder: 'ABOUT',
        helpText: 'Use 1–64 letters, numbers, hyphens or underscores.',
      },
      sections: {
        label: 'Sections',
        description: 'Ordered list of sections in JSON',
      },
      seo: {
        label: 'SEO',
        description: 'Search engine metadata in JSON',
      },
      showOnPublicWeb: {
        label: 'Show On Public Web',
        description: 'Include in public listings',
      },
      slug: {
        label: 'Slug',
        description: 'Final segment of the public URL',
        placeholder: 'about-us',
        helpText: 'Use lowercase letters, numbers and single hyphens.',
      },
      status: {
        label: 'Status',
        description: 'Publication stage',
      },
      webPriority: {
        label: 'Web Priority',
        description: 'Position in public listings',
        placeholder: '0',
        helpText: 'Enter a whole number between 0 and 1,000,000.',
      },
    },
  },
  options: {
    account: {
      role: {
        admin: {
          label: 'Admin',
        },
        user: {
          label: 'User',
        },
      },
    },
    contactSubmission: {
      status: {
        archived: {
          label: 'Archived',
        },
        new: {
          label: 'New',
        },
      },
    },
    dynamicPage: {
      status: {
        archived: {
          label: 'Archived',
        },
        draft: {
          label: 'Draft',
        },
        published: {
          label: 'Published',
        },
      },
    },
  },
  validation: {
    required: 'Required',
    email: 'Enter a valid email address.',
    url: 'Enter a valid URL.',
    number: 'Enter a number.',
    phone: 'Enter a valid phone number.',
    date: 'Enter a valid date.',
    json: 'Enter a valid JSON object or array.',
    account: {
      email: 'Enter a valid email of up to 254 characters.',
      accountCode: 'Use 1–64 letters, numbers, hyphens or underscores.',
    },
    dynamicPage: {
      pageCode: {
        minLength: 'Enter a page code.',
        maxLength: 'Use up to 64 characters.',
        pattern: 'Only letters, numbers, hyphens and underscores are allowed.',
      },
      slug: {
        minLength: 'Enter a slug.',
        maxLength: 'Use up to 200 characters.',
        pattern: 'Use lowercase letters, numbers and single hyphens.',
      },
      webPriority: {
        min: 'Use zero or a positive number.',
        max: 'The maximum is 1,000,000.',
        integer: 'Use a whole number.',
      },
    },
  },
  groups: {
    system: 'System data',
    account: 'Account details',
    contact: 'Sender',
    message: 'Message',
    context: 'Context',
    status: 'Status',
    metadata: 'Metadata',
    dynamicPage: 'Page details',
    hero: 'Header',
    content: 'Content',
    seo: 'SEO',
    publication: 'Publication',
  },
};
