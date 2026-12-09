require "rails_helper"

RSpec.describe "/me" do
  let(:host) { create(:host, display_name: "Pablo") }

  it "returns the logged-in host" do
    token = HostToken.issue!(host:, kind: :access)

    get "/me", headers: { "Authorization" => "Bearer #{token}" }

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body).to eq("id" => host.id.to_s, "displayName" => "Pablo")
  end

  it "never exposes the Spotify tokens" do
    token = HostToken.issue!(host:, kind: :access)

    get "/me", headers: { "Authorization" => "Bearer #{token}" }

    expect(response.body).not_to include(host.access_token, host.refresh_token)
  end

  it "answers 401 without a token" do
    get "/me"

    expect(response).to have_http_status(:unauthorized)
    expect(response.parsed_body).to eq(
      "error" => { "code" => "unauthorized", "message" => "Faça login com o Spotify para continuar." }
    )
  end

  it "answers 401 with an unknown token" do
    get "/me", headers: { "Authorization" => "Bearer made-up" }

    expect(response).to have_http_status(:unauthorized)
  end

  it "answers 401 with an expired token" do
    token = HostToken.issue!(host:, kind: :access)

    travel 8.days do
      get "/me", headers: { "Authorization" => "Bearer #{token}" }
    end

    expect(response).to have_http_status(:unauthorized)
  end

  describe "DELETE /me" do
    let(:token) { HostToken.issue!(host:, kind: :access) }

    def disconnect(bearer: token)
      delete "/me", headers: { "Authorization" => "Bearer #{bearer}" }
    end

    before { stub_spotify_pause }

    it "deletes the host's data and the token stops working" do
      create(:party, host:)

      disconnect

      expect(response).to have_http_status(:no_content)
      expect(Host.exists?(host.id)).to be(false)
      get "/me", headers: { "Authorization" => "Bearer #{token}" }
      expect(response).to have_http_status(:unauthorized)
    end

    it "deletes the data when Spotify access was already revoked" do
      host.update!(token_expires_at: 1.minute.ago)
      stub_spotify_token({ "error" => "invalid_grant" }, status: 400)
      create(:party, host:)

      disconnect

      expect(response).to have_http_status(:no_content)
      expect(Host.exists?(host.id)).to be(false)
    end

    it "deletes the data even when Spotify can't be reached" do
      host.update!(token_expires_at: 1.minute.ago)
      stub_request(:post, SpotifyHelpers::TOKEN_URL).to_timeout
      create(:party, host:)

      disconnect

      expect(response).to have_http_status(:no_content)
      expect(Host.exists?(host.id)).to be(false)
    end

    it "doesn't call Spotify when there is no party to stop" do
      host.update!(token_expires_at: 1.minute.ago)

      disconnect

      expect(response).to have_http_status(:no_content)
      expect(a_request(:post, SpotifyHelpers::TOKEN_URL)).not_to have_been_made
    end

    it "answers 401 without a token" do
      delete "/me"

      expect(response).to have_http_status(:unauthorized)
      expect(Host.exists?(host.id)).to be(true)
    end
  end
end
