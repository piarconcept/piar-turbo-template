import { expectTypeOf, it } from 'vitest';
import type { BaseListQuery, BasePaginatedResult } from '@piar/domain-models';
import type { DynamicQuery, PaginatedResult } from './types';

it('shares persistence pagination and filter types', () => {
  expectTypeOf<DynamicQuery>().toEqualTypeOf<BaseListQuery>();
  expectTypeOf<PaginatedResult<string>>().toEqualTypeOf<BasePaginatedResult<string>>();
});
