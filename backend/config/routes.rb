Rails.application.routes.draw do
  # Health check used by Render: 200 if the app boots.
  get "up" => "rails/health#show", as: :rails_health_check

  # Host login with Spotify. See docs/api.md.
  get "auth/spotify", to: "auth/spotify#start", as: :spotify_login
  get "auth/spotify/callback", to: "auth/spotify#callback", as: :spotify_callback
  post "auth/token", to: "auth/tokens#create"
  delete "auth/token", to: "auth/tokens#destroy"

  get "me", to: "me#show"
  delete "me", to: "me#destroy"
  get "me/devices", to: "me/devices#index"
  get "me/party", to: "me/party#show"

  resources :parties, only: %i[create show] do
    post "end", to: "parties#finish", on: :member
    resources :participants, only: :create
    get "participants/me", to: "participants#me"
    get "search", to: "searches#show"
    get "queue", to: "queue_items#index"
    post "queue", to: "queue_items#create"
    delete "queue/:id", to: "queue_items#destroy"
    post "playback/next", to: "playbacks#next_track"
    post "playback/start", to: "playbacks#start"
    get "events", to: "events#show"
  end
end
