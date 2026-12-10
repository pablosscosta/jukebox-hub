require "rails_helper"

RSpec.describe CheckPlaybackJob do
  let(:party) { create(:party) }
  let!(:current) { create(:queue_item, :playing, participant: create(:participant, party:)) }
  let(:watch_key) { "item:#{current.id}" }

  before { stub_spotify_play }

  def check(key = watch_key, ending: false)
    described_class.perform_now(party.id, key, ending)
  end

  it "checks again a few seconds before the end while the song is still playing" do
    stub_spotify_playback(track_id: current.track_id, progress_ms: 60_000, duration_ms: 180_000)

    freeze_time do
      check

      expect(described_class).to have_been_enqueued.with(party.id, watch_key, false).at(115.seconds.from_now)
    end
  end

  it "checks right after the end when the song is about to finish" do
    stub_spotify_playback(track_id: current.track_id, progress_ms: 177_000, duration_ms: 180_000)

    freeze_time do
      check

      expect(described_class).to have_been_enqueued.with(party.id, watch_key, true).at(4.seconds.from_now)
    end
  end

  it "waits while the host has the song paused" do
    stub_spotify_playback(track_id: current.track_id, playing: false, progress_ms: 60_000)

    freeze_time do
      check

      expect(described_class).to have_been_enqueued.with(party.id, watch_key, false).at(30.seconds.from_now)
    end
  end

  it "moves the queue when the song finished" do
    stub_spotify_playback(track_id: current.track_id, playing: false, progress_ms: 0)

    check

    expect(current.reload).to be_played
  end

  it "does nothing when the party already moved on (e.g. the host skipped)" do
    current.played!

    check

    expect(a_request(:get, SpotifyHelpers::PLAYER_URL)).not_to have_been_made
  end

  it "does nothing once the party is over" do
    party.ended!

    check

    expect(a_request(:get, SpotifyHelpers::PLAYER_URL)).not_to have_been_made
  end

  context "when Spotify answers 429" do
    it "tries again after the time Spotify asked for" do
      stub_spotify_rate_limit(:get, SpotifyHelpers::PLAYER_URL, retry_after: 42)

      freeze_time do
        check

        expect(described_class).to have_been_enqueued.with(party.id, watch_key, false).at(42.seconds.from_now)
      end
    end

    it "waits the usual 15 s when Spotify doesn't say how long" do
      stub_spotify_rate_limit(:get, SpotifyHelpers::PLAYER_URL, retry_after: nil)

      freeze_time do
        check

        expect(described_class).to have_been_enqueued.at(15.seconds.from_now)
      end
    end

    it "doesn't try again when the app's quota ran out" do
      stub_spotify_rate_limit(:get, SpotifyHelpers::PLAYER_URL, retry_after: 3600, reason: "QUOTA_EXCEEDED")

      expect { check }.not_to raise_error
      expect(described_class).not_to have_been_enqueued
    end

    it "gives up after 4 attempts" do
      stub_spotify_rate_limit(:get, SpotifyHelpers::PLAYER_URL)
      job = described_class.new(party.id, watch_key, false)
      job.executions = 3

      expect { job.perform_now }.not_to raise_error
      expect(described_class).not_to have_been_enqueued
    end
  end

  it "still retries other Spotify failures (about 15 s later, with jitter)" do
    stub_request(:get, SpotifyHelpers::PLAYER_URL).to_return(status: 500, body: "")

    check

    expect(described_class).to have_been_enqueued.with(party.id, watch_key, false)
  end

  it "does nothing once the host disconnected and the party is gone" do
    party.host.destroy!

    expect { check }.not_to raise_error
    expect(a_request(:get, SpotifyHelpers::PLAYER_URL)).not_to have_been_made
  end
end
