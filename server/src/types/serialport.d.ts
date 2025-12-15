// Type definitions for optional serialport module
// This allows TypeScript to compile even when serialport is not installed

declare module 'serialport' {
    export class SerialPort {
        constructor(options: any);
        write(data: string): void;
        close(callback?: () => void): void;
        on(event: string, callback: (...args: any[]) => void): void;
        pipe(parser: any): any;
    }
}

declare module '@serialport/parser-readline' {
    export class ReadlineParser {
        constructor(options: any);
        on(event: string, callback: (...args: any[]) => void): void;
    }
}
