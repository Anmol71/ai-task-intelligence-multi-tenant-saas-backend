import { Module } from '@nestjs/common';
import { SequelizeModule } from '@nestjs/sequelize';

import { Environment } from '@/config/enums/environment.enum';

import { SequelizeConfigModule } from './config/sequelize-config.module';
import { SequelizeConfigProvider } from './config/sequelize-config.provider';
import { SequelizeConfigService } from './config/sequelize-config.service';
import { OtpCode } from './models/otp-code.model';
import { User } from './models/user.model';
import { OtpCodeRepository } from './repositories/otp-code/otp-code.repository';
import { UserRepository } from './repositories/users/user.repository';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [SequelizeConfigModule],
      inject: [SequelizeConfigService],
      useFactory: (sequelizeConfigService: SequelizeConfigService) => {
        const sequelizeConfig = sequelizeConfigService.getSequelizeConfig();
        const globalConfig = sequelizeConfigService.getGlobalConfig();

        return {
          dialect: sequelizeConfig.DATABASE_DIALECT,
          database: sequelizeConfig.DATABASE_NAME,
          host: sequelizeConfig.DATABASE_HOST,
          port: sequelizeConfig.DATABASE_PORT,
          username: sequelizeConfig.DATABASE_USERNAME,
          password: sequelizeConfig.DATABASE_PASSWORD,
          logging:
            globalConfig.NODE_ENV === Environment.Development
              ? console.log
              : false,
          autoLoadModels: true,
          synchronize: false,
          pool: {
            acquire: 10_000,
            max: 20,
            min: 1,
          },
        };
      },
    }),
    SequelizeModule.forFeature([User, OtpCode]),
  ],
  providers: [SequelizeConfigProvider, UserRepository, OtpCodeRepository],
  exports: [UserRepository, OtpCodeRepository],
})
export class DatabaseModule {}
