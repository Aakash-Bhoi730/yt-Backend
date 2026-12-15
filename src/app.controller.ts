import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  /** Public (see PUBLIC_ROUTES), for uptime checks */
  @Get('health')
  health() {
    return { data: { status: 'ok' } };
  }
}
