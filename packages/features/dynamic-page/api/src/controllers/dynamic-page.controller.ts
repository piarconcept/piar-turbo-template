import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  ParseUUIDPipe,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { PaginatedResult } from '@piar/domain-dynamic-form';
import type { DynamicPageEntity } from '@piar/domain-models';
import { AdminGuard, JwtAuthGuard, readListQuery } from '@piar/infra-backend-common-security';
import {
  CreateDynamicPageUseCase,
  DeleteDynamicPageUseCase,
  GetDynamicPageByCodeUseCase,
  GetDynamicPageBySlugUseCase,
  GetDynamicPageUseCase,
  ListDynamicPagesUseCase,
  UpdateDynamicPageUseCase,
} from '../use-cases';
import {
  CreateDynamicPageDto,
  UpdateDynamicPageDto,
  DynamicPageResponseDto,
  DynamicPageListResponseDto,
} from '../dto';

@ApiBearerAuth('JWT-auth')
@ApiTags('Dynamic Pages')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('dynamic-pages')
export class DynamicPageController {
  constructor(
    @Inject(ListDynamicPagesUseCase)
    private readonly listDynamicPagesUseCase: ListDynamicPagesUseCase,
    @Inject(GetDynamicPageUseCase)
    private readonly getDynamicPageUseCase: GetDynamicPageUseCase,
    @Inject(GetDynamicPageByCodeUseCase)
    private readonly getDynamicPageByCodeUseCase: GetDynamicPageByCodeUseCase,
    @Inject(GetDynamicPageBySlugUseCase)
    private readonly getDynamicPageBySlugUseCase: GetDynamicPageBySlugUseCase,
    @Inject(CreateDynamicPageUseCase)
    private readonly createDynamicPageUseCase: CreateDynamicPageUseCase,
    @Inject(UpdateDynamicPageUseCase)
    private readonly updateDynamicPageUseCase: UpdateDynamicPageUseCase,
    @Inject(DeleteDynamicPageUseCase)
    private readonly deleteDynamicPageUseCase: DeleteDynamicPageUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List dynamic pages' })
  @ApiResponse({
    status: 200,
    type: DynamicPageListResponseDto,
    description: 'Dynamic page list (paginated)',
  })
  @ApiQuery({ name: 'page', type: Number, required: false })
  @ApiQuery({ name: 'limit', type: Number, required: false })
  @ApiQuery({ name: 'sortKey', type: String, required: false })
  @ApiQuery({ name: 'sortDirection', enum: ['asc', 'desc'], required: false })
  @ApiQuery({ name: 'searchQuery', type: String, required: false })
  @ApiQuery({ name: 'filters', type: String, required: false })
  async list(@Query() raw: Record<string, unknown>): Promise<PaginatedResult<DynamicPageEntity>> {
    const query = readListQuery(raw, {
      sortKeys: [
        'createdAt',
        'isActive',
        'pageCode',
        'showOnPublicWeb',
        'slug',
        'status',
        'updatedAt',
        'webPriority',
      ],
      filters: {
        isActive: 'boolean',
        showOnPublicWeb: 'boolean',
        status: ['draft', 'published', 'archived'],
      },
    });
    return this.listDynamicPagesUseCase.execute(query);
  }

  @Get('code/:pageCode')
  @ApiOperation({ summary: 'Get dynamic page by code' })
  @ApiParam({ name: 'pageCode', type: String })
  @ApiResponse({ status: 200, type: DynamicPageResponseDto, description: 'Dynamic page found' })
  @ApiResponse({ status: 404, description: 'Dynamic page not found' })
  async getByCode(@Param('pageCode') pageCode: string): Promise<DynamicPageEntity> {
    return this.getDynamicPageByCodeUseCase.execute(pageCode);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Get dynamic page by slug' })
  @ApiParam({ name: 'slug', type: String })
  @ApiResponse({ status: 200, type: DynamicPageResponseDto, description: 'Dynamic page found' })
  @ApiResponse({ status: 404, description: 'Dynamic page not found' })
  async getBySlug(@Param('slug') slug: string): Promise<DynamicPageEntity> {
    return this.getDynamicPageBySlugUseCase.execute(slug);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get dynamic page by ID' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 200, type: DynamicPageResponseDto, description: 'Dynamic page found' })
  @ApiResponse({ status: 404, description: 'Dynamic page not found' })
  async getById(@Param('id', ParseUUIDPipe) id: string): Promise<DynamicPageEntity> {
    return this.getDynamicPageUseCase.execute(id);
  }

  @Post()
  @ApiOperation({ summary: 'Create dynamic page' })
  @ApiBody({ type: CreateDynamicPageDto })
  @ApiResponse({ status: 201, type: DynamicPageResponseDto, description: 'Dynamic page created' })
  async create(@Body() payload: CreateDynamicPageDto): Promise<DynamicPageEntity> {
    return this.createDynamicPageUseCase.execute(payload);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update dynamic page' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiBody({ type: UpdateDynamicPageDto })
  @ApiResponse({ status: 200, type: DynamicPageResponseDto, description: 'Dynamic page updated' })
  @ApiResponse({ status: 404, description: 'Dynamic page not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() payload: UpdateDynamicPageDto,
  ): Promise<DynamicPageEntity> {
    return this.updateDynamicPageUseCase.execute({ id, ...payload });
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete dynamic page' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Dynamic page deleted' })
  @ApiResponse({ status: 404, description: 'Dynamic page not found' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteDynamicPageUseCase.execute(id);
  }
}
