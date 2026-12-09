# Keeps the privacy policy's promise: a host who stops using the Jukebox Hub doesn't stay in the
# database forever. Logging in or renewing the Spotify token updates the host, so updated_at is
# when they last used it. Also clears the Jukebox Hub login tokens that already expired.
class DeleteInactiveHostsJob < ApplicationJob
  INACTIVE_FOR = 6.months

  def perform
    inactive_hosts.find_each { |host| Hosts::Disconnect.call(host:) }
    HostToken.where(expires_at: ...Time.current).delete_all
  end

  private

  def inactive_hosts
    Host.where(updated_at: ...INACTIVE_FOR.ago).where.not(id: Party.active.select(:host_id))
  end
end
