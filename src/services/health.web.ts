/** The web preview has no Apple Health. These stand-ins keep the same shape as the phone version. */

export const connectHealth = async (): Promise<boolean> => false;

export const logMindfulMinutes = async (_minutes: number, _endedAt?: Date): Promise<void> => undefined;
