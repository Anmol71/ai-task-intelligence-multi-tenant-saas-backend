import { Provider } from '@nestjs/common';
import { EmailConfigOptions } from './email.config';

export const EmailConfigProvider: Provider = {
  provide: EmailConfigOptions,
  useValue: EmailConfigOptions.configure(),
};
