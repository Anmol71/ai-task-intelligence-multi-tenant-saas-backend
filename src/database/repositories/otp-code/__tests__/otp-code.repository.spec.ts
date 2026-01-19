import { createTestingModule } from '@/__tests__/__fixtures__/app.mocks';
import { TestingModule } from '@nestjs/testing';
import { v4 } from 'uuid';
import { OtpCodeRepository } from '../otp-code.repository';
import { UserRepository } from '../../users/user.repository';

describe('UserRepository', () => {
  let app: TestingModule;
  let userRepository: UserRepository;
  let otpRepository: OtpCodeRepository;

  beforeAll(async () => {
    app = await createTestingModule().compile();
    otpRepository = app.get(OtpCodeRepository);
    userRepository = app.get(UserRepository);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('markAsVerified', () => {
    it('should mark the otp code as verified', async () => {
      const user = {
        email: `${v4()}@test.com`,
        firstName: 'firstName',
        lastName: 'lastName',
        passwordHash: v4(),
      };

      const insertedUser = await userRepository.create(user);
      const insertedOtpCode = await otpRepository.create({
        code: v4().slice(0, 6),
        userId: insertedUser.id,
        expiresAt: new Date(),
      });
      const verifiedAt = new Date();
      const result = await otpRepository.markAsVerified({
        code: insertedOtpCode.code,
        verifiedAt,
      });

      const updatedOtpCode = await otpRepository.findOne({
        code: insertedOtpCode.code,
      });

      expect(result).toBe(1);
      expect(updatedOtpCode?.verifiedAt?.toString()).toBe(
        verifiedAt.toString(),
      );
    });

    it('should return 0 if the otp code is not found', async () => {
      const result = await otpRepository.markAsVerified({
        code: v4(),
        verifiedAt: new Date(),
      });

      expect(result).toBe(0);
    });
  });

  describe('findOneVerified', () => {
    it('should return the verified otp code', async () => {
      const user = {
        email: `${v4()}@test.com`,
        firstName: 'firstName',
        lastName: 'lastName',
        passwordHash: v4(),
      };

      const insertedUser = await userRepository.create(user);
      const insertedOtpCode = await otpRepository.create({
        code: v4().slice(0, 6),
        userId: insertedUser.id,
        expiresAt: new Date(),
      });
      await otpRepository.markAsVerified({
        code: insertedOtpCode.code,
        verifiedAt: new Date(),
      });

      const result = await otpRepository.findOneVerified({
        code: insertedOtpCode.code,
        userId: insertedUser.id,
      });

      expect(result?.code).toBe(insertedOtpCode.code);
    });

    it('should return null if the otp code is not verified for the specified user', async () => {
      const user = {
        email: `${v4()}@test.com`,
        firstName: 'firstName',
        lastName: 'lastName',
        passwordHash: v4(),
      };

      const insertedUser = await userRepository.create(user);
      const insertedOtpCode = await otpRepository.create({
        code: v4().slice(0, 6),
        userId: insertedUser.id,
        expiresAt: new Date(),
      });

      const result = await otpRepository.findOneVerified({
        code: insertedOtpCode.code,
        userId: insertedUser.id,
      });

      expect(result).toBeNull();
    });

    it('should return null if the otp code is not found', async () => {
      const result = await otpRepository.findOneVerified({
        code: v4(),
        userId: v4(),
      });

      expect(result).toBeNull();
    });
  });
});
