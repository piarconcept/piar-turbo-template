import { ValidationPipe } from '@nestjs/common';
import { expect, it } from 'vitest';
import { CreateContactSubmissionDto, UpdateContactSubmissionDto } from '../src/dto';

const pipe = new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true });
const patch = (body: unknown) =>
  pipe.transform(body, { type: 'body', metatype: UpdateContactSubmissionDto });

it('allows only a valid administrative status', async () => {
  await expect(patch({ status: 'archived' })).resolves.toMatchObject({ status: 'archived' });
  for (const body of [
    {},
    { status: null },
    { status: 'invalid' },
    { status: 'new', consent: false },
    { message: 'Changed' },
  ]) {
    await expect(patch(body)).rejects.toHaveProperty('status', 400);
  }
});

it('requires positive consent and prevents callers from setting administrative status', async () => {
  const input = { name: 'Sam', email: 'sam@example.org', message: 'Hi', consent: true };
  const submit = (body: unknown) =>
    pipe.transform(body, { type: 'body', metatype: CreateContactSubmissionDto });
  await expect(submit(input)).resolves.toMatchObject(input);
  await expect(submit({ ...input, consent: false })).rejects.toHaveProperty('status', 400);
  await expect(submit({ ...input, status: 'archived' })).rejects.toHaveProperty('status', 400);
});
