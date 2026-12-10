require "net/http"

module Spotify
  # Small wrapper around Net::HTTP: timeouts, JSON parsing and turning failures into
  # Spotify::Error, so callers only deal with one kind of exception.
  module Http
    TIMEOUT_SECONDS = 5

    module_function

    def request(method, url, headers: {}, form: nil, json: nil)
      uri = URI(url)
      has_body = form.present? || !json.nil?
      request = Net::HTTPGenericRequest.new(method, has_body, true, uri.request_uri, headers)
      request.set_form_data(form) if form
      if json
        request["Content-Type"] = "application/json"
        request.body = json.to_json
      end

      read(perform(uri, request))
    end

    def read(response)
      status = response.code.to_i
      raise rate_limited(response) if status == 429

      [status, parse_json(response.body)]
    end

    # 429: Retry-After (seconds) comes in a header and the reason, when there is one, in error.reason.
    def rate_limited(response)
      seconds = Integer(response["Retry-After"], exception: false)
      retry_after = seconds if seconds&.positive?
      RateLimitedError.new(retry_after:, reason: rate_limit_reason(response.body))
    end

    # A body that isn't the documented JSON is still a rate limit, just without a reason.
    def rate_limit_reason(body)
      error = JSON.parse(body.to_s)["error"]
      error["reason"] if error.is_a?(Hash)
    rescue JSON::ParserError, TypeError, NoMethodError
      nil
    end

    def perform(uri, request)
      Net::HTTP.start(uri.host, uri.port, use_ssl: uri.scheme == "https",
                                          open_timeout: TIMEOUT_SECONDS, read_timeout: TIMEOUT_SECONDS) do |http|
        http.request(request)
      end
    rescue Timeout::Error, SocketError, SystemCallError, OpenSSL::SSL::SSLError => e
      raise Error, "Could not reach Spotify: #{e.class}"
    end

    def parse_json(body)
      body.present? ? JSON.parse(body) : {}
    rescue JSON::ParserError
      raise Error, "Spotify sent an invalid JSON response"
    end
  end
end
