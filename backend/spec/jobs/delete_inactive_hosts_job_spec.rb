require "rails_helper"

RSpec.describe DeleteInactiveHostsJob do
  # A host last updated (logged in or renewed the Spotify token) at the given time.
  def host_last_seen(time)
    travel_to(time) { create(:host) }
  end

  it "deletes hosts that haven't used the Jukebox Hub for more than 6 months, with their data" do
    gone = host_last_seen(7.months.ago)
    HostToken.issue!(host: gone, kind: :access)
    create(:party, host: gone, status: :ended)

    described_class.perform_now

    expect(Host.exists?(gone.id)).to be(false)
    expect(Party.where(host_id: gone.id)).to be_empty
  end

  it "keeps hosts that used it recently" do
    recent = host_last_seen(5.months.ago)

    described_class.perform_now

    expect(Host.exists?(recent.id)).to be(true)
  end

  it "keeps a host whose party is still open" do
    host = host_last_seen(7.months.ago)
    create(:party, host:)

    described_class.perform_now

    expect(Host.exists?(host.id)).to be(true)
  end

  it "deletes the Jukebox Hub tokens that already expired" do
    host = create(:host)
    expired = HostToken.issue!(host:, kind: :access)
    travel 8.days do
      HostToken.issue!(host:, kind: :access)
      described_class.perform_now
    end

    expect(host.host_tokens.count).to eq(1)
    expect(HostToken.find_active(expired, kind: :access)).to be_nil
  end
end
