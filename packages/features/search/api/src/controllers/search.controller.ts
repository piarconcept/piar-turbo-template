import { SearchQueryDto, SearchResponseDto } from './search.dto';
import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminGuard, JwtAuthGuard } from '@piar/infra-backend-common-security';
import type { BackofficeSearchResponse } from '@piar/search-configuration';
import {
  SearchBackofficeUseCase,
  type SearchBackofficeUseCase as SearchUseCase,
} from '../use-cases';

@ApiBearerAuth('JWT-auth')
@ApiTags('Search')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('search')
export class SearchController {
  constructor(
    @Inject(SearchBackofficeUseCase)
    private readonly searchBackofficeUseCase: SearchUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Search across backoffice collections' })
  @ApiResponse({ status: 200, type: SearchResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid search query' })
  @ApiResponse({ status: 500, description: 'Search unavailable' })
  async search(
    @Query() { q, locale, limitPerCollection }: SearchQueryDto,
  ): Promise<BackofficeSearchResponse> {
    return this.searchBackofficeUseCase.execute({
      query: q,
      locale,
      limitPerCollection: limitPerCollection ? Number(limitPerCollection) : undefined,
    });
  }
}
