class RemoveProductFromHosts < ActiveRecord::Migration[8.1]
  def change
    # Spotify stopped returning the plan in the profile in February 2026, so nothing fills or reads
    # this column anymore (ADR 0015). The type keeps the migration reversible.
    remove_column :hosts, :product, :string
  end
end
