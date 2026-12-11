import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DemoVideo } from './DemoVideo';

function mockReducedMotion(matches: boolean) {
  const listeners: (() => void)[] = [];
  const query = {
    matches,
    addEventListener: (_: string, listener: () => void) => listeners.push(listener),
    removeEventListener: () => undefined,
  };
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => query),
  );
  return (next: boolean) => {
    query.matches = next;
    listeners.forEach((listener) => {
      listener();
    });
  };
}

// Lets a test say when the video enters or leaves the screen.
function mockIntersectionObserver() {
  let report: (visible: boolean) => void = () => {
    throw new Error('The video was never observed.');
  };
  class FakeObserver {
    constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
      report = (visible) => {
        callback([{ isIntersecting: visible }]);
      };
    }
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal('IntersectionObserver', FakeObserver);
  return (visible: boolean) => {
    report(visible);
  };
}

// play() and pause() are already stubbed in src/test/setup.ts; this gets those same spies.
function mediaSpies() {
  return {
    play: vi.spyOn(HTMLMediaElement.prototype, 'play'),
    pause: vi.spyOn(HTMLMediaElement.prototype, 'pause'),
  };
}

function renderVideo() {
  render(
    <DemoVideo
      name="demo"
      width={1606}
      height={1060}
      description="A demonstração"
      label="a demonstração"
    />,
  );
  return screen.getByLabelText<HTMLVideoElement>('A demonstração');
}

describe('DemoVideo', () => {
  it('waits until it is about to be seen, then plays muted and in a loop', () => {
    const { play, pause } = mediaSpies();
    mockReducedMotion(false);
    const setVisible = mockIntersectionObserver();

    const video = renderVideo();

    expect(video).toHaveAttribute('src', '/demo/demo.mp4');
    expect(video).toHaveAttribute('preload', 'none');
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(play).not.toHaveBeenCalled();

    setVisible(true);
    expect(play).toHaveBeenCalledOnce();

    setVisible(false);
    expect(pause).toHaveBeenCalledOnce();
  });

  it('can be paused with a button, and stays paused when scrolled back into view', async () => {
    const { play, pause } = mediaSpies();
    mockReducedMotion(false);
    const setVisible = mockIntersectionObserver();
    const video = renderVideo();
    setVisible(true);
    fireEvent.play(video);

    await userEvent.click(screen.getByRole('button', { name: 'Pausar a demonstração' }));
    fireEvent.pause(video);

    expect(pause).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Reproduzir a demonstração' })).toBeInTheDocument();
    setVisible(true);
    expect(play).toHaveBeenCalledOnce();
  });

  it('stays on the poster when the visitor asked to reduce motion, and plays on request', async () => {
    const { play } = mediaSpies();
    mockReducedMotion(true);
    mockIntersectionObserver();
    renderVideo();

    expect(play).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Reproduzir a demonstração' }));
    expect(play).toHaveBeenCalledOnce();
  });

  it('stops when the visitor turns on reduced motion with the page open', () => {
    const { pause } = mediaSpies();
    const changeReducedMotion = mockReducedMotion(false);
    mockIntersectionObserver();
    renderVideo();

    act(() => {
      changeReducedMotion(true);
    });

    expect(pause).toHaveBeenCalled();
  });

  it('starts right away in a browser without IntersectionObserver', () => {
    const { play } = mediaSpies();
    mockReducedMotion(false);
    vi.stubGlobal('IntersectionObserver', undefined);

    renderVideo();

    expect(play).toHaveBeenCalledOnce();
  });

  it('keeps offering to play when the browser refuses to start it', async () => {
    const { play } = mediaSpies();
    mockReducedMotion(false);
    vi.stubGlobal('IntersectionObserver', undefined);
    play.mockRejectedValue(new Error('NotAllowedError'));
    const info = vi.spyOn(console, 'info').mockImplementation(() => undefined);

    renderVideo();

    expect(screen.getByRole('button', { name: 'Reproduzir a demonstração' })).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(info).toHaveBeenCalled();
    });
  });
});
