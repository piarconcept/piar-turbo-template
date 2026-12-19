import { Controller, Get, Inject, Param } from '@nestjs/common';
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { GetPublicDynamicPageBySlugUseCase, type PublicPage } from '../use-cases';
import { PublicPageResponseDto } from '../dto';

@ApiTags('Public Dynamic Pages')
@Controller('dynamic-pages')
export class WebDynamicPageController {
  constructor(
    @Inject(GetPublicDynamicPageBySlugUseCase)
    private readonly getPublicPage: GetPublicDynamicPageBySlugUseCase,
  ) {}

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Read a published, active page visible on the public web' })
  @ApiParam({ name: 'slug', type: String })
  @ApiOkResponse({ type: PublicPageResponseDto })
  @ApiNotFoundResponse({ description: 'Page not available' })
  getBySlug(@Param('slug') slug: string): Promise<PublicPage> {
    return this.getPublicPage.execute(slug);
  }
}
