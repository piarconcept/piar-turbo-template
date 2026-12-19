import { dynamicPageSchema } from '@piar/domain-models';
import type { UpdateContactSubmissionPayload } from '@piar/contact-configuration';
import type {
  CreateDynamicPagePayload,
  UpdateDynamicPagePayload,
} from '@piar/dynamic-page-configuration';

export function contactStatusCommand({
  status,
}: Record<string, unknown>): Pick<UpdateContactSubmissionPayload, 'status'> {
  if (status !== 'new' && status !== 'archived') throw new Error('Invalid contact status');
  return { status };
}

export function createPageCommand(values: Record<string, unknown>): CreateDynamicPagePayload {
  const keys = Object.keys(dynamicPageSchema.shape);
  const input = Object.fromEntries(
    keys
      .filter((key) => values[key] != null && values[key] !== '')
      .map((key) => [key, values[key]]),
  );
  return dynamicPageSchema.parse(input);
}

export function updatePageCommand(
  values: Record<string, unknown>,
  original: CreateDynamicPagePayload,
): Omit<UpdateDynamicPagePayload, 'id'> {
  const input = createPageCommand(values);
  return Object.fromEntries(
    Object.entries(input).filter(
      ([key, value]) =>
        JSON.stringify(value) !== JSON.stringify(original[key as keyof CreateDynamicPagePayload]),
    ),
  );
}

const draftFields = [
  'pageCode',
  'slug',
  'status',
  'webPriority',
  'isActive',
  'showOnPublicWeb',
] as const;
export function pageDraft(scope: string | undefined, user: string | undefined, page: string) {
  return scope && user
    ? { enabled: true, storageKey: `${scope}:${user}:pages:${page}`, fields: draftFields }
    : undefined;
}
