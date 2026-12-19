import rootConfig from '../../eslint.config.mjs';

export default [
  ...rootConfig,
  {
    files: ['**/src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                'react',
                'react/*',
                'next',
                'next/*',
                '@nestjs/*',
                'typeorm',
                '@piar/messages',
                '@piar/infra-*',
                '@piar/ui-*',
                '@piar/layout',
                '@piar/*-api',
                '@piar/*-client',
              ],
              message: 'Domain code must not depend on presentation, transport or persistence.',
            },
          ],
        },
      ],
    },
  },
];
