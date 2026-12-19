import type { FieldsMessages } from '../types/fields';

export const fields: FieldsMessages = {
  fields: {
    base: {
      id: {
        label: 'ID',
        description: 'Identificador único',
      },
      createdAt: {
        label: 'Creado el',
        description: 'Fecha de creación',
      },
      updatedAt: {
        label: 'Actualizado el',
        description: 'Última actualización',
      },
    },
    account: {
      accountCode: {
        label: 'Código de cuenta',
        description: 'Código único de esta cuenta',
        placeholder: 'ACC-001',
        helpText: 'Usa de 1 a 64 letras, números, guiones o guiones bajos.',
      },
      email: {
        label: 'Correo electrónico',
        description: 'Correo para iniciar sesión',
        placeholder: 'nombre@example.org',
      },
      role: {
        label: 'Rol',
        description: 'Nivel de acceso de la cuenta',
      },
    },
    contactSubmission: {
      consent: {
        label: 'Consentimiento',
        description: 'Consentimiento al enviar el mensaje',
      },
      email: {
        label: 'Correo electrónico',
        description: 'Correo del remitente',
        placeholder: 'nombre@example.org',
      },
      lastPages: {
        label: 'Últimas páginas',
        description: 'Páginas visitadas antes del envío',
      },
      locale: {
        label: 'Idioma',
        description: 'Idioma del formulario',
        placeholder: 'es',
      },
      message: {
        label: 'Mensaje',
        description: 'Mensaje original',
        placeholder: 'Mensaje',
      },
      metadata: {
        label: 'Metadatos',
        description: 'Datos adicionales del envío',
      },
      name: {
        label: 'Nombre',
        description: 'Nombre del remitente',
        placeholder: 'Nombre completo',
      },
      source: {
        label: 'Origen',
        description: 'Procedencia del mensaje',
        placeholder: 'Web',
      },
      status: {
        label: 'Estado',
        description: 'Archiva aquí los mensajes gestionados',
      },
    },
    dynamicPage: {
      hero: {
        label: 'Hero',
        description: 'Contenido de cabecera en JSON',
      },
      isActive: {
        label: 'Activo',
        description: 'Activar esta página',
      },
      metadata: {
        label: 'Metadatos',
        description: 'Datos internos de la página',
      },
      pageCode: {
        label: 'Código de página',
        description: 'Código único de la página',
        placeholder: 'NOSOTROS',
        helpText: 'Usa de 1 a 64 letras, números, guiones o guiones bajos.',
      },
      sections: {
        label: 'Secciones',
        description: 'Lista ordenada de secciones en JSON',
      },
      seo: {
        label: 'SEO',
        description: 'Metadatos SEO en JSON',
      },
      showOnPublicWeb: {
        label: 'Mostrar en web pública',
        description: 'Incluir en listados públicos',
      },
      slug: {
        label: 'Slug',
        description: 'Última parte de la URL pública',
        placeholder: 'sobre-nosotros',
        helpText: 'Usa minúsculas, números y guiones simples.',
      },
      status: {
        label: 'Estado',
        description: 'Estado de publicación',
      },
      webPriority: {
        label: 'Prioridad web',
        description: 'Posición en listados públicos',
        placeholder: '0',
        helpText: 'Introduce un entero entre 0 y 1.000.000.',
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
          label: 'Usuario',
        },
      },
    },
    contactSubmission: {
      status: {
        archived: {
          label: 'Archivado',
        },
        new: {
          label: 'Nuevo',
        },
      },
    },
    dynamicPage: {
      status: {
        archived: {
          label: 'Archivado',
        },
        draft: {
          label: 'Borrador',
        },
        published: {
          label: 'Publicado',
        },
      },
    },
  },
  validation: {
    required: 'Obligatorio',
    email: 'Introduce un correo válido.',
    url: 'Introduce una URL válida.',
    number: 'Introduce un número.',
    phone: 'Introduce un teléfono válido.',
    date: 'Introduce una fecha válida.',
    json: 'Introduce un objeto o una lista JSON válidos.',
    account: {
      email: 'Introduce un correo válido de hasta 254 caracteres.',
      accountCode: 'Usa de 1 a 64 letras, números, guiones o guiones bajos.',
    },
    dynamicPage: {
      pageCode: {
        minLength: 'Introduce el código de página.',
        maxLength: 'Usa hasta 64 caracteres.',
        pattern: 'Solo se permiten letras, números, guiones y guiones bajos.',
      },
      slug: {
        minLength: 'Introduce el slug.',
        maxLength: 'Usa hasta 200 caracteres.',
        pattern: 'Usa minúsculas, números y guiones simples.',
      },
      webPriority: {
        min: 'Usa cero o un número positivo.',
        max: 'El máximo es 1.000.000.',
        integer: 'Usa un número entero.',
      },
    },
  },
  groups: {
    system: 'Datos del sistema',
    account: 'Datos de la cuenta',
    contact: 'Remitente',
    message: 'Mensaje',
    context: 'Contexto',
    status: 'Estado',
    metadata: 'Metadatos',
    dynamicPage: 'Datos de la página',
    hero: 'Cabecera',
    content: 'Contenido',
    seo: 'SEO',
    publication: 'Publicación',
  },
};
