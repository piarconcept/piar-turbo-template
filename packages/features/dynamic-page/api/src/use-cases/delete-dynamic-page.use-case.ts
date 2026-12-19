import type { IDynamicPageRepository } from '@piar/dynamic-page-configuration';

export interface DeleteDynamicPageUseCase {
  execute(id: string): Promise<void>;
}

export const DeleteDynamicPageUseCase = Symbol('DeleteDynamicPageUseCase');

export class DeleteDynamicPageUseCaseExecuter implements DeleteDynamicPageUseCase {
  constructor(private readonly repository: IDynamicPageRepository) {}

  async execute(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
