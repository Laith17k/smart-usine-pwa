import { config } from '../config/env';

export enum LogLevel {
    ERROR = 'ERROR',
    WARN = 'WARN',
    INFO = 'INFO',
    DEBUG = 'DEBUG'
}

class Logger {
    private getTimestamp(): string {
        return new Date().toISOString();
    }

    private formatMessage(level: LogLevel, message: string, meta?: any): string {
        const timestamp = this.getTimestamp();
        const metaStr = meta ? `\n${JSON.stringify(meta, null, 2)}` : '';
        return `[${timestamp}] [${level}] ${message}${metaStr}`;
    }

    private log(level: LogLevel, message: string, meta?: any): void {
        const formatted = this.formatMessage(level, message, meta);

        switch (level) {
            case LogLevel.ERROR:
                console.error(formatted);
                break;
            case LogLevel.WARN:
                console.warn(formatted);
                break;
            case LogLevel.INFO:
                console.info(formatted);
                break;
            case LogLevel.DEBUG:
                if (config.env === 'development') {
                    console.debug(formatted);
                }
                break;
        }
    }

    error(message: string, meta?: any): void {
        this.log(LogLevel.ERROR, message, meta);
    }

    warn(message: string, meta?: any): void {
        this.log(LogLevel.WARN, message, meta);
    }

    info(message: string, meta?: any): void {
        this.log(LogLevel.INFO, message, meta);
    }

    debug(message: string, meta?: any): void {
        this.log(LogLevel.DEBUG, message, meta);
    }
}

export const logger = new Logger();
