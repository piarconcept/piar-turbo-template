import type { IContactSubmissionRepository } from '@piar/contact-configuration';

export interface DeleteContactSubmissionUseCase {
  execute(id: string): Promise<void>;
}

export const DeleteContactSubmissionUseCase = Symbol('DeleteContactSubmissionUseCase');

export class DeleteContactSubmissionUseCaseExecuter implements DeleteContactSubmissionUseCase {
  constructor(private readonly repository: IContactSubmissionRepository) {}

  async execute(id: string): Promise<void> {
    await this.repository.delete(id);
  }
}
