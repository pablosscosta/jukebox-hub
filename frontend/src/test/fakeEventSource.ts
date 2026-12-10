// jsdom has no EventSource. This stand-in records the streams the app opens, so a test can play the
// API's part and send a notice (see emitPartyEvent in test/utils).
export class FakeEventSource {
  static readonly CLOSED = 2;
  static instances: FakeEventSource[] = [];

  readonly url: string;
  closed = false;
  readyState = 1;
  private listeners = new Map<string, (() => void)[]>();

  constructor(url: string) {
    this.url = url;
    FakeEventSource.instances.push(this);
  }

  static reset() {
    FakeEventSource.instances = [];
  }

  addEventListener(type: string, listener: () => void) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }

  close() {
    this.closed = true;
    this.readyState = FakeEventSource.CLOSED;
  }

  // What a browser does when the server answers the stream with an error status (e.g. 503): it
  // gives up for good and fires "error" with readyState CLOSED.
  refuse() {
    this.closed = true;
    this.readyState = FakeEventSource.CLOSED;
    this.listeners.get('error')?.forEach((listener) => {
      listener();
    });
  }

  emit(type: string) {
    if (this.closed) return;
    this.listeners.get(type)?.forEach((listener) => {
      listener();
    });
  }
}
