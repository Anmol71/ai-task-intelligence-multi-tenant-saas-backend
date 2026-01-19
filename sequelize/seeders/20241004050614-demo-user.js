'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('users', [
      {
        email: 'john.doe@example.com',
        first_name: 'John',
        last_name: 'Doe',
        password_hash:
          '$2b$16$0FUlUgN9KxH.AVZnpSP50OnlNHJLaue4SXpGi1YGmg6Pg8xZEH372', // Raw password: DZ3F@69s%S3Z
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('users', null, {});
  },
};
