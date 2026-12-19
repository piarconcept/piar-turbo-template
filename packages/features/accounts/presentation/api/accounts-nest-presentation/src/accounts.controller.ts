import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AdminGuard, JwtAuthGuard } from '@piar/infra-backend-common-security';
import {
  DeleteAccountUseCase,
  GetAccountUseCase,
  ListAccountsUseCase,
  UpdateAccountUseCase,
  type GetAccountResponse,
  type ListAccountsResponse,
  type UpdateAccountResponse,
} from '@piar/accounts-use-cases';
import { readAccountsQuery } from './accounts-query.serializer';
import { AccountResponseDto, ListAccountsResponseDto } from './dto/account-response.dto';
import { UpdateAccountDto } from './dto/update-account.dto';

@ApiBearerAuth('JWT-auth')
@ApiTags('Accounts')
@ApiResponse({ status: 401, description: 'Missing or invalid access token' })
@ApiResponse({ status: 403, description: 'Insufficient permissions or forbidden account action' })
@UseGuards(JwtAuthGuard, AdminGuard)
@Controller('accounts')
export class AccountsController {
  constructor(
    @Inject(ListAccountsUseCase) private readonly listAccounts: ListAccountsUseCase,
    @Inject(GetAccountUseCase) private readonly getAccount: GetAccountUseCase,
    @Inject(UpdateAccountUseCase) private readonly updateAccount: UpdateAccountUseCase,
    @Inject(DeleteAccountUseCase) private readonly deleteAccount: DeleteAccountUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List accounts' })
  @ApiResponse({ status: 400, description: 'Invalid search, filter or pagination parameters' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiQuery({ name: 'searchQuery', required: false, type: String })
  @ApiQuery({ name: 'sortKey', required: false, type: String })
  @ApiQuery({ name: 'sortDirection', required: false, enum: ['asc', 'desc'] })
  @ApiQuery({ name: 'filters', required: false, type: String, example: '{"role":"admin"}' })
  @ApiOkResponse({ type: ListAccountsResponseDto })
  list(@Query() query: Record<string, unknown>): Promise<ListAccountsResponse> {
    return this.listAccounts.execute(readAccountsQuery(query));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get account by ID' })
  @ApiResponse({ status: 400, description: 'Invalid account ID' })
  @ApiOkResponse({ type: AccountResponseDto })
  @ApiResponse({ status: 404, description: 'Account not found' })
  getById(@Param('id', ParseUUIDPipe) id: string): Promise<GetAccountResponse> {
    return this.getAccount.execute(id.toLowerCase());
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update account' })
  @ApiOkResponse({ type: AccountResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid profile payload' })
  @ApiResponse({ status: 404, description: 'Account not found' })
  @ApiResponse({ status: 409, description: 'Stale profile or duplicate account code or email' })
  @ApiResponse({ status: 422, description: 'The last administrator must retain access' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() payload: UpdateAccountDto,
  ): Promise<UpdateAccountResponse> {
    return this.updateAccount.execute({ id: id.toLowerCase(), payload });
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete account' })
  @ApiResponse({ status: 400, description: 'Invalid account ID' })
  @ApiNoContentResponse({ description: 'Account deleted' })
  @ApiResponse({ status: 404, description: 'Account not found' })
  @ApiResponse({ status: 422, description: 'Cannot delete the last administrator' })
  delete(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.deleteAccount.execute(id.toLowerCase());
  }
}
