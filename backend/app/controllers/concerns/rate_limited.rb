# Request limits per minute (Rails' rate_limit), answering 429 in the API's error format. The
# counters live in this process's memory: the API runs a single process (ADR 0009), so there is
# nothing to share, and Rails.cache stays free for other uses (it is a null store in tests).
module RateLimited
  extend ActiveSupport::Concern

  STORE = ActiveSupport::Cache::MemoryStore.new
  WINDOW = 1.minute

  class_methods do
    # by: who the limit counts for (a lambda run in the controller), e.g. the participant or the IP.
    def limit_rate(to:, by:, only:)
      rate_limit to:, within: WINDOW, by:, only:, store: STORE, name: only.to_s,
                 with: -> { render_rate_limited }
    end
  end

  private

  def render_rate_limited
    response.headers["Retry-After"] = WINDOW.to_i.to_s
    render_error("rate_limited", "Muitas tentativas em pouco tempo. Espere um minuto e tente de novo.",
                 status: :too_many_requests)
  end
end
