/* =========================================
   TIMER.JS
   Reusable countdown timer
========================================= */

export class CountdownTimer {
    constructor(seconds, onTick, onEnd) {
        this.initialSeconds = seconds;
        this.remainingSeconds = seconds;
        this.onTick = onTick;
        this.onEnd = onEnd;
        this.intervalId = null;
        this.isRunning = false;
    }

    start() {
        if (this.isRunning) return;

        this.isRunning = true;

        this.intervalId = setInterval(() => {
            this.remainingSeconds--;

            if (typeof this.onTick === "function") {
                this.onTick(this.remainingSeconds);
            }

            if (this.remainingSeconds <= 0) {
                this.stop();

                if (typeof this.onEnd === "function") {
                    this.onEnd();
                }
            }
        }, 1000);
    }

    stop() {
        clearInterval(this.intervalId);
        this.intervalId = null;
        this.isRunning = false;
    }

    reset(seconds = this.initialSeconds) {
        this.stop();
        this.initialSeconds = seconds;
        this.remainingSeconds = seconds;

        if (typeof this.onTick === "function") {
            this.onTick(this.remainingSeconds);
        }
    }

    getTimeLeft() {
        return this.remainingSeconds;
    }
}