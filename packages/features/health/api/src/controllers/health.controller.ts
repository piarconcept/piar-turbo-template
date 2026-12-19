import { Controller, Get, Inject, Res } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiServiceUnavailableResponse,
} from '@nestjs/swagger';
import type { HealthCheck, HealthStatus } from '@piar/health-configuration';
import { GetDetailedHealthUseCase, GetHealthUseCase } from '../use-cases';

class HealthCheckDto implements HealthCheck {
  @ApiProperty({ type: String }) name!: string;
  @ApiProperty({ enum: ['ok', 'error'] }) status!: HealthCheck['status'];
}

class HealthResponseDto implements HealthStatus {
  @ApiProperty({ enum: ['ok', 'degraded', 'error'] }) status!: HealthStatus['status'];
  @ApiProperty({ type: String, format: 'date-time' }) timestamp!: string;
  @ApiProperty({ type: String }) service!: string;
  @ApiPropertyOptional({ type: [HealthCheckDto] }) checks?: HealthCheckDto[];
}

@Controller('health')
export class HealthController {
  constructor(
    @Inject(GetHealthUseCase) private readonly getHealthUseCase: GetHealthUseCase,
    @Inject(GetDetailedHealthUseCase)
    private readonly getDetailedHealthUseCase: GetDetailedHealthUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Check process liveness' })
  @ApiOkResponse({ type: HealthResponseDto })
  getHealth(): Promise<HealthStatus> {
    return this.getHealthUseCase.execute();
  }

  @Get('detailed')
  @ApiOperation({ summary: 'Check readiness to serve database requests' })
  @ApiOkResponse({ type: HealthResponseDto })
  @ApiServiceUnavailableResponse({ type: HealthResponseDto })
  async getDetailedHealth(
    @Res({ passthrough: true }) response: { status(code: number): unknown },
  ): Promise<HealthStatus> {
    const result = await this.getDetailedHealthUseCase.execute();
    if (result.status !== 'ok') response.status(503);
    return result;
  }
}
