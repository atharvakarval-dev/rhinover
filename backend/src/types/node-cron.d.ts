declare module 'node-cron' {
  export interface ScheduledTask {
    start(): void;
    stop(): void;
  }

  export interface ScheduleOptions {
    timezone?: string;
  }

  export function schedule(
    expression: string,
    callback: () => void | Promise<void>,
    options?: ScheduleOptions,
  ): ScheduledTask;
}
