// Server-only controls for a staged beta. Deployment required for changes.
// Settlements on existing auctions continue when new listings and bids pause.
export const settings = Object.freeze({
  maintenance: false,
  newKeepers: true,
  packSales: true,
  trading: true,
  chat: true,
  rankedFlights: true,
});
export function paused(op, known, config = settings) {
  if (config.maintenance) return 'Island maintenance. Try again soon.';
  if (!known && !config.newKeepers) return 'New islands are paused for this beta wave.';
  if (!config.packSales && op === 'pack') return 'Pack sales are paused.';
  if (!config.trading && ['list', 'bid', 'buy', 'swap'].includes(op))
    return 'New market orders and swaps are paused.';
  if (!config.chat && op === 'send') return 'Chat is paused.';
  if (!config.rankedFlights && ['flight', 'parade', 'sky'].includes(op))
    return 'Daily competitions are paused. Practice is open.';
  return null;
}
