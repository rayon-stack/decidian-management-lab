/* Decidian Management Lab catalogue: the one file that registers every course, module and simulation.
   To add a course: add an entry to COURSES and create <hub>/index.html that calls renderHub('<key>').
   S(...) = a simulation that belongs to this course. X(...) = a simulation shared from another course
   (it keeps the access rule of its home course). LIVE is rewritten by tools/build_pages.py. */
(function () {
  const LIVE = {"bs-abtest": "statistics/ab-test-lab/", "bs-anova": "statistics/anova-store-trial/", "bs-bayes": "statistics/diagnostic-test-bayes/", "bs-chisq": "statistics/chi-square-audit/", "bs-ci": "statistics/warranty-reserve-interval/", "bs-corr": "statistics/correlation-or-causation/", "bs-describe": "statistics/delivery-promise-analytics/", "bs-discrete": "statistics/poisson-spare-parts/", "bs-logistic": "statistics/logistic-credit-scoring/", "bs-multireg": "statistics/multiple-regression-builder/", "bs-normal": "statistics/normal-distribution-at-work/", "bs-regress": "statistics/price-elasticity-regression/", "bs-sample": "statistics/survey-sample-size/", "bs-test": "statistics/hypothesis-test-room/", "dt-m1-maturity": "som/maturity-diagnostic/", "dt-m1-servitize": "som/product-to-service/", "dt-m1-sorter": "som/digitize-digitalize-transform/", "dt-m2-ai": "som/ai-forecast-duel/", "dt-m2-oee": "som/smart-factory-oee/", "dt-m2-pdm": "som/predictive-maintenance/", "dt-m2-twin": "som/digital-twin-what-if/", "dt-m3-adoption": "som/adoption-curve/", "dt-m3-portfolio": "som/use-case-portfolio/", "dt-m3-roadmap": "som/roadmap-builder/", "dt-m4-cyber": "som/cyber-incident-response/", "dt-m4-data": "som/data-quality-cleanup/", "dt-m4-legacy": "som/legacy-integration/", "dt-m4-reskill": "som/reskilling-planner/", "dt-m5-agent": "som/human-or-ai-agent/", "dt-m5-scenario": "som/industry-5-scenarios/", "me-capital": "economics/capital-budgeting-npv/", "me-cost": "economics/cost-curves-and-scale/", "me-discrim": "economics/price-discrimination/", "me-elastic": "economics/elasticity-pricing-desk/", "me-macro": "economics/macro-shocks-desk/", "me-market": "economics/market-power-pricing/", "me-oligo": "economics/oligopoly-pricing-game/", "me-prod": "economics/production-function/", "me-regulate": "economics/regulating-natural-monopoly/", "me-risk": "economics/risk-analysis/", "me-transfer": "economics/transfer-pricing/", "me-utility": "economics/consumer-choice/", "or-assign": "or/assignment-problem/", "or-dp": "or/dynamic-programming/", "or-game": "or/two-player-game-theory/", "or-goal": "or/goal-programming/", "or-ip": "or/capital-budgeting-integer/", "or-lp": "or/product-mix-lp/", "or-markov": "or/brand-switching-markov/", "or-montecarlo": "or/monte-carlo-simulation/", "or-portfolio": "or/portfolio-nonlinear/", "or-replace": "or/replacement-model/", "or-sens": "or/shadow-price-desk/", "or-sequence": "or/johnson-sequencing/", "or-transport": "or/transportation-problem/", "scm-contract": "scm/supply-contracts/", "scm-eoq": "scm/eoq-quantity-discounts/", "scm-fc": "scm/forecasting-studio/", "scm-m1-drivers": "scm/six-drivers/", "scm-m1-fit": "scm/strategic-fit/", "scm-m1-spice": "scm/spice-route/", "scm-m2-cog": "scm/centre-of-gravity/", "scm-m2-network": "scm/network-designer/", "scm-m2-omni": "scm/omni-channel/", "scm-m3-3pl": "scm/3pl-contract/", "scm-m3-mode": "scm/mode-choice/", "scm-m3-monsoon": "scm/monsoon-trade/", "scm-m3-route": "scm/route-builder/", "scm-m4-auction": "scm/auction-scorecard/", "scm-m4-kraljic": "scm/kraljic-sorter/", "scm-m4-tlc": "scm/landed-cost/", "scm-m4-toc": "som/bottleneck-factory/", "scm-m5-carbon": "scm/carbon-cut-planner/", "scm-m5-case": "scm/tech-business-case/", "scm-m5-resilience": "scm/disruption-resilience/", "scm-m5-tower": "scm/control-tower/", "scm-nego": "scm/supplier-negotiation/", "scm-nv": "scm/newsvendor-festival-stock/", "scm-pool": "scm/risk-pooling/", "scm-reverse": "scm/returns-reverse-logistics/", "scm-rm": "scm/revenue-management/", "scm-scor": "scm/scor-scorecard/", "scm-sop": "scm/sop-aggregate-planning/", "scm-ss": "scm/safety-stock-service-level/", "scm-wh": "scm/warehouse-slotting/", "som-balance": "som/line-balancing/", "som-blueprint": "som/service-blueprint/", "som-capability": "som/process-capability-six-sigma/", "som-capacity": "som/capacity-decision-trees/", "som-layout": "som/facility-layout/", "som-lean": "som/lean-flow-kanban/", "som-learning": "som/learning-curve-work-study/", "som-location": "som/location-break-even/", "som-mrp": "som/mrp-explosion/", "som-ppm": "som/product-process-matrix/", "som-priorities": "som/competitive-priorities/", "som-productivity": "som/productivity-tracker/", "som-project": "som/project-planner-cpm/", "som-queue": "som/queue-lab/", "som-schedule": "som/shop-floor-scheduling/", "som-spc": "som/spc-control-room/"};
  const S = (id, t, ico, blurb, bloom, extra = {}) => ({ id, t, ico, blurb, bloom, status: LIVE[id] ? 'live' : 'soon', url: LIVE[id], ...extra });
  // a cross-listed simulation (x: true) lives in another course and keeps that course's access rule
  const X = (id, t, ico, blurb, bloom, from) => S(id, t, ico, blurb, bloom, { x: true, from });
  const COURSES = {
    scm: {
      code: 'Supply Chain Management', title: 'Supply Chain Management', short: 'SCM', color: '#19c3b2', glow: '#19c3b2',
      tag: 'For learners in any university · MBA, PGDM, BBA, MCom, MSc', hub: 'scm/',
      modules: [
        { n: 1, t: 'Foundations and Strategic Fit', c: '#19c3b2', sims: [
          S('scm-m1-beer', 'The Beer Game', '🍺', 'Run one stage of a four-stage chain and tame the bullwhip effect.', 'L2-L4', { status: 'live', url: 'scm/beer-game/' }),
          S('scm-m1-fit', 'Strategic Fit Lab', '🎯', 'Match efficient or responsive chains to functional and innovative products.', 'L2-L4'),
          S('scm-m1-drivers', 'Six Drivers Mixer', '🎛️', 'Tune facilities, inventory, transport, information, sourcing and pricing.', 'L3-L4'),
          S('scm-scor', 'SCOR Scorecard', '📏', 'Build a balanced scorecard of reliability, speed, agility, cost and assets.', 'L2-L4'),
          S('scm-m1-spice', 'Spice Route Trader', '🐪', 'Indian knowledge lens: caravans, hundi credit and shared risk on ancient routes.', 'L2-L4') ] },
        { n: 2, t: 'Network and Facility Design', c: '#5aa9ff', sims: [
          S('scm-m2-network', 'India Network Designer', '🗺️', 'Place one to four warehouses on an India map and watch cost and service.', 'L3-L5'),
          S('scm-m2-cog', 'Centre of Gravity Lab', '📍', 'Drag markets, change volumes and find the best first site.', 'L3'),
          S('scm-pool', 'Risk Pooling', '🧺', 'Centralise or decentralise stock and watch safety stock shrink.', 'L3-L4'),
          S('scm-wh', 'Warehouse Slotting', '🏬', 'Lay out a distribution centre and slot fast movers to cut picking time.', 'L3-L4'),
          S('scm-m2-omni', 'Omni-channel Order Router', '🛍️', 'Route orders to warehouse, store or dark store under live demand.', 'L3-L4') ] },
        { n: 3, t: 'Demand and Supply Planning', c: '#8b7bff', sims: [
          S('scm-fc', 'Forecasting Studio', '🔮', 'Moving average, smoothing, trend and seasonality, judged by error and tracking signal.', 'L3-L4'),
          S('scm-sop', 'S&OP Planning Room', '🗓️', 'Chase, level or mixed: balance hiring, overtime and stock across a year.', 'L3-L5'),
          S('scm-rm', 'Revenue Management Desk', '💺', 'Protect seats and rooms for high fares without leaving them empty.', 'L3-L5') ] },
        { n: 4, t: 'Inventory Management', c: '#f5b72e', sims: [
          S('scm-eoq', 'EOQ and Quantity Discounts', '📦', 'Find the order size that balances ordering and holding cost.', 'L3-L4'),
          S('scm-ss', 'Safety Stock and Service Level', '🛟', 'Set reorder points under uncertain demand and lead time.', 'L3-L4'),
          S('scm-nv', 'Newsvendor: Festival Stock', '🪔', 'How much to stock for a one-season product?', 'L3-L5'),
          S('scm-contract', 'Supply Contracts', '📝', 'Buyback and revenue sharing to make the whole chain earn more.', 'L4-L5') ] },
        { n: 5, t: 'Transportation and Logistics', c: '#ff6b5b', sims: [
          S('scm-m3-mode', 'Mode Choice Lane Game', '🚆', 'Road, rail or waterway: landed cost, stock in transit and carbon.', 'L3-L4'),
          S('scm-m3-route', 'Route Builder', '🛣️', 'Direct, milk run or hub and spoke for a growing delivery map.', 'L3-L4'),
          S('scm-m3-3pl', '3PL Contract and SLA', '🤝', 'Negotiate rates, penalties and data sharing with a logistics partner.', 'L4-L5'),
          S('scm-reverse', 'Returns and Reverse Logistics', '↩️', 'Design a returns network for e-commerce: refurbish, resell or recycle.', 'L3-L5'),
          S('scm-m3-monsoon', 'Monsoon Maritime Trade', '⛵', 'Indian knowledge lens: sail with the trade winds from Muziris.', 'L2-L4') ] },
        { n: 6, t: 'Sourcing and Procurement', c: '#19c3b2', sims: [
          S('scm-m4-kraljic', 'Kraljic Sorter', '🧩', 'Segment a buying portfolio by impact and supply risk.', 'L2-L4'),
          S('scm-m4-tlc', 'Total Landed Cost Challenge', '🧮', 'Three quotes, hidden costs, one decision.', 'L3-L5'),
          S('scm-m4-auction', 'Reverse Auction and Scorecard', '🔨', 'Run a live auction, then weigh price against quality and risk.', 'L3-L5'),
          S('scm-nego', 'Supplier Negotiation', '🤝', 'Prepare BATNA and walk-away points, then trade concessions.', 'L3-L5') ] },
        { n: 7, t: 'Technology, Sustainability and Risk', c: '#5aa9ff', sims: [
          S('scm-m5-case', 'Tech Business Case', '💻', 'NPV with adoption risk: should you buy the system?', 'L3-L5'),
          S('scm-m5-tower', 'Control Tower Exceptions', '🛰️', 'Triage live delays, shortages and port holds.', 'L3-L4'),
          S('scm-m5-carbon', 'Carbon Cut Planner', '🌱', 'Rank levers by cost per tonne and close the Scope 3 gap.', 'L4-L6'),
          S('scm-m5-resilience', 'Disruption and Resilience', '⚡', 'Triple-A choices before and after a shock.', 'L4-L5') ] }
      ]
    },
    som: {
      code: 'Systems and Operations Management', title: 'Systems and Operations Management', short: 'SOM', color: '#5aa9ff', glow: '#8b7bff',
      tag: 'For learners in any university · MBA, PGDM, BBA, BTech, MSc', hub: 'som/',
      modules: [
        { n: 1, t: 'Operations Strategy and Productivity', c: '#5aa9ff', sims: [
          S('som-priorities', 'Competitive Priorities', '🏁', 'Order winners and qualifiers: what should operations be best at?', 'L2-L4'),
          S('som-productivity', 'Productivity Tracker', '📈', 'Measure single and multifactor productivity and find the real gain.', 'L3'),
          S('som-ppm', 'Product-Process Matrix', '🧭', 'Match job shop, batch, line or continuous flow to the product.', 'L2-L4'),
          S('som-blueprint', 'Service Blueprint', '🗺️', 'Map a hospital OPD visit and fix the fail points.', 'L3-L5') ] },
        { n: 2, t: 'Process and Capacity Design', c: '#19c3b2', sims: [
          S('som-layout', 'Facility Layout', '🧭', 'Arrange departments to cut the load-distance in a hospital.', 'L3-L4'),
          S('scm-m4-toc', 'Bottleneck Factory', '🏭', 'Find the constraint, raise OEE and lift plant output.', 'L3-L4'),
          S('som-balance', 'Line Balancing', '⚖️', 'Assign tasks to stations to meet takt time with the fewest workers.', 'L3-L4'),
          S('som-capacity', 'Capacity and Decision Trees', '🌳', 'Expand now, later or never? Value the options under uncertain demand.', 'L3-L5'),
          S('som-location', 'Location Break-even', '📍', 'Compare sites on fixed and variable cost, then score the factors.', 'L3-L4'),
          S('som-learning', 'Learning Curve and Work Study', '⏱️', 'Time study, standard time and how cost falls with experience.', 'L3') ] },
        { n: 3, t: 'Quality and Lean Operations', c: '#f5b72e', sims: [
          S('som-spc', 'SPC Control Room', '📉', 'Read X-bar, R and p charts and decide when to stop the line.', 'L3-L4'),
          S('som-capability', 'Process Capability and Six Sigma', '🎯', 'Cp, Cpk and DMAIC: is the process fit for the specification?', 'L3-L5'),
          S('som-lean', 'Lean Flow and Kanban', '🔁', 'Cut waste, size kanbans and shrink lead time on a value stream.', 'L3-L5') ] },
        { n: 4, t: 'Planning, Scheduling and Projects', c: '#ff6b5b', sims: [
          S('som-mrp', 'MRP Explosion', '🧱', 'Bill of materials, lead times and lot sizes: plan every part.', 'L3'),
          S('som-schedule', 'Shop Floor Scheduling', '📋', 'Sequence jobs with SPT, EDD and Johnson\'s rule.', 'L3-L4'),
          S('som-project', 'Project Planner: CPM and Crashing', '🛠️', 'Find the critical path and crash it at the lowest cost.', 'L3-L5'),
          S('som-queue', 'Queue Lab', '⏳', 'Staff a bank branch or clinic so customers do not wait too long.', 'L3-L5'),
          X('scm-fc', 'Forecasting Studio', '📈', 'Forecast demand before you plan capacity.', 'L3-L4', 'SCM'),
          X('scm-sop', 'S&OP Planning Room', '🗓️', 'Aggregate planning: chase, level or mixed.', 'L3-L5', 'SCM'),
          X('scm-eoq', 'EOQ and Quantity Discounts', '📦', 'Inventory basics: how much to order.', 'L3-L4', 'SCM') ] },
        { n: 5, t: 'Digital Operations and Industry 4.0', c: '#8b7bff', sims: [
          S('dt-m1-sorter', 'Digitize, Digitalize or Transform?', '🔀', 'Sort real initiatives into the three levels of change.', 'L2'),
          S('dt-m1-maturity', 'Maturity Diagnostic', '📊', 'Score a plant on six dimensions and pick the first moves.', 'L3-L4'),
          S('dt-m1-servitize', 'Product to Service', '⚙️', 'Price pump-as-a-service and test the business model.', 'L3-L5'),
          S('dt-m2-oee', 'Smart Factory OEE', '📡', 'Add IoT sensors and see where losses hide.', 'L3-L4'),
          S('dt-m2-pdm', 'Predictive Maintenance', '🔧', 'Repair now or run on? Read the signals and decide.', 'L3-L5'),
          S('dt-m2-twin', 'Digital Twin What-if', '🖥️', 'Test a line change on the twin before the floor.', 'L3-L4'),
          S('dt-m2-ai', 'AI Forecast Duel', '🤖', 'Pit a learning model against a naive forecast.', 'L3-L4') ] },
        { n: 6, t: 'Leading Digital Transformation', c: '#19c3b2', sims: [
          S('dt-m3-portfolio', 'Use-case Portfolio', '🗂️', 'Fund the right projects within a fixed budget.', 'L4-L5'),
          S('dt-m3-roadmap', 'Roadmap Builder', '🧭', 'Sequence projects across three years with dependencies.', 'L5-L6'),
          S('dt-m3-adoption', 'Adoption Curve', '📈', 'Training, champions and go-live timing decide who uses the system.', 'L3-L4'),
          S('dt-m4-cyber', 'Cyber Incident Response', '🛡️', 'A ransomware alert at 2 am. Make the calls.', 'L3-L5'),
          S('dt-m4-data', 'Data Quality Clean-up', '🧹', 'Fix master data before the system goes live.', 'L3'),
          S('dt-m4-legacy', 'Legacy Integration', '🔌', 'Connect old machines and ERP without stopping the plant.', 'L4'),
          S('dt-m4-reskill', 'Reskilling Planner', '🎓', 'Close the skills gap with a fixed training budget.', 'L4-L5'),
          S('dt-m5-scenario', 'Industry 5.0 Scenarios', '🔭', 'Explore autonomous chains, humans in the loop and green factories.', 'L4-L6'),
          S('dt-m5-agent', 'Human or AI Agent?', '🧠', 'Decide which control-room calls an AI agent can take.', 'L4-L5') ] }
      ]
    },
    or: {
      code: 'Operations Research', title: 'Operations Research', short: 'OR', color: '#f5b72e', glow: '#f5b72e',
      tag: 'For learners in any university · MBA, PGDM, BBA, BCom, MCom', hub: 'or/',
      modules: [
        { n: 1, t: 'Linear and Goal Programming', c: '#f5b72e', sims: [
          S('or-lp', 'Product Mix LP', '📐', 'Find the most profitable mix within machine, labour and material limits.', 'L3-L4'),
          S('or-sens', 'Shadow Price Desk', '💡', 'Decide which extra resource is worth buying, and at what price.', 'L4-L5'),
          S('or-goal', 'Goal Programming', '🎯', 'Balance profit, jobs and an export order when every target cannot be met.', 'L3-L5') ] },
        { n: 2, t: 'Transportation and Assignment', c: '#19c3b2', sims: [
          S('or-transport', 'Transportation Problem', '🚛', 'Ship cement from two plants to three markets at least cost.', 'L3-L4'),
          S('or-assign', 'Assignment Problem', '👷', 'Match engineers to sites so total time is lowest.', 'L3-L4'),
          X('scm-m2-network', 'India Network Designer', '🗺️', 'Open warehouses and assign markets: a facility location model.', 'L3-L5', 'SCM') ] },
        { n: 3, t: 'Integer, Network and Sequencing Models', c: '#5aa9ff', sims: [
          S('or-ip', 'Capital Budgeting (Integer)', '🧱', 'Pick whole projects within a budget, with dependencies.', 'L3-L5'),
          S('or-sequence', 'Job Sequencing (Johnson\'s Rule)', '🗂️', 'Order print jobs through two machines to finish soonest.', 'L3-L4'),
          X('som-project', 'Project Planner: CPM and Crashing', '🏗️', 'Critical path and crashing as a network model.', 'L3-L5', 'SOM'),
          X('scm-m3-route', 'Route Builder', '🧭', 'Build delivery routes: a vehicle routing heuristic.', 'L3-L4', 'SCM') ] },
        { n: 4, t: 'Decisions under Uncertainty', c: '#8b7bff', sims: [
          S('or-markov', 'Brand Switching (Markov)', '🔄', 'Predict long-run market share from switching rates.', 'L3-L5'),
          S('or-game', 'Two-Player Game Theory', '🎲', 'Find the saddle point or the best mixed strategy.', 'L3-L5'),
          S('or-montecarlo', 'Monte Carlo Simulation', '🎰', 'Simulate uncertain demand and lead time before you commit.', 'L3-L5'),
          X('som-capacity', 'Capacity and Decision Trees', '🌳', 'Decision trees, EMV and the value of information.', 'L3-L5', 'SOM'),
          X('som-queue', 'Queue Lab', '⏳', 'M/M/c queueing: staff to balance cost and waiting.', 'L3-L5', 'SOM'),
          X('scm-eoq', 'EOQ and Quantity Discounts', '📦', 'The classic inventory model with price breaks.', 'L3-L4', 'SCM') ] },
        { n: 5, t: 'Dynamic, Replacement and Nonlinear Models', c: '#ff6b5b', sims: [
          S('or-dp', 'Dynamic Programming: Sales Force', '🪜', 'Split medical reps across territories when one market needs critical mass.', 'L3-L5'),
          S('or-replace', 'Replacement Model', '🚐', 'Diesel or electric vans, and the age to replace them.', 'L3-L5'),
          S('or-portfolio', 'Portfolio Choice (Nonlinear)', '📈', 'Meet a return target with the least risk using equity, gold and bonds.', 'L3-L5') ] }
      ]
    },
    bs: {
      code: 'Business Statistics', title: 'Business Statistics', short: 'BS', color: '#8b7bff', glow: '#8b7bff',
      tag: 'For learners in any university · MBA, PGDM, BBA, BCom, MCom', hub: 'statistics/',
      modules: [
        { n: 1, t: 'Describing Data', c: '#8b7bff', sims: [
          S('bs-describe', 'Delivery Promise Analytics', '⏱️', 'Mean, median or 90th percentile? Set a promise from skewed data.', 'L3-L4') ] },
        { n: 2, t: 'Probability and Distributions', c: '#19c3b2', sims: [
          S('bs-bayes', 'Diagnostic Test (Bayes)', '🧬', 'Read a positive test result correctly with base rates.', 'L3-L4'),
          S('bs-discrete', 'Binomial and Poisson at Work', '🔧', 'Stock spare parts using Poisson demand and the critical ratio.', 'L3-L4'),
          S('bs-normal', 'Normal Distribution at Work', '⚖️', 'Set a filling machine so packs meet the declared quantity without giving product away.', 'L3-L4') ] },
        { n: 3, t: 'Sampling and Estimation', c: '#f5b72e', sims: [
          S('bs-ci', 'Confidence Interval: Warranty Reserve', '🛡️', 'Set a reserve from a small sample with the right t bound.', 'L3-L5'),
          S('bs-sample', 'Survey Sample Size', '📋', 'Trade margin of error against survey cost.', 'L3-L4') ] },
        { n: 4, t: 'Hypothesis Testing', c: '#ff6b5b', sims: [
          S('bs-test', 'Hypothesis Test Room', '🧪', 'Choose the significance level when both errors cost money.', 'L3-L5'),
          S('bs-abtest', 'A/B Test Lab', '🔬', 'Size and stop an online experiment without fooling yourself.', 'L3-L5'),
          S('bs-chisq', 'Chi-Square Audit (Benford\'s Law)', '🕵️', 'Test first digits to decide which branches to audit.', 'L3-L5'),
          S('bs-anova', 'ANOVA Store Trial', '🛒', 'Compare four shelf layouts and roll out only a real winner.', 'L3-L5') ] },
        { n: 5, t: 'Correlation, Regression and Time Series', c: '#5aa9ff', sims: [
          S('bs-corr', 'Correlation or Causation?', '🔗', 'Spot confounders before you spend on a "proven" driver.', 'L3-L5'),
          S('bs-regress', 'Price Elasticity Regression', '📉', 'Fit demand to price and set the profit-maximising price.', 'L3-L5'),
          X('scm-fc', 'Forecasting Studio', '📈', 'Moving averages, smoothing and seasonality.', 'L3-L4', 'SCM'),
          X('som-spc', 'SPC Control Room', '📊', 'Control charts: statistics on the shop floor.', 'L3-L5', 'SOM') ] },
        { n: 6, t: 'Multiple and Logistic Regression', c: '#ff6b5b', sims: [
          S('bs-multireg', 'Multiple Regression Model Builder', '🚗', 'Pick the variables that predict used-car prices on new data.', 'L4-L5'),
          S('bs-logistic', 'Logistic Regression: Credit Approval', '💳', 'Score loan applicants and set a profit-maximising cut-off.', 'L4-L5') ] }
      ]
    },
    me: {
      code: 'Managerial Economics', title: 'Managerial Economics', short: 'ME', color: '#19c3b2', glow: '#5aa9ff',
      tag: 'For learners in any university · MBA, PGDM, BBA, BCom, MCom', hub: 'economics/',
      modules: [
        { n: 1, t: 'Consumer Choice, Demand and Elasticity', c: '#19c3b2', sims: [
          S('me-utility', 'Consumer Choice: Budget and Utility', '🛍️', 'Spend a budget for the most satisfaction; see where demand comes from.', 'L3-L4'),
          S('me-elastic', 'Elasticity Pricing Desk', '🏷️', 'Use own, cross and income elasticity to price a product range.', 'L3-L4') ] },
        { n: 2, t: 'Production and Cost', c: '#5aa9ff', sims: [
          S('me-prod', 'Production Function', '⚙️', 'Mix labour and machines at least cost; see diminishing returns.', 'L3-L4'),
          S('me-cost', 'Cost Curves and Scale', '🏭', 'Choose a plant size on the long-run average cost curve.', 'L3-L5') ] },
        { n: 3, t: 'Market Structure and Pricing', c: '#f5b72e', sims: [
          S('me-market', 'Market Power Pricing', '👑', 'Set output where MR = MC, and see entry erode profit.', 'L3-L5'),
          S('me-oligo', 'Oligopoly Pricing Game', '♟️', 'Price against a rival who reacts: the prisoner\'s dilemma.', 'L4-L5'),
          S('me-discrim', 'Price Discrimination', '🎟️', 'Set prices for students, families and peak hours at a multiplex.', 'L3-L5'),
          S('me-transfer', 'Transfer Pricing Between Divisions', '🔁', 'Set the internal price so both divisions act for the group.', 'L3-L5'),
          X('scm-rm', 'Revenue Management Desk', '🎫', 'Fare classes and overbooking.', 'L3-L5', 'SCM') ] },
        { n: 4, t: 'The Macro Environment', c: '#ff6b5b', sims: [
          S('me-macro', 'Macro Shocks Desk', '🌐', 'Respond to inflation, repo rate and rupee moves.', 'L4-L5'),
          X('som-location', 'Location Break-even', '📍', 'Fixed and variable cost break-even.', 'L3-L4', 'SOM') ] },
        { n: 5, t: 'Investment, Risk and Regulation', c: '#8b7bff', sims: [
          S('me-capital', 'Capital Budgeting: NPV and WACC', '🏗️', 'Pick a project and its financing when IRR and NPV disagree.', 'L3-L5'),
          S('me-risk', 'Risk Analysis: Expansion', '🎲', 'Size a plant and hedge fuel when the board dislikes risk.', 'L4-L5'),
          S('me-regulate', 'Regulating a Natural Monopoly', '🔥', 'Set a city gas tariff that maximises social welfare.', 'L4-L5') ] }
      ]
    }
  };
  // module of each simulation, used for access control
  const MODULE_OF = {}; Object.values(COURSES).forEach(c => c.modules.forEach(m => m.sims.forEach(x => { if (!x.x) MODULE_OF[x.id] = 'M' + m.n; })));

  window.LAB_CATALOGUE = { COURSES, MODULE_OF };
})();
