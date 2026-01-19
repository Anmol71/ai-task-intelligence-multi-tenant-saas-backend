import { UserRepository } from '../user.repository';
import { createTestingModule } from '@/__tests__/__fixtures__/app.mocks';
import { TestingModule } from '@nestjs/testing';
import { v4 } from 'uuid';

describe('UserRepository', () => {
  let app: TestingModule;
  let repository: UserRepository;

  beforeAll(async () => {
    app = await createTestingModule().compile();
    repository = app.get(UserRepository);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('findOneByEmail', () => {
    it('returns the user matching the provided email', async () => {
      const user = {
        email: `${v4()}@test.com`,
        firstName: 'firstName',
        lastName: 'lastName',
        passwordHash: v4(),
      };

      await repository.create(user);
      const result = await repository.findOneByEmail(user.email);

      expect(result?.email).toBe(user.email);
    });

    it('should return null if not matching user is found', async () => {
      const user = {
        email: `${v4()}@test.com`,
        firstName: 'firstName',
        lastName: 'lastName',
        passwordHash: v4(),
      };
      await repository.create(user);

      const result = await repository.findOneByEmail(v4());
      expect(result).toBeNull();
    });
  });

  describe('changePassword', () => {
    it('updates the password hash for the provided user id', async () => {
      const user = {
        email: `${v4()}@test.com`,
        firstName: 'firstName',
        lastName: 'lastName',
        passwordHash: v4(),
      };

      const insertedUser = await repository.create(user);
      const newPasswordHash = v4();

      const result = await repository.changePassword(
        insertedUser.id,
        newPasswordHash,
      );
      const updatedUser = await repository.findOneById(insertedUser.id);

      expect(result).toBe(true);
      expect(updatedUser?.passwordHash).toBe(newPasswordHash);
    });
  });
});
