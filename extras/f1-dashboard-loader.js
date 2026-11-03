// Loads the F1 dashboard cards fresh on every page load, so the browser never uses an old copy.
// Dashboard resource: /local/f1-dashboard-cards/f1-dashboard-loader.js (JavaScript module)
import(`/local/f1-dashboard-cards/f1-dashboard-cards.js?t=${Date.now()}`);
