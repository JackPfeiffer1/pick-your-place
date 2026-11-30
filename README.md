# Pick your place

A GitHub Pages ballot for four people. The browser sends ballots to the deployed Sites worker. Each name can be submitted once, and results are shown once all four ballots have arrived. Voters do not need accounts; the name selection is based on trust.

The worker and SQL schema are included in `backend/` for reference. The live worker has its own deployment and database; editing these copies does not deploy it. The browser calculates all 24 assignments, minimizing the worst individual rank first and then minimizing the sum of ranks. All assignments tied on both criteria are displayed.

Run `node test-assignment.js` to test the optimizer. The service returns submitted names while voting is open and exposes rankings once all four ballots are present. Do not enter sensitive information.
