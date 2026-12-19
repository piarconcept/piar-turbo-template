import type {
  RefreshSessionResponse,
  IAuthRepository,
  RefreshSessionRequest,
} from '@piar/auth-configuration';

export interface RefreshSessionUseCase {
  execute(payload: RefreshSessionRequest): Promise<RefreshSessionResponse>;
}

export const RefreshSessionUseCase = Symbol('RefreshSessionUseCase');

export class RefreshSessionUseCaseExecuter implements RefreshSessionUseCase {
  constructor(private readonly repository: IAuthRepository) {}

  async execute(payload: RefreshSessionRequest): Promise<RefreshSessionResponse> {
    return this.repository.refresh(payload);
  }
}
