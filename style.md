This file defines the general guidelines for project structure and development.

# Project Structure Guidelines

## Structure

- src:
    - config (stores global/general configs for the project)
    - database
        - config (self-contained module to read specific DB configs) 
        - models 
            - auditable (reusable base models for auditing)
            - {model-name}.model.ts
        - repositories
            - `__fixtures__` (shared fixtures for use across multiple repository tests)
            - base.repository.ts
            - {model-name}
                - `__tests__`
                - types (specific output query types or input types for repository operations)
                    - {type-name}.types.ts
                - {model-name}.repository.ts
        - database.module.ts
    - decorators
        - {decorator-name}.decorator.ts
    - filters
        - {filter-name}
            - {filter-name}.filter.ts
            - {filter-name}.module.ts
    - lib (directory for small reusable code)
        - parsers
        - transformers
        - constants.ts
    - middlewares
        - {middleware-name}.middleware.ts 
    - services (connectors, complex services, business logic, API integrations, etc.)
        - {service-name}
            - `__tests__`
            - config (if needed)
            - types (if needed)
            - enums
            - {service-name}.module.ts
            - {service-name}.service.ts 
    - routes
        - {version}
            - {entity}
                - `__tests__`
                - dto (input/output DTOs for the related entity)
                - {entity}.controller.ts
                - {entity}.module.ts
                - {entity}.service.ts
        
## Rules

### Naming Conventions

- All files and directories must use `kebab-case` (e.g., `/otp-code`, `/file-handler`).
- Files should include descriptive semantic suffixes like `module`, `service`, `types`, `controller`.
    - Examples:
        - auth.service.ts
        - query.types.ts
        - user.controller.ts
- Models and repositories should use *singular* names (both filename and class name), e.g., `user.model.ts` and `user.repository.ts`. At minimum, repository names must match their model name.
- Test files must use the `.spec.ts` suffix (otherwise tests will not run).

### Services/Modules

- A service is any code that performs a specific task. This could include reusable business logic, third-party integrations, or generic services (e.g., encryption, hashing, AWS services).
- All services (not just those in `/services`) must be written as self-contained modules, exported by a `{service}.module.ts` file.
- Types, enums, tests, and non-reusable code must be defined inside the service’s scope.  
    - Example: `services/{example-service}/types/example.types.ts`
- If a service requires environment configuration, define the config inside the service itself (see the Config section for details).
- Complex queries or custom insert/update logic are not allowed in services. These must be defined in the `repository` layer.

### Config

- Each config should be a provider (https://docs.nestjs.com/providers).  
    - This ensures clients can add config providers, access fields type-safely, and avoid magic strings.  
    - Providers are easier to mock in tests (replace the whole object per test suite).  
- Each config should be read into a class (configs must not be read using magic strings).  
- Config classes must be type-safe (validated).  
- Provide defaults for test environments if needed.  

### Testing

- Use `createTestingModule` and `createTestingAppFrom` mocks from the global `__tests__` directory.  
    - This ensures your local `.env` file will not be read during testing.  
        - Prevents unintended calls to third-party services.  
        - Ensures proper use of `test_db`.  
        - Provides 1:1 parity with CI (tests don’t depend on developer-specific configurations).  
- For `repository` tests, do not mock the DB layer. Repository methods must be tested against a real database to ensure queries filter/query data properly and parse results correctly.  
- Mocking third-party calls (HTTP calls, libraries, SDKs, etc.) is allowed.  
- HTTP calls should be mocked at the lowest possible level in the service that implements them.  
    - Example: use `nock` to intercept and return specific responses/status codes.  
- Use fixtures to setup input/output test data.  
    - Fixtures are simple objects.  
    - Store fixtures in the `__fixtures__` directory.  
    - Files must use the `.fixtures.ts` suffix.  
- Mocks are functions/classes that replace original implementations.  
    - Store mocks in the `__fixtures__` directory.  
    - Files must use the `.mocks.ts` suffix.  

### Routes

- Follow the versioning system (`v{version-number}`).  
- The directory structure must be nested to match the actual URL structure (entities).  
    - Example: for the `invoice` entity, create `routes/v1/invoice`.  
      Resulting URLs: `[HTTP VERB] /api/v1/invoice`  
- Each entity/route handler must be a module (see folder structure reference).  
- Non-reusable business/orchestration logic must go into `.service.ts` files.  
- `.controller.ts` files should only handle:  
    - Data parsing (path params, query params, headers, etc.)  
    - Final error handling  
- HTTP routes must follow best practices:  
    - https://github.com/saifaustcse/api-best-practices  
    - Use camelCase for all keys  

### Error Handling and Logging

- Always use the `LoggerService` provided with this boilerplate.  
- Set the context in the constructor of any service using the logging service:  
    ```typescript
    constructor(private readonly loggerService: LoggerService) {
        this.loggerService.setContext(ClassName.name);
    }
    ```
- Controllers do not need try/catch blocks. A custom `ApiExceptionFilter` handles and logs unhandled errors gracefully.  
- `ApiExceptionFilter` automatically logs unhandled errors (HTTP errors are not logged).  
- Services inside the `routes` directory are expected to handle known errors or validations. These should throw `HttpException` and log accordingly:  
    ```typescript
    if (!passwordMatch) {
        // log if needed
        this.logger.warn('Password did not match', {
            userId,
        });
        throw new UnauthorizedException();
    }
    ```

    ```typescript
    // .service.ts file
    try {
        // code that might throw an error that we know we can handle
    } (e: unknown) {
        this.logger.error(e);
        throw new InternalServerErrorException('x service failed, please try again')
    }
    ```

### transactions

- create a transaction if an operation needs to update multiple entities
- create a transaction if you need will update an entity but you need to read data first (to avoid dirty reads and concurrency issues)
- if possible try to not do heavy computation inside transactions
- use managed transactions (https://sequelize.org/docs/v6/other-topics/transactions/#managed-transactions) 
