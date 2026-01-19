import { INestApplication } from '@nestjs/common';

import { LoggerService } from '../logger.service';
import {
  createTestAppFrom,
  createTestingModule,
} from '@/__tests__/__fixtures__/app.mocks';

describe('Logger', () => {
  let app: INestApplication;
  let loggerService: LoggerService;

  beforeAll(async () => {
    const module = createTestingModule();
    app = await createTestAppFrom(module);

    loggerService = await app.resolve(LoggerService);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('getCaller', () => {
    it('Should get caller correctly', () => {
      const getCallerSpy = jest.spyOn(
        loggerService as unknown as { getCaller: () => string },
        'getCaller',
      );

      function testy() {
        loggerService.setContext('TestContext');
        loggerService.log('Testing');
      }

      testy();

      expect(getCallerSpy).toHaveBeenCalled();
      expect(getCallerSpy).toHaveLastReturnedWith(testy.name);
    });
  });
});
