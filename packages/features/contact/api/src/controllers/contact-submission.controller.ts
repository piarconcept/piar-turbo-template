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
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiQuery,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { PaginatedResult } from '@piar/domain-dynamic-form';
import type { ContactSubmissionEntity } from '@piar/domain-models';
import { AdminGuard, JwtAuthGuard, readListQuery } from '@piar/infra-backend-common-security';
import {
  DeleteContactSubmissionUseCase,
  GetContactSubmissionUseCase,
  ListContactSubmissionsUseCase,
  UpdateContactSubmissionUseCase,
} from '../use-cases';
import { UpdateContactSubmissionDto, ContactResponseDto, ContactListResponseDto } from '../dto';

@ApiBearerAuth('JWT-auth')
@ApiTags('Contact Submissions')
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('contact-submissions')
export class ContactSubmissionController {
  constructor(
    @Inject(ListContactSubmissionsUseCase)
    private readonly listContactSubmissionsUseCase: ListContactSubmissionsUseCase,
    @Inject(GetContactSubmissionUseCase)
    private readonly getContactSubmissionUseCase: GetContactSubmissionUseCase,
    @Inject(DeleteContactSubmissionUseCase)
    private readonly deleteContactSubmissionUseCase: DeleteContactSubmissionUseCase,
    @Inject(UpdateContactSubmissionUseCase)
    private readonly updateContactSubmissionUseCase: UpdateContactSubmissionUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List contact submissions' })
  @ApiResponse({
    status: 200,
    type: ContactListResponseDto,
    description: 'Contact submissions list (paginated)',
  })
  @ApiQuery({ name: 'page', type: Number, required: false })
  @ApiQuery({ name: 'limit', type: Number, required: false })
  @ApiQuery({ name: 'sortKey', type: String, required: false })
  @ApiQuery({ name: 'sortDirection', enum: ['asc', 'desc'], required: false })
  @ApiQuery({ name: 'searchQuery', type: String, required: false })
  @ApiQuery({ name: 'filters', type: String, required: false })
  async list(
    @Query() raw: Record<string, unknown>,
  ): Promise<PaginatedResult<ContactSubmissionEntity>> {
    const query = readListQuery(raw, {
      sortKeys: ['createdAt', 'email', 'name', 'source', 'status', 'updatedAt'],
      filters: {
        consent: 'boolean',
        locale: 'string',
        source: 'string',
        status: ['new', 'archived'],
      },
    });
    return this.listContactSubmissionsUseCase.execute(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contact submission by ID' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 200, type: ContactResponseDto, description: 'Contact submission found' })
  @ApiResponse({ status: 404, description: 'Contact submission not found' })
  async getById(@Param('id', ParseUUIDPipe) id: string): Promise<ContactSubmissionEntity> {
    return this.getContactSubmissionUseCase.execute(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update contact submission' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 200, type: ContactResponseDto, description: 'Contact submission updated' })
  @ApiResponse({ status: 404, description: 'Contact submission not found' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() payload: UpdateContactSubmissionDto,
  ): Promise<ContactSubmissionEntity> {
    return this.updateContactSubmissionUseCase.execute({ id, ...payload });
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete contact submission' })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiResponse({ status: 204, description: 'Contact submission deleted' })
  @ApiResponse({ status: 404, description: 'Contact submission not found' })
  async delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    await this.deleteContactSubmissionUseCase.execute(id);
  }
}
