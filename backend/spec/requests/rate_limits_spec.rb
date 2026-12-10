require "rails_helper"

# Limits that keep one script (or one stuck phone) from taking the API, the database or the
# Spotify quota for everyone else. Guests at a party share the venue's Wi-Fi, so the limits that
# matter during a party go by participant, not by IP.
RSpec.describe "Rate limits" do
  let(:party) { create(:party) }

  def token_for(name)
    Participants::Join.call(party:, display_name: name).token
  end

  def auth(token) = { "Authorization" => "Bearer #{token}" }

  def expect_rate_limited
    expect(response).to have_http_status(:too_many_requests)
    expect(response.parsed_body.dig("error", "code")).to eq("rate_limited")
    expect(response.headers["Retry-After"]).to eq("60")
  end

  describe "searching songs" do
    before { stub_spotify_search }

    def search(token) = get("/parties/#{party.id}/search", params: { q: "bossa" }, headers: auth(token))

    it "allows 20 searches a minute per participant" do
      ana = token_for("Ana")

      20.times { search(ana) }
      expect(response).to have_http_status(:ok)

      search(ana)
      expect_rate_limited
    end

    it "doesn't share the limit between guests on the same Wi-Fi" do
      ana = token_for("Ana")
      bruno = token_for("Bruno")
      20.times { search(ana) }

      search(bruno)

      expect(response).to have_http_status(:ok)
    end

    it "allows searching again after a minute" do
      ana = token_for("Ana")
      21.times { search(ana) }

      travel 61.seconds do
        search(ana)
      end

      expect(response).to have_http_status(:ok)
    end
  end

  describe "adding songs" do
    def add(token) = post("/parties/#{party.id}/queue", params: { trackId: "missing" }, headers: auth(token), as: :json)

    before { stub_spotify_track(nil, status: 404) }

    it "doesn't share the limit between guests on the same Wi-Fi" do
      ana = token_for("Ana")
      bruno = token_for("Bruno")
      10.times { add(ana) }

      add(bruno)

      expect(response).to have_http_status(:unprocessable_content)
    end

    it "allows 10 additions a minute per participant" do
      ana = token_for("Ana")
      # Each try fails fast (unknown track) but still counts: the limit is about requests.
      stub_spotify_track(nil, status: 404)

      10.times { post "/parties/#{party.id}/queue", params: { trackId: "missing" }, headers: auth(ana), as: :json }
      expect(response).to have_http_status(:unprocessable_content)

      post "/parties/#{party.id}/queue", params: { trackId: "missing" }, headers: auth(ana), as: :json
      expect_rate_limited
    end
  end

  describe "joining a party" do
    def join(party) = post("/parties/#{party.id}/participants", params: { displayName: "" }, as: :json)

    it "allows 30 joins a minute per party" do
      30.times { join(party) }
      expect(response).to have_http_status(:created)

      join(party)
      expect_rate_limited
    end

    it "counts each party on its own" do
      30.times { join(party) }

      join(create(:party))

      expect(response).to have_http_status(:created)
    end

    it "says when the party is full" do
      stub_const("Participants::Join::MAX_PARTICIPANTS", 0)

      post "/parties/#{party.id}/participants", params: { displayName: "Ana" }, as: :json

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body.dig("error", "code")).to eq("party_full")
    end
  end

  describe "trading the login code" do
    it "allows 60 tries a minute in total" do
      60.times { post "/auth/token", params: { code: "made-up" }, as: :json }
      expect(response).to have_http_status(:unauthorized)

      post "/auth/token", params: { code: "made-up" }, as: :json
      expect_rate_limited
    end
  end
end
