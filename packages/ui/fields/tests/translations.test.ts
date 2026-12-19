import { expect, it } from 'vitest';
import { getTranslations, SUPPORTED_LANGUAGES } from '@piar/messages';
import {
  accountEntityFieldsConfig,
  contactSubmissionEntityFieldsConfig,
  dynamicPageEntityFieldsConfig,
} from '../src';

const configurations = [
  accountEntityFieldsConfig,
  contactSubmissionEntityFieldsConfig,
  dynamicPageEntityFieldsConfig,
];

it.each([...SUPPORTED_LANGUAGES])('resolves every configured field key in %s', (locale) => {
  const dictionary = getTranslations(locale).fields;
  for (const config of configurations) {
    const groups = config.groups ?? [];
    expect(new Set(groups.map((group) => group.id)).size).toBe(groups.length);
    const keys = groups.flatMap((group) => [group.label, group.description]);
    for (const field of config.fields) {
      keys.push(field.label, field.description, field.ui?.placeholder, field.ui?.helpText);
      if (Array.isArray(field.options)) keys.push(...field.options.map((option) => option.label));
      const rules = Array.isArray(field.validation) ? field.validation : [field.validation];
      keys.push(...rules.map((rule) => rule?.message));
    }
    for (const key of keys) {
      if (!key) continue;
      const message = key
        .split('.')
        .reduce<unknown>((object, part) => (object as Record<string, unknown>)?.[part], dictionary);
      expect(message, `${locale}: ${key}`).toEqual(expect.stringMatching(/\S/));
    }
  }
});
