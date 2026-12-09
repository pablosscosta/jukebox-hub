module Spotify
  # Spotify refused to play (403). Its docs say playback only works with Spotify Premium, but a 403
  # can also mean a missing scope or a restricted action, so callers shouldn't claim one cause.
  class PlaybackForbiddenError < Error; end
end
