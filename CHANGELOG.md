## v0.51 — Homepage polish and price warning settings

- Rename the page headers and browser titles to Albion Refinery.
- Center the homepage tagline and add the happy knight icon.
- Add a Calculator toggle beside Appearance to re-enable the outdated price popup after dismissing it.

## v0.5 — Premium Payback & Market Demand

Albion Refiner v0.5 makes it easier to compare refining opportunities, see how a batch compares with reported sales, and estimate how long refining profits could take to cover Premium on Albion Americas.

- **Premium payback** shows the estimated silver cost, break-even day, and projected profit after Premium for 30-day and 360-day packages. Focus-based projections use up to 10,000 focus per day. The Calculator still uses your selected focus budget for the current session.
- **Market demand** compares the refining city, selling city, and combined Royal Cities. The bars show how many units fit within a reported average day of sales and how many exceed it. Sales history shows the most recent reported UTC day with its date.
- **Profit Overview** highlights your expected session profit and selected selling method. Recipe comparisons now show item icons, and a small knight reacts to your ROI.
- **Opportunity Finder** badges highlight leaders in profit, silver per focus, ROI, starting capital, safety, and reported market demand.
- **Navigation and pricing** updates add a clean homepage URL, a shared knight favicon, and a subtle hover glow. The Calculator no longer fills in old 8.3 wood example prices when quotes are missing.

Estimates depend on the prices, fees, and sales volume available to you in-game.

## v0.44.1 — Opportunity Finder badges

- Highlight leaders in profit, silver per focus, ROI, starting capital, safety score and reported market demand within each ranking.

## v0.44.0 — Opportunity Finder public release

- Introduce a dedicated Opportunity Finder with maximum-profit, demand-adjusted and conservative safety rankings.
- Share character profiles and specialization settings; support capital limits, focus budgets, zero-focus batches, and tier/enchantment filters.
- Show acquisition costs, expected profit, ROI, historical sales coverage, quote freshness and calculation breakdowns.
- Transfer selected opportunities and their price snapshots to the Calculator for consistent initial estimates.
- Share market request caching and rate-limit handling; retain available cached data with explicit warnings.
- Polish navigation, themes, loading progress, optional loading humor and accessible animations.
- Historical sales are a proxy for demand, not a guarantee of liquidity. Finder estimates use baseline settings and standard/faction-heart recipes; advanced Calculator options can differ.
- Release promotion only: no functional changes from v0.43.33.

## v0.43.33
- Show readable market demand errors, including rate limits, and retain cached historical sales with an explicit warning.

## v0.43.32
- Transfer Finder quote snapshot and baseline settings to Calculator; add shared request cache and rate-limit warning.

## v0.43.31
- Load the shared return-to-top animation script on the Calculator before its button handlers.

## v0.43.30
- Standardize Albion Refiner branding across all page headers and browser tab titles.

## v0.43.29
- Add shared 250 ms ease-out return-to-top animation; collapse sections after scrolling to avoid layout jumps. Respect reduced motion.

## v0.43.28
- Reframe default dragon header artwork toward the top to reveal its head, retaining entrance animation and city theme framing.

## v0.43.27
- Replace scroll-driven header parallax with an 800ms entrance pan from 18px above center; preserve artwork paths, portrait hover and reduced-motion support.

## v0.43.26
- Fix header artwork URLs for the parallax layer on all pages, including GitHub Pages subpaths.

## v0.43.25
- Add subtle scroll parallax to theme artwork and a clipped portrait hover zoom on all pages, respecting reduced motion.

## v0.43.24
- Scroll to a ranking heading when the user expands a Top 3 section; preserve other sections and reduced-motion preferences.

## v0.43.23
- Add native same-origin page transitions with a subtle content fade and rise, separate header and navigation snapshots, and reduced-motion support.

## v0.43.22
- Share the calculator material favicon across all pages, including refresh, back navigation and cross-tab selection changes.
- Default to 8.3 planks when no valid selection exists.

## v0.43.21
- Rotate loading jokes at stage changes after five seconds, or after ten seconds during longer stages.
- Clarify the financial advice joke refers to a video game.

## v0.43.20
- Add randomized humorous scan messages with persistent opt-out and timer cleanup.

## v0.43.19
- Show scan progress in a centered modal; close on success or failure.
- Expand only the preferred ranking after scanning and scroll to its heading.

## v0.43.18
- Add return-to-top buttons to all three ranking sections; collapse all rankings on activation and reopen on a new scan.

## v0.43.17
- Group opportunity metrics and calculation breakdown into labeled subsections.

## v0.43.16
- Align ranking card action buttons at the bottom regardless of warning content.

## v0.43.15
- Add conservative safety ranking, input market history checks, stress-tested profit and persistent ranking order.
- No order book dependency; historical sales are a proxy for liquidity.

## v0.43.13
- Replace .4 checkbox with persistent maximum tier and enchantment filters; migrate existing .4 preference.
- Filter candidates before market requests and show active scan limits.

## v0.43.12
- Replace nested calculation disclosures with explicit accessible buttons.
- Expose batch acquisition quantities, station fees, net revenue, capital and expected economic profit; clarify return assumptions and ROI denominator.
- Audit zero-focus baseline and preserve existing recipe economics.

## v0.43.11
- Share baseline cost, focus and shopping quantity helpers; restrict hearts to 7.3/8.3 per project policy.
- Default scanner sale city to refining city; transfer sourcing cities and expose calculation breakdown.

## v0.43.10
- Make Opportunity Finder configuration and ranking subsections independently collapsible; keep scan controls accessible.

## v0.43.9
- Center scan status and show stage-specific progress bars based on completed market requests.

## v0.43.8
- Default .4 enchanted materials to disabled; retain stale-price inclusion by default and preserve saved preferences.

## v0.43.7
- Expose persistent .4 and stale-price preferences, default enabled for new settings.
- Warn on results using quotes at least eight hours old.

## v0.43.6
- Responsive three-column opportunity cards and persistent ranking section order.

# Changelog

## v0.43.5
- Persist Opportunity Finder settings on change, not only on scan.
- Add Destiny Board save confirmation and collapse button; avoid rebuilding the table on each edit.

## v0.43.4
- Add calculator-style focus slider and presets to Opportunity Finder.
- Center Destiny Board disclosure as a button.

## v0.43.3
- Group opportunity settings into character, budget, focus and collapsible advanced settings.
- Show non-focus batch size only at zero focus; clarify daily market volume limit.

## v0.43.2
- Default to unlimited budget for new preferences; enlarge checkbox and hide capital input until unchecked.
- Preserve previously saved budget preferences and skip hidden budget validation.

## v0.43.1
- Show separate demand-adjusted and maximum-profit top three rankings.
- Reject missing or zero market quotes before price adjustments.
- Display demand coverage and output share in both rankings.

## v0.42.2
- Center the homepage community tagline beneath the tool cards.

## v0.42.1
- Share theme-specific header artwork across all three pages, including immediate appearance changes.

## v0.42.0
- Introduce homepage, dedicated calculator page and Opportunity Finder placeholder.
- Add shared navigation and theme preferences; retain calculator storage keys and calculation scripts.
- Preserve footer credits and support links across pages.

## v0.41.7
- Add About the app button between Take a deeper dive and Back to top, scrolling to the existing footer.

## v0.41.6
- Expand the final profit card across both columns when the card count is odd; use natural card order.

## v0.41.5
- Move hypothetical 30,000-focus profits into a collapsed comparison for zero-focus sessions.
- Label partial-focus projections and clarify no-focus specialization status; preserve actual session calculations and price warnings.

## v0.41.4
- Add persistent 0–30,000 session focus, presets and custom no-focus output quantity.
- Scale session output, shopping, demand, investment and profit; retain focused 30,000 benchmark.

## v0.41.3
- Break down outdated prices by required materials, finished output, alternative transmutation and other prices.

## v0.41.2
- Restrict severe-price popup to required acquisition materials; retain inline warnings for finished output and other prices.

## v0.41.1
- Add current/max specialization modes and local character profiles.
- Migrate existing specialization values into the default character; retain legacy storage.
- Add character creation, renaming and deletion.

## v0.41.0
- Extract HTML, CSS, JavaScript and embedded artwork into separate files.
- Organize classic scripts by responsibility, preserving execution order and storage keys.
- No intentional changes to refining formulas or user preferences.

## v0.40.19
- Center Destiny Board tier headings and indicate saved configuration.

## v0.40.18
- Enable transmutation routes by default for new users.

## v0.43.0
- Initial opportunity scanner with shared character profiles, budget and focus limits, live price batches and demand filtering. Standard and heart recipes only; transmutation and manual overrides deferred.
