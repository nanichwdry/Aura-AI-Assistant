export class NewsPlayback {
  private segments: string[] = [];
  private cursor = 0;
  private revision = 0;
  private paused = false;
  load(segments: string[]) {
    this.segments = segments.filter(s => typeof s === 'string' && s.trim()).slice(0, 200);
    this.cursor = 0; this.paused = false; this.revision++;
    return this.current();
  }
  current() {
    return { index: this.cursor, total: this.segments.length, text: this.segments[this.cursor] || '', revision: this.revision, paused: this.paused };
  }
  complete(revision: number, index: number) {
    if (!this.paused && revision === this.revision && index === this.cursor && this.cursor < this.segments.length) this.cursor++;
    return this.current();
  }
  interrupt() { this.revision++; this.paused = true; return this.current(); }
  resume() { this.paused = false; return this.current(); }
  clear() { return this.load([]); }
}
