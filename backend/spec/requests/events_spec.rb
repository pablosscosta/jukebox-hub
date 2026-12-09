require "rails_helper"

RSpec.describe "GET /parties/:id/events" do
  let(:party) { create(:party) }
  let(:queue) { Thread::Queue.new }

  # The listener is one per process and other specs may leave streams on it: these examples
  # decide how many streams are open instead of depending on that.
  before do
    allow(PartyEvents::Listener.instance).to receive_messages(subscribe: queue, open_streams: 0)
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
    allow(PartyEvents::Listener.instance).to receive(:open_streams).and_return(EventsController::MAX_STREAMS)

    get "/parties/#{party.id}/events"

    expect(response).to have_http_status(:service_unavailable)
    expect(response.parsed_body.dig("error", "code")).to eq("stream_capacity")
    expect(response.headers["Retry-After"]).to eq("60")
  end

  it "still opens a stream just below the limit" do
    allow(PartyEvents::Listener.instance).to receive(:open_streams).and_return(EventsController::MAX_STREAMS - 1)
    queue << "party_ended"

    get "/parties/#{party.id}/events"

    expect(response).to have_http_status(:ok)
  end
end
