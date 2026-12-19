import type {
  IDynamicPageRepository,
  UpdateDynamicPagePayload,
} from '@piar/dynamic-page-configuration';
import { DynamicPageEntity } from '@piar/domain-models';

export interface UpdateDynamicPageUseCase {
  execute(payload: UpdateDynamicPagePayload): Promise<DynamicPageEntity>;
}

export const UpdateDynamicPageUseCase = Symbol('UpdateDynamicPageUseCase');

export class UpdateDynamicPageUseCaseExecuter implements UpdateDynamicPageUseCase {
  constructor(private readonly repository: IDynamicPageRepository) {}

  async execute(payload: UpdateDynamicPagePayload): Promise<DynamicPageEntity> {
    return this.repository.update(payload);
  }
}
