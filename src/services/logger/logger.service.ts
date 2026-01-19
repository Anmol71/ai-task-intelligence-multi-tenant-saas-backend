import {
  Injectable,
  LoggerService as NestLoggerService,
  Scope,
} from '@nestjs/common';
import { createLogger, format, Logger, transports } from 'winston';

import { GlobalConfigService } from '@/config/global-config.service';
import { correlationIdStore } from '@/middlewares/correlation-id-context.middleware';

const clc = {
  bold: (text: string) => `\x1B[1m${text}\x1B[0m`,
  green: (text: string) => `\x1B[32m${text}\x1B[39m`,
  yellow: (text: string) => `\x1B[33m${text}\x1B[39m`,
  red: (text: string) => `\x1B[31m${text}\x1B[39m`,
  magentaBright: (text: string) => `\x1B[95m${text}\x1B[39m`,
  cyanBright: (text: string) => `\x1B[96m${text}\x1B[39m`,
};

const nestLikeColorScheme: Record<string, (text: string) => string> = {
  log: clc.green,
  info: clc.green,
  error: clc.red,
  warn: clc.yellow,
  debug: clc.magentaBright,
  verbose: clc.cyanBright,
};

type PrintFormatInfo = {
  appName?: string;
  caller?: string;
  context?: string;
  correlationId?: string;
  error?: Error | string;
  level: string;
  message: string;
  ms?: string;
  timestamp?: string;
};

@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService implements NestLoggerService {
  private rootLogger: Logger;
  private context?: string;

  constructor(private readonly globalConfigService: GlobalConfigService) {
    this.rootLogger = createLogger({
      transports: [
        new transports.Console({
          format: format.combine(
            format.timestamp({
              format: 'DD/MM/YYYY, HH:mm:ss A',
            }),
            format.ms(),
            format.printf(this.printFormat),
          ),
        }),
      ],
    });
  }

  setContext(context: string) {
    this.context = context;
  }

  log(message: string, metadata?: Record<string, unknown>) {
    const caller = this.getCaller(this.log.name);
    this.logger.info(message, { context: this.context, caller, ...metadata });
  }

  error(message: Error): void;
  error(
    message: string,
    error?: Error,
    metadata?: Record<string, unknown>,
  ): void;
  error(
    message: string | Error,
    error?: Error,
    metadata?: Record<string, unknown>,
  ) {
    const caller = this.getCaller(this.error.name);

    if (message instanceof Error) {
      this.logger.error(message.message, {
        context: this.context,
        caller,
        error: message,
        ...metadata,
      });
      return;
    }

    this.logger.error(message, {
      context: this.context,
      caller,
      error,
      ...metadata,
    });
  }

  warn(message: string, metadata?: Record<string, unknown>) {
    const caller = this.getCaller(this.warn.name);
    this.logger.warn(message, { context: this.context, caller, ...metadata });
  }

  debug(message: string, metadata?: Record<string, unknown>) {
    const caller = this.getCaller(this.debug.name);
    this.logger.debug(message, { context: this.context, caller, ...metadata });
  }

  verbose(message: string, metadata?: Record<string, unknown>) {
    const caller = this.getCaller(this.verbose.name);
    this.logger.verbose(message, {
      context: this.context,
      caller,
      ...metadata,
    });
  }

  private get logger(): Logger {
    const correlationStore = correlationIdStore.getStore();
    const globalConfig = this.globalConfigService.getGlobalConfig();

    return this.rootLogger.child({
      correlationId: correlationStore?.correlationId,
      appName: globalConfig.APP_NAME,
    });
  }

  private printFormat({
    appName,
    caller,
    context,
    correlationId,
    level,
    message,
    ms,
    timestamp,
    error,
    ...metadata
  }: PrintFormatInfo): string {
    const color =
      nestLikeColorScheme[level] || ((text: string): string => text);
    const yellow = clc.yellow;

    const base = [
      appName ? color(`[${appName}]`) + ' ' : '',
      color(String(process.pid)).padEnd(6) + ' ',
      color(' - '),
      'undefined' !== typeof timestamp ? `${timestamp} ` : '',
      `${color(level.toUpperCase().padStart(7))} `,
      'undefined' !== typeof context ? `${yellow('[' + context + ']')}` : '',
      'undefined' !== typeof caller
        ? `${yellow('[' + caller + ']')}` + ' '
        : '',
      'undefined' !== typeof correlationId
        ? `${color('[' + correlationId + ']')}`
        : '',
      'undefined' !== typeof message ? ` ${color(message)}` : '',
    ].join('');

    const parts: string[] = ['undefined' !== typeof ms ? ` ${yellow(ms)}` : ''];

    if ('undefined' !== typeof error) {
      parts.push(
        typeof error === 'string'
          ? ` ${error}`
          : ` ${color(error.stack ?? '')}`,
      );
    }
    if (metadata && Object.keys(metadata).length > 0) {
      parts.push(clc.cyanBright(JSON.stringify(metadata)));
    }

    return base + parts.join(' | ');
  }

  private getCaller(name: string) {
    if (!this.context) {
      // Get the caller only if context is set manually.
      // Otherwise return undefined.
      return undefined;
    }

    try {
      const stack = new Error().stack;

      if (!stack) {
        return undefined;
      }

      const stackList = stack.split('\n');

      const loggerServiceIndex = stackList.findIndex((s) =>
        s.includes(`at LoggerService.${name}`),
      );

      const caller = stackList[loggerServiceIndex + 1];
      const callerRegex = /at [\w.]+\.(\w+)/;

      const match = caller.match(callerRegex);
      if (match) {
        return match[1];
      }

      return caller.match(/at (\w+)/)?.[1];
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err: unknown) {
      return undefined;
    }
  }
}
