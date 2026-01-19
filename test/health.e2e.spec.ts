import {
  createTestAppFrom,
  createTestingModule,
} from '@/__tests__/__fixtures__/app.mocks';
import { INestApplication } from '@nestjs/common';
import { TestingModuleBuilder } from '@nestjs/testing';
import request from 'supertest';

describe('HealthController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const module: TestingModuleBuilder = createTestingModule();
    app = await createTestAppFrom(module);
  });

  afterAll(async () => {
    await app.close();
  });

  it('/health (Health)', () => {
    return request(app.getHttpServer())
      .get('/health')
      .set({ 'X-Api-Key': 'test-api-key' })
      .expect(200);
  });
});
