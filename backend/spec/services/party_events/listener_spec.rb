require "rails_helper"

RSpec.describe PartyEvents::Listener do
  # A fresh instance per example, without starting the LISTEN thread.
  subject(:listener) { described_class.send(:new, autostart: false) }

  def notice(party_id, event)
    { partyId: party_id, event: }.to_json
  end

  it "hands a notice to every stream of the party" do
    first = listener.subscribe("party-1")
    second = listener.subscribe("party-1")

    listener.deliver(notice("party-1", "queue_changed"))

    expect([first.pop(timeout: 0), second.pop(timeout: 0)]).to eq(%w[queue_changed queue_changed])
  end

  it "doesn't hand it to other parties" do
    other = listener.subscribe("party-2")

    listener.deliver(notice("party-1", "queue_changed"))

    expect(other).to be_empty
  end

  it "stops handing notices to a stream that unsubscribed" do
    queue = listener.subscribe("party-1")
    listener.unsubscribe("party-1", queue)

    listener.deliver(notice("party-1", "queue_changed"))

    expect(queue).to be_empty
  end

  it "ignores a notice it can't read" do
    expect { listener.deliver("not json") }.not_to raise_error
  end

  it "can be stopped, so a reload in development doesn't leave old listeners behind" do
    listener.stop

    expect(listener.instance_variable_get(:@stopped)).to be(true)
  end

  it "counts the streams open in this process, across parties" do
    first = listener.subscribe("party-1")
    listener.subscribe("party-2")
    expect(listener.open_streams).to eq(2)

    listener.unsubscribe("party-1", first)
    expect(listener.open_streams).to eq(1)
  end

  it "refuses a new stream once the limit is reached" do
    2.times { listener.try_subscribe("party-1", max: 2) }

    expect(listener.try_subscribe("party-2", max: 2)).to be_nil
    expect(listener.open_streams).to eq(2)
  end

  it "never lets a burst of connections past the limit" do
    threads = Array.new(30) { Thread.new { listener.try_subscribe("party-1", max: 10) } }

    expect(threads.map(&:value).compact.size).to eq(10)
    expect(listener.open_streams).to eq(10)
  end
end
