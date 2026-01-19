import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { LocalStrategyName } from '@/lib/constants';

@Injectable()
export class LocalAuthGuard extends AuthGuard(LocalStrategyName) {}
