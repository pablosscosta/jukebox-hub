require "rails_helper"

# The privacy policy says the server logs keep technical data only: what people type stays out.
RSpec.describe "Request logs" do
  let(:log) { StringIO.new }

  around do |example|
    original = ActionController::Base.logger
    ActionController::Base.logger = ActiveSupport::Logger.new(log)
    example.run
  ensure
    ActionController::Base.logger = original
  end

  it "doesn't keep the name a guest types" do
    party = create(:party)

    post "/parties/#{party.id}/participants", params: { displayName: "Ana Secreta" }, as: :json

    expect(response).to have_http_status(:created)
    expect(log.string).to include("Parameters:")
    expect(log.string).not_to include("Ana Secreta")
  end

  it "keeps ids that help debugging" do
    party = create(:party)

    get "/parties/#{party.id}"

    expect(log.string).to include(party.id)
  end
end
