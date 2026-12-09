module Hosts
  # Disconnects the host's Spotify account: deletes everything the Jukebox Hub keeps about them
  # (Spotify tokens, parties, guests, queues). Spotify's Developer Policy asks for this within
  # 5 days of disconnecting; it happens right away.
  class Disconnect
    def self.call(...) = new(...).call

    # spotify: given when the host disconnects, to stop the music of their active party. Without it
    # (Spotify access already revoked), the data is deleted without touching Spotify.
    def initialize(host:, spotify: nil)
      @host = host
      @spotify = spotify
    end

    def call
      # Ending the party first lets the open screens learn it before the data disappears.
      party = @host.parties.active.first
      Parties::End.call(party:, spotify: @spotify) if party
      # The foreign keys cascade to tokens, parties, guests and queue items.
      @host.destroy!
    rescue ActiveRecord::RecordNotFound
      # Another request deleted the host first (two tabs, or a revoked login): the data is gone,
      # which is what was asked.
      Rails.logger.info("[hosts] host #{@host.id} was already deleted")
    end
  end
end
