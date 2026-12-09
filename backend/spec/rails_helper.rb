require "spec_helper"
ENV["RAILS_ENV"] ||= "test"
require_relative "../config/environment"
abort("The Rails environment is running in production mode!") if Rails.env.production?
require "rspec/rails"
require "webmock/rspec"

Rails.root.glob("spec/support/**/*.rb").sort.each { |file| require file }

begin
  ActiveRecord::Migration.maintain_test_schema!
rescue ActiveRecord::PendingMigrationError => e
  abort e.to_s.strip
end

# External HTTP (e.g. the Spotify API) must be stubbed explicitly in each spec.
WebMock.disable_net_connect!(allow_localhost: true)

RSpec.configure do |config|
  config.use_transactional_fixtures = true
  config.infer_spec_type_from_file_location!
  config.filter_rails_from_backtrace!
  config.include FactoryBot::Syntax::Methods

  # Jobs enqueued by one example must not leak into the next one's expectations.
  config.before { ActiveJob::Base.queue_adapter.enqueued_jobs.clear }
  # Rate limit counters live in memory: each example starts with none.
  config.before { RateLimited::STORE.clear }
end
