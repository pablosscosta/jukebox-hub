require "rails_helper"

RSpec.describe Hosts::Disconnect do
  let(:host) { create(:host) }
  let(:spotify) { Spotify::ApiClient.new(access_token: "host-access-token") }

  before { stub_spotify_pause }

  it "deletes the host and everything that belongs to them" do
    HostToken.issue!(host:, kind: :access)
    party = create(:party, host:)
    create(:queue_item, participant: create(:participant, party:))
    create(:party, host:, status: :ended)

    described_class.call(host:, spotify:)

    expect(Host.exists?(host.id)).to be(false)
    expect([HostToken.count, Party.count, Participant.count, QueueItem.count]).to eq([0, 0, 0, 0])
  end

  it "ends the active party first, so the open screens learn it, and stops the music" do
    party = create(:party, host:)
    allow(PartyEvents).to receive(:publish)

    described_class.call(host:, spotify:)

    expect(PartyEvents).to have_received(:publish).with(party.id, "party_ended")
    expect(a_request(:put, SpotifyHelpers::PAUSE_URL).with(query: { "device_id" => party.device_id }))
      .to have_been_made
  end

  it "deletes the data even if Spotify can't pause" do
    create(:party, host:)
    stub_spotify_pause(status: 500)

    described_class.call(host:, spotify:)

    expect(Host.exists?(host.id)).to be(false)
  end

  it "deletes the data without touching Spotify when there is no client" do
    create(:party, host:)

    described_class.call(host:)

    expect(Host.exists?(host.id)).to be(false)
    expect(a_request(:put, SpotifyHelpers::PAUSE_URL).with(query: hash_including({}))).not_to have_been_made
  end

  it "is a success when another request deletes the host first" do
    party = create(:party, host:)
    # The second request found the party just before the first one deleted everything.
    allow(host).to receive(:parties).and_return(double(active: [party]))
    Host.where(id: host.id).delete_all

    expect { described_class.call(host:, spotify:) }.not_to raise_error
  end

  it "leaves other hosts alone" do
    other = create(:host)
    create(:party, host: other)

    described_class.call(host:, spotify:)

    expect(Host.exists?(other.id)).to be(true)
    expect(other.parties.count).to eq(1)
  end
end
