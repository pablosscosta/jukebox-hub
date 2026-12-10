require "rails_helper"

RSpec.describe "GET /parties/:id/events" do
  let(:party) { create(:party) }
  let(:queue) { Thread::Queue.new }

  # The listener is one per process and other specs may leave streams on it: these examples
  # decide how many streams are open instead of depending on that.
  before do
    allow(PartyEvents::Listener.instance).to receive_messages(try_subscribe: queue, unsubscribe: nil)
  end

  def events_in(body)
    body.scan(/^event: (\w+)$/).flatten
  end

  it "streams the party's notices, without needing a token" do
    queue << "queue_changed" << "party_ended"

    get "/parties/#{party.id}/events"

    expect(response.media_type).to eq("text/event-stream")
    expect(events_in(response.body)).to eq(%w[connected queue_changed party_ended])
  end

  it "sends a heartbeat while nothing happens and closes after a while" do
    stub_const("EventsController::HEARTBEAT", 0.seconds)
    stub_const("EventsController::MAX_LIFETIME", 0.05.seconds)

    get "/parties/#{party.id}/events"

    expect(response.body).to include(": heartbeat")
  end

  it "says right away when the party is already over" do
    party.ended!

    get "/parties/#{party.id}/events"

    expect(events_in(response.body)).to eq(%w[party_ended])
  end

  it "answers 404 for a party that doesn't exist" do
    get "/parties/#{SecureRandom.uuid}/events"

    expect(response).to have_http_status(:not_found)
  end

  it "answers 503 when too many streams are open, so the rest of the API keeps threads" do
    allow(PartyEvents::Listener.instance).to receive(:try_subscribe).and_return(nil)

    get "/parties/#{party.id}/events"

    expect(response).to have_http_status(:service_unavailable)
    expect(response.parsed_body.dig("error", "code")).to eq("stream_capacity")
    expect(response.headers["Retry-After"]).to eq("60")
  end

  it "takes a slot within the limit and gives it back when the response closes" do
    queue << "party_ended"

    get "/parties/#{party.id}/events"

    expect(response).to have_http_status(:ok)
    expect(PartyEvents::Listener.instance).to have_received(:try_subscribe)
      .with(party.id, max: EventsController::MAX_STREAMS)
    expect(PartyEvents::Listener.instance).to have_received(:unsubscribe).with(party.id, queue)
  end

  it "tells about an ended party even when the streams are full, without taking a slot" do
    allow(PartyEvents::Listener.instance).to receive(:try_subscribe).and_return(nil)
    party.ended!

    get "/parties/#{party.id}/events"

    expect(events_in(response.body)).to eq(%w[party_ended])
    expect(PartyEvents::Listener.instance).not_to have_received(:try_subscribe)
  end
end
