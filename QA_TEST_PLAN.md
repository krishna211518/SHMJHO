# SAMJHO — Manual QA Test Plan

Run these checks on the `rebuild/samjho-v1` branch over HTTPS in a current Chrome browser. Record the browser/device and result for each test. These are expected outcomes, not claims that the tests have already passed.

## Claim Audit

| Area | Input / action | Expected result |
|---|---|---|
| Arithmetic pass | `2 + 2 = 4` | Reports numeric equality PASS; wider claim remains unverified. |
| Arithmetic mismatch | `2 + 2 = 5` | Reports numeric mismatch; does not call the entire claim false. |
| Operator precedence | `2 + 3 * 4 = 14` | PASS. |
| Parentheses | `(2 + 3) * 4 = 20` | PASS. |
| Division by zero | `4 / 0 = 2` | No arithmetic verdict; parser must not crash. |
| Malformed arithmetic | `2 + = 4` | No arithmetic verdict; page remains usable. |
| Balanced chemistry | `2H2 + O2 -> 2H2O` | Atom counts match; report explicitly says this does not prove reaction feasibility. |
| Unbalanced chemistry | `H2 + O2 -> H2O` | Atom-count mismatch. |
| Parenthesized formula | `Ca(OH)2 + 2HCl -> CaCl2 + 2H2O` | Atom counts match. |
| Unsupported chemistry | `Fe3+ + e- -> Fe2+` | Not checked; no misleading balanced/unbalanced result. |
| Manual domain override | Select Chemistry, then enter `H2 + O2 -> H2O` without chemistry keywords | Chemistry checker must still run. |
| Manual math override | Select Math, enter `2 + 2 = 5` | Numeric equality check still runs. |
| Claim cap | Paste more than 20 sentences | At most 20 claims appear. |
| Input cap | Paste more than 3,000 characters | Input is limited / run is rejected clearly. |
| Archive | Run a review, reload page, search archive, reopen item | Saved review can be found and rendered. |
| Export | Run a review and export dossier | TXT file contains claim and six report sections. |

## Voice preview

- Start voice chat, speak one short question, and confirm the transcript appears.
- Confirm the demo response is spoken once.
- Confirm recognition resumes after speech ends and does not transcribe the assistant's own voice.
- Stop voice chat during listening and during speech; both recognition and speech must stop.
- Deny microphone permission and confirm a readable error appears.
- Test unsupported browser behavior; the page must remain usable.
- Confirm the UI clearly says replies are demo responses, not a connected live AI model.

## Release gate

Do not mark a feature **tested** until the steps have been performed on an actual browser/device. A code commit or a successful page load alone is not end-to-end QA. Keep the default/live branch unchanged until critical tests pass.
