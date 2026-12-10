require "rails_helper"

RSpec.describe PartyEvents::Stream do
  let(:queue) { Thread::Queue.new }

  before { allow(PartyEvents::Listener.instance).to receive(:unsubscribe) }

  def stream(**)
    described_class.new(party_id: "party-1", queue:, heartbeat: 0.seconds, lifetime: 0.05.seconds, **)
  end

  def chunks(body)
    body.enum_for(:each).to_a
  end

  it "says hello, then relays the party's notices" do
    queue << "queue_changed"

    expect(chunks(stream).first(2)).to eq(["event: connected\ndata: {}\n\n", "event: queue_changed\ndata: {}\n\n"])
  end

  it "sends heartbeats while nothing happens, and calls back on each one" do
    beats = 0

    sent = chunks(stream(on_heartbeat: -> { beats += 1 }))

    expect(sent).to include(": heartbeat\n\n")
    expect(beats).to be_positive
  end

  it "stops after the party ended" do
    queue << "party_ended" << "queue_changed"

    expect(chunks(stream).last).to eq("event: party_ended\ndata: {}\n\n")
  end

  it "only says the party ended when it's already over" do
    expect(chunks(stream(queue: nil))).to eq(["event: party_ended\ndata: {}\n\n"])
  end

  it "gives the slot back when the response closes, even if it never streamed" do
    stream.close

    expect(PartyEvents::Listener.instance).to have_received(:unsubscribe).with("party-1", queue)
  end

  it "has no slot to give back when the party was already over" do
    stream(queue: nil).close

    expect(PartyEvents::Listener.instance).not_to have_received(:unsubscribe)
  end
end
