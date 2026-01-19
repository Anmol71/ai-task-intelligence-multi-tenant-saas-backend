# NestJs Boilerplate

## Overview

`NestJs Boilerplate` is a template designed to accelerate the development of RESTful APIs using NestJS. This boilerplate serves as a common starting point for development teams within the company, reducing the need to configure essential features from scratch. By providing a pre-configured base with common features, teams can focus on business-specific functionalities, reducing project setup time.

## Key Features

- [Versioning](#versioning)
- [Authentication/Authorization](#authenticationauthorization)
- [Database (Migrations, Seeds, and Models)](#database)
- [Email Module](#email-module)
- [CORS (optional)](#cors)
- [API Key](#api-key)
- [Documentation](#documentation)
- [Logger Module](#logger-module)
- [Testing](#test)

## Prerequisites

- **Node.js**: >= 22.17.1
- **PNPM**: 8.15.9

## Installation

Install this boilerplate with pnpm

```bash
  git clone git@github.com:paktolus/nestjs_boilerplate.git
  cd nestjs_boilerplate
  pnpm install
  pnpm start:dev
```

### Customization

- remove the `.git` folder
- rename the the folder from `nestjs_boilerplate` to your project name
- rename the project name in `package.json`
- update the api description on `src/main.ts`
- now you are ready to push this code to the dedicated repository of your project 🎉

    
## Versioning

This boilerplate provides support for API versioning, allowing the API to evolve over time without breaking existing clients. Versioning is configured in the `main.ts` file by setting a global prefix and enabling URI-based versioning. 

The default configuration is as follows:

```typescript
async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    app.setGlobalPrefix('api');

    app.enableVersioning({
        type: VersioningType.URI,
        defaultVersion: '1',
    });
}
```
In each controller, the specific version must be indicated. For example:

```typescript
@Controller({ path: 'users', version: '1' })
export class UsersController {}
```

## Authentication/Authorization

This boilerplate includes a robust authentication and authorization system to secure the API. It utilizes JSON Web Tokens (JWT) for user authentication, allowing users to log in and receive both an Access Token and a Refresh Token upon successful authentication.
Key Components:

- Login Endpoint: A dedicated endpoint allows users to authenticate by providing their username and password. The application validates the credentials against the database. If the validation is successful, the API generates an Access Token and a Refresh Token.
- Token Handling: The tokens are sent back to the client in the response headers as HTTP-only cookies. This approach enhances security by preventing client-side scripts from accessing the tokens.
- Authorization: For subsequent requests, users can be authorized by either sending the Access Token in the `Authorization` header (as a Bearer token) or by using the cookies set during login.

This feature ensures that the API is secure, allowing authenticated users to access protected resources while keeping the authentication tokens safe from potential attacks.

### Configuration
|           Variable Name           | Required/Optional |    Default    |               Description               |
|:---------------------------------:|:-----------------:|:-------------:|:---------------------------------------:|
| JWT_SECRET                        | Required          | N/A           | Secret key used to sign access tokens.  |
| JWT_EXPIRES_IN                    | Optional          | 15m           | Expiration time for access tokens.      |
| JWT_REFRESH_SECRET                | Required          | N/A           | Secret key used to sign refresh tokens. |
| JWT_REFRESH_EXPIRES_IN            | Optional          | 30d           | Expiration time for refresh tokens.     |
| AUTHORIZATION_REFRESH_COOKIE_NAME | Optional          | refresh_token | Refresh token cookie name.              |
| AUTHORIZATION_COOKIE_NAME         | Optional          | access_token  | Access Token cookie name.               |

## Database (Migrations, Seeds, and Models) using Sequelize

This boilerplate utilizes Sequelize for database interactions, providing a structured way to manage migrations, seeds, and models.

### Prerequisites:
1. Setup the DB related env variable, look at `.env.example` as the docker instances configurations will use your `.env` for setup
2. A running **PostgreSQL instance** is required. You can quickly set one up using the pre-configured Docker containers:

   ```bash
    docker compose up db -d      
   ```

   For testing:
   ```bash
    docker compose up test_db -d      
   ```

3. The database itself must exist. You can create it using Sequelize CLI with the following command:
   ```bash
    pnpm db:create
   ```
   or
   ```bash
    pnpm exec sequelize-cli db:create
    ```
   This will use the `DATABASE_NAME` environment variable to name the database.

### Key Components:

1. **Migrations**: Migrations are managed using Sequelize CLI, allowing for easy management of database schema changes. The following commands are available:
  - Generate a new migration:
     ```bash
     pnpm exec sequelize-cli migration:generate --name migration-example
     ```
   - Execute migrations:
     ```bash
     pnpm db:migrate
     ```
     or
     ```bash
     pnpm exec sequelize-cli db:migrate
     ```

2. **Seeds**: Seeds are managed using Sequelize CLI, allowing for easy management of database schema changes. The following commands are available:
   - You can generate a seed with:
     ```bash
     pnpm exec sequelize-cli seed:generate --name seed-example
     ```

   - And run all seeds using:
     ```bash
     pnpm sequelize-cli db:seed:all
     ```

3. **Models**: Models are defined as classes with decorators from the `sequelize-typescript` library. 

### Configuration
|   Variable Name   | Required/Optional | Default |              Description              |
|:-----------------:|:-----------------:|:-------:|:-------------------------------------:|
| DATABASE_DIALECT  | Required          | N/A     | Database dialect. Example `postgres`. |
| DATABASE_NAME     | Required          | N/A     | Database name.                        |
| DATABASE_HOST     | Required          | N/A     | Database host.                        |
| DATABASE_PORT     | Required          | N/A     | Database port.                        |
| DATABASE_USERNAME | Required          | N/A     | Database user name.                   |
| DATABASE_PASSWORD | Required          | N/A     | Database user password.               |

## Email Module

This feature implements email functionality using Nodemailer, allowing the application to send verification and notification emails.

### Key Components:

1. **Email Functionality**: The module is designed to send verification emails and notifications as needed. Currently, it is utilized in the password recovery flow, where an OTP (One-Time Password) is sent to the user when they request to recover their password.

2. **SMTP Server Configuration**: The module uses an SMTP server for sending emails. The specific SMTP server details must be configured to enable email sending.

### Configuration
|  Variable Name | Required/Optional | Default |                              Description                             |
|:--------------:|:-----------------:|:-------:|:--------------------------------------------------------------------:|
| EMAIL_HOST     | Required          | N/A     | SMTP server host.                                                    |
| EMAIL_PORT     | Required          | N/A     | SMTP port.                                                           |
| EMAIL_USERNAME | Required          | N/A     | SMTP user name.                                                      |
| EMAIL_PASSWORD | Required          | N/A     | SMTP user password.                                                  |
| EMAIL_SENDER   | Required          | N/A     | Sender email address. Example: `Boilerplate <boilerplate@email.com>` |

## CORS

This optional feature enables Cross-Origin Resource Sharing (CORS) for the application, allowing it to handle requests from different origins.

### Key Components:

1. **CORS Configuration**: CORS can be enabled or disabled based on project requirements. It allows the API to specify which domains are permitted to access its resources.

2. **Usage**: This feature is optional and can be tailored to the needs of the application, providing flexibility in managing cross-origin requests.

### Configuration
|     Variable Name    |         Required/Optional         | Default |                             Description                             |
|:--------------------:|:---------------------------------:|:-------:|:-------------------------------------------------------------------:|
| CORS_ENABLED         | Optional                          | `true`  | Enable or disable CORS.                                             |
| CORS_ALLOWED_ORIGINS | Required when `CORS_ENABLED=true` | N/A     | Hosts values. Example: `https://domain-a.com,https://domain-b.com`  |

## API Key

This feature implements API key authentication, allowing the application to secure its endpoints using multiple API keys.

### Key Components:

1. **Multiple API Keys**: The system supports the use of multiple API keys, enabling different clients or services to authenticate their requests independently.

2. **Authorization**: Each incoming request must include a valid API key, which is checked against the stored keys. Requests without a valid API key are denied access.

3. **Middleware Registration**: To enable the API key middleware, you must register the routes of each new controller in the `app.module.ts` file. For example:
   ```typescript
   @Module({
     imports: [...],
     providers: [...],
   })
   export class AppModule implements NestModule {
     configure(consumer: MiddlewareConsumer) {
       consumer
         .apply(ApiKeyMiddleware)
         // Note: Add the controllers you want to apply X-Api-Key middleware to.
         .forRoutes(AuthController, UsersController, OtherController);
     }
   }
   ```

### Configuration
|    Variable Name    | Required/Optional |   Default   |           Description          |
|:-------------------:|:-----------------:|:-----------:|:------------------------------:|
| API_KEY_VALUES      | Required          | N/A         | Comma separated API keys.      |
| API_KEY_HEADER_NAME | Optional          | `X-Api-Key` | Header name in user's request. |

## Documentation

This feature integrates Swagger for API documentation, providing a user-friendly interface to explore and test the API endpoints.

```http://localhost:{PORT}/api/v1/docs```

### Key Components:

1. **Automatic Documentation Generation**: Swagger automatically generates documentation for all available API endpoints based on decorators used in the controllers.

2. **Interactive API Explorer**: The Swagger UI allows developers to interact with the API directly from the documentation, making it easier to test endpoints and understand their functionality.

3. **Customizable**: The documentation can be customized to include detailed descriptions, examples, and response types for each endpoint, enhancing the developer experience.

## Logger Module

This feature implements logging functionality using the Winston library, allowing for robust logging across the application.

### Key Components:

1. **Winston Integration**: The logging module utilizes Winston, a versatile logging library, to capture and manage logs efficiently.

## Test

requisites:

1. The dedicated postgres instance needs to be running (the configuration for this db is independent of your `.env` to keep concerns separated, the db related configs are hardcoded for the `sequelize/config.js`, `src/database/config/sequelize.config.ts` and `.github/workflows/build.yml` files, in practice you should never had the need to modify this values)
```bash
docker compose up test_db -d
```

Note:
When running the tests the `database reset` practice it's followed, this means that the test db is dropped and created again so all testing data and migrations are ran, Why? this is to make tests repeatable between machines, this means that as you run this tests in local is how they will behave in CI (Where previous data does not exists), this forces devs to make their tests with proper setups and repeatable on each run and machine


```bash
# unit tests
$ pnpm test

# e2e tests
$ pnpm test:e2e

# test coverage
$ pnpm test:cov
```

## Configurations

####Global
| Variable Name | Required/Optional |       Default      |                                 Description                                |
|:-------------:|:-----------------:|:------------------:|:--------------------------------------------------------------------------:|
| NODE_ENV      | Required          | N/A                | The runtime environment. One of: `Development, Production, Test, Provision` |
| PORT          | Required          | 3000               | The app port.                                                              |
| APP_NAME      | Optional          | NestJS Boilerplate | The app name.                                                              |

### One Time Password
|  Variable Name | Required/Optional | Default |             Description             |
|:--------------:|:-----------------:|:-------:|:-----------------------------------:|
| OTP_EXPIRES_IN | Required          | N/A     | OTP expiration time. Example: `5m`. |

### Correlation ID
|        Variable Name       | Required/Optional |       Default      |           Description          |
|:--------------------------:|:-----------------:|:------------------:|:------------------------------:|
| CORRELATION_ID_HEADER_NAME | Optional          | `X-Correlation-Id` | Header name in user's request. |


## Authors

- [@anmol](https://github.com/anmol71)
