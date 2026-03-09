export class WaterTimer {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private totalSeconds: number = 0;
  private secondsLeft: number = 0;

  onTick: (secondsLeft: number) => void = () => {};
  onComplete: () => void = () => {};

  start(minutes: number): void {
    this.stop();
    this.totalSeconds = Math.round(minutes * 60);
    this.secondsLeft = this.totalSeconds;

    this.intervalId = setInterval(() => {
      this.secondsLeft -= 1;

      if (this.secondsLeft <= 0) {
        this.secondsLeft = 0;
        clearInterval(this.intervalId!);
        this.intervalId = null;
        this.onTick(0);
        this.onComplete();
      } else {
        this.onTick(this.secondsLeft);
      }
    }, 1000);
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.secondsLeft = this.totalSeconds;
  }

  getProgress(): number {
    if (this.totalSeconds === 0) return 0;
    return (this.totalSeconds - this.secondsLeft) / this.totalSeconds;
  }

  getTimeLeft(): number {
    return this.secondsLeft;
  }

  isRunning(): boolean {
    return this.intervalId !== null;
  }
}
