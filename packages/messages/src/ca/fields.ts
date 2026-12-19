import type { FieldsMessages } from '../types/fields';

export const fields: FieldsMessages = {
  fields: {
    base: {
      id: {
        label: 'ID',
        description: 'Identificador únic',
      },
      createdAt: {
        label: 'Creat el',
        description: 'Data de creació',
      },
      updatedAt: {
        label: 'Actualitzat el',
        description: 'Darrera actualització',
      },
    },
    account: {
      accountCode: {
        label: 'Codi de compte',
        description: 'Codi únic del compte',
        placeholder: 'ACC-001',
        helpText: 'Fes servir d’1 a 64 lletres, números, guions o guions baixos.',
      },
      email: {
        label: 'Correu electrònic',
        description: 'Correu per iniciar sessió',
        placeholder: 'nom@example.org',
      },
      role: {
        label: 'Rol',
        description: 'Nivell d’accés del compte',
      },
    },
    contactSubmission: {
      consent: {
        label: 'Consentiment',
        description: 'Consentiment en enviar el missatge',
      },
      email: {
        label: 'Correu electrònic',
        description: 'Correu del remitent',
        placeholder: 'nom@example.org',
      },
      lastPages: {
        label: 'Últimes pàgines',
        description: 'Pàgines visitades abans de l’enviament',
      },
      locale: {
        label: 'Idioma',
        description: 'Idioma del formulari',
        placeholder: 'ca',
      },
      message: {
        label: 'Missatge',
        description: 'Missatge original',
        placeholder: 'Missatge',
      },
      metadata: {
        label: 'Metadades',
        description: 'Dades addicionals de l’enviament',
      },
      name: {
        label: 'Nom',
        description: 'Nom del remitent',
        placeholder: 'Nom complet',
      },
      source: {
        label: 'Origen',
        description: 'Procedència del missatge',
        placeholder: 'Web',
      },
      status: {
        label: 'Estat',
        description: 'Arxiva aquí els missatges gestionats',
      },
    },
    dynamicPage: {
      hero: {
        label: 'Hero',
        description: 'Contingut de capçalera en JSON',
      },
      isActive: {
        label: 'Actiu',
        description: 'Activa aquesta pàgina',
      },
      metadata: {
        label: 'Metadades',
        description: 'Dades internes de la pàgina',
      },
      pageCode: {
        label: 'Codi de pàgina',
        description: 'Codi únic de la pàgina',
        placeholder: 'NOSALTRES',
        helpText: 'Fes servir d’1 a 64 lletres, números, guions o guions baixos.',
      },
      sections: {
        label: 'Seccions',
        description: 'Llista ordenada de seccions en JSON',
      },
      seo: {
        label: 'SEO',
        description: 'Metadades SEO en JSON',
      },
      showOnPublicWeb: {
        label: 'Mostrar al web públic',
        description: 'Inclou als llistats públics',
      },
      slug: {
        label: 'Slug',
        description: 'Última part de l’URL públic',
        placeholder: 'sobre-nosaltres',
        helpText: 'Fes servir minúscules, números i guions simples.',
      },
      status: {
        label: 'Estat',
        description: 'Estat de publicació',
      },
      webPriority: {
        label: 'Prioritat web',
        description: 'Posició als llistats públics',
        placeholder: '0',
        helpText: 'Introdueix un enter entre 0 i 1.000.000.',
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
          label: 'Usuari',
        },
      },
    },
    contactSubmission: {
      status: {
        archived: {
          label: 'Arxivat',
        },
        new: {
          label: 'Nou',
        },
      },
    },
    dynamicPage: {
      status: {
        archived: {
          label: 'Arxivat',
        },
        draft: {
          label: 'Esborrany',
        },
        published: {
          label: 'Publicat',
        },
      },
    },
  },
  validation: {
    required: 'Obligatori',
    email: 'Introdueix un correu vàlid.',
    url: 'Introdueix un URL vàlid.',
    number: 'Introdueix un número.',
    phone: 'Introdueix un telèfon vàlid.',
    date: 'Introdueix una data vàlida.',
    json: 'Introdueix un objecte o una llista JSON vàlids.',
    account: {
      email: 'Introdueix un correu vàlid de fins a 254 caràcters.',
      accountCode: 'Fes servir d’1 a 64 lletres, números, guions o guions baixos.',
    },
    dynamicPage: {
      pageCode: {
        minLength: 'Introdueix el codi de pàgina.',
        maxLength: 'Fes servir fins a 64 caràcters.',
        pattern: 'Només es permeten lletres, números, guions i guions baixos.',
      },
      slug: {
        minLength: 'Introdueix el slug.',
        maxLength: 'Fes servir fins a 200 caràcters.',
        pattern: 'Fes servir minúscules, números i guions simples.',
      },
      webPriority: {
        min: 'Fes servir zero o un número positiu.',
        max: 'El màxim és 1.000.000.',
        integer: 'Fes servir un número enter.',
      },
    },
  },
  groups: {
    system: 'Dades del sistema',
    account: 'Dades del compte',
    contact: 'Remitent',
    message: 'Missatge',
    context: 'Context',
    status: 'Estat',
    metadata: 'Metadades',
    dynamicPage: 'Dades de la pàgina',
    hero: 'Capçalera',
    content: 'Contingut',
    seo: 'SEO',
    publication: 'Publicació',
  },
};
