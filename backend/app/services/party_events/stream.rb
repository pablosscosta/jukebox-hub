module PartyEvents
  # The body of an SSE response: Puma calls #each and writes out each piece as it comes. It waits
  # for the party's notices on an in-memory queue (see Listener) and never touches the database.
  #
  # The controller already holds the stream's slot (queue, from Listener#try_subscribe). Puma always
  # calls #close when the response is over, even if the phone left or #each never ran: that's where
  # the slot is given back. Without a queue, the party is over and the stream only says so.
  class Stream
    def initialize(party_id:, queue:, heartbeat:, lifetime:, on_heartbeat: -> {})
      @party_id = party_id
      @queue = queue
      @heartbeat = heartbeat
      @lifetime = lifetime
      @on_heartbeat = on_heartbeat
    end

    def each(&)
      return yield(event("party_ended")) unless @queue

      yield event("connected")
      relay(@queue, &)
    end

    def close
      Listener.instance.unsubscribe(@party_id, @queue) if @queue
    end

    private

    # Writes each notice as it arrives, or a heartbeat when none came, until the stream gets old.
    def relay(queue)
      deadline = @lifetime.from_now
      while Time.current < deadline
        notice = queue.pop(timeout: @heartbeat.to_f)
        yield(notice ? event(notice) : heartbeat)
        break if notice == "party_ended"
      end
    end

    def event(name)
      "event: #{name}\ndata: {}\n\n"
    end

    # A comment line keeps the connection alive.
    def heartbeat
      @on_heartbeat.call
      ": heartbeat\n\n"
    end
  end
end
