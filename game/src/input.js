// Gobble Dash — keyboard and mouse input. Jump, slide and hide are edge
// triggered (one press, one action); pause, mute and restart are keys too.
export class Input {
  constructor(canvas) {
    this.jumpQueued = false;
    this.slideQueued = false;
    this.hideQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    this.keys = new Set();
    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      this.keys.add(event.code);
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpQueued = true;
        this.startQueued = true;
        event.preventDefault();
      }
      if (event.code === 'ArrowDown' || event.code === 'KeyS') {
        this.slideQueued = true;
        this.hideQueued = true;
        event.preventDefault();
      }
      if (event.code === 'KeyH') this.hideQueued = true;
      if (event.code === 'KeyR') this.restartQueued = true;
      if (event.code === 'KeyP') this.pauseQueued = true;
      if (event.code === 'KeyM') this.muteQueued = true;
      if (event.code === 'Enter') {
        this.startQueued = true;
        this.restartQueued = true;
      }
    });
    window.addEventListener('keyup', (event) => this.keys.delete(event.code));
    canvas.addEventListener('pointerdown', (event) => {
      // Click low on the screen to slide, anywhere else to jump.
      const rect = canvas.getBoundingClientRect();
      const y = (event.clientY - rect.top) * (canvas.height / rect.height);
      if (y > canvas.height * 0.72) {
        this.slideQueued = true;
        this.hideQueued = true;
      } else {
        this.jumpQueued = true;
      }
      this.startQueued = true;
      this.restartQueued = true;
    });
  }

  /** Take every queued action once, then clear the queue. */
  take() {
    const taken = {
      jump: this.jumpQueued,
      slide: this.slideQueued,
      hide: this.hideQueued,
      start: this.startQueued,
      restart: this.restartQueued,
      pause: this.pauseQueued,
      mute: this.muteQueued,
    };
    this.jumpQueued = false;
    this.slideQueued = false;
    this.hideQueued = false;
    this.startQueued = false;
    this.restartQueued = false;
    this.pauseQueued = false;
    this.muteQueued = false;
    return taken;
  }
}
