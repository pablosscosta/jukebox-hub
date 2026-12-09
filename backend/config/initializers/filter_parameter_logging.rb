# Be sure to restart your server when you modify this file.

# Configure parameters to be partially matched (e.g. passw matches password) and filtered from the log file.
# Use this to limit dissemination of sensitive information.
# See the ActiveSupport::ParameterFilter documentation for supported notations and behaviors.
Rails.application.config.filter_parameters += %i[
  passw email secret token _key crypt salt certificate otp ssn cvv cvc code state verifier
]
# What hosts and guests type (names and searches) stays out of the logs too, as the privacy policy
# says. Exact keys: a partial "q" or "name" would also hide ids like deviceName.
Rails.application.config.filter_parameters += [/\A(display_?name|name|q)\z/i]

# The redirect back to the frontend carries the one-time login code: keep it out of the logs.
Rails.application.config.filter_redirect << %r{/auth/callback\?code=}
