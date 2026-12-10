module Spotify
  # Spotify answered 429. Two different cases, told apart by error.reason in the body:
  # - no reason: too many requests in a short window. Wait Retry-After (seconds) and try again.
  # - QUOTA_EXCEEDED: the app used up its quota. Don't retry by itself; the wait may be long.
  # Docs: https://developer.spotify.com/documentation/web-api/concepts/rate-limits-personal
  class RateLimitedError < Error
    QUOTA_EXCEEDED = "QUOTA_EXCEEDED".freeze

    # Seconds to wait (always positive), or nil when Spotify didn't say.
    attr_reader :retry_after

    def initialize(message = "Spotify rate limit (429)", retry_after: nil, reason: nil)
      super(message, status: 429)
      @retry_after = retry_after
      @reason = reason
    end

    def quota_exceeded?
      @reason == QUOTA_EXCEEDED
    end
  end
end
