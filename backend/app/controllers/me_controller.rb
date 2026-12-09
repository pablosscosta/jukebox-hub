class MeController < ApplicationController
  before_action :authenticate_host!

  # GET /me
  def show
    render json: host_json(current_host)
  end

  # DELETE /me
  # Disconnects the Spotify account and deletes all of the host's data.
  def destroy
    Hosts::Disconnect.call(host: current_host, spotify: spotify_to_stop_music)
    head :no_content
  rescue SpotifyAuth::ReauthenticationRequired
    # Spotify access was already revoked: getting a token deleted the data on the way.
    head :no_content
  end

  private

  # Spotify is only needed to pause an active party, and only as a bonus: disconnecting must work
  # even when Spotify is down.
  def spotify_to_stop_music
    return unless current_host.parties.active.exists?

    spotify_api
  rescue Spotify::Error => e
    Rails.logger.warn("[hosts] disconnecting without pausing Spotify: #{e.class}")
    nil
  end
end
