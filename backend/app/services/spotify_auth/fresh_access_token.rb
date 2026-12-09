module SpotifyAuth
  # Returns a Spotify access token that is still valid, renewing it with the refresh token
  # when needed. Every call to the Spotify API on behalf of a host should go through here.
  class FreshAccessToken
    def self.call(...) = new(...).call

    def initialize(host, accounts: Spotify::AccountsClient.new)
      @host = host
      @accounts = accounts
    end

    def call
      # The host was deleted (disconnected) while a request or job still pointed at them.
      raise ReauthenticationRequired unless @host
      return @host.access_token unless @host.spotify_token_expired?

      refresh_once!
      @host.access_token
    rescue Spotify::InvalidGrantError
      # The host revoked access on Spotify, or the refresh token expired (6 months): the data can't
      # be used anymore and Spotify asks for it to be deleted. The frontend asks for a new login.
      Hosts::Disconnect.call(host: @host)
      raise ReauthenticationRequired
    rescue ActiveRecord::RecordNotFound
      # Another request deleted the host while this one waited for the lock.
      raise ReauthenticationRequired
    end

    private

    # The row lock stops two requests from refreshing at the same time. The second one
    # waits, reloads and finds the token already renewed.
    def refresh_once!
      @host.with_lock do
        refresh! if @host.spotify_token_expired?
      end
    end

    def refresh!
      tokens = @accounts.refresh(refresh_token: @host.refresh_token)
      @host.update!(
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token || @host.refresh_token,
        token_expires_at: tokens.expires_at
      )
    end
  end
end
