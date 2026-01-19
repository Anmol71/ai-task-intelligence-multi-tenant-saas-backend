import { Provider } from '@nestjs/common';
import { OtpConfigOptions } from './otp.config';

export const OtpConfigProvider: Provider = {
  provide: OtpConfigOptions,
  useValue: OtpConfigOptions.configure(),
};
