# ShelfCheck
**A review workflow for AI shopping answers** · Y Adarsh Reddy · IIT Hyderabad

A shopper asks for headphones with a two-year warranty. The model names your product, but the catalog promises one year. A mention counter records a win. ShelfCheck sends the mismatch to a reviewer, even if the model mentioned the product only to rule it out.

## Try it in a minute

[Download the project](https://github.com/adarsh-reddy-y/shelfcheck/archive/HEAD.zip), extract the folder and open **index.html** alongside its JavaScript files. No build, account or API key required.

1. Compare the two sources. In the eight fictional answers, the target appears in three and the rival appears alone in three.
2. Open the data editor. In answer 03, replace “BassArc Go” with “AeroLoop S1” and run the audit. Target mentions rise to four, but the warranty still needs review.
3. Approve a verification task, dismiss an irrelevant result or undo a decision. Export the review and import that JSON later to resume. Approval does not update a live store.

## How the workflow works

| Stage | Decision |
| --- | --- |
| Collect | Import saved answers or run the optional local model collector. |
| Validate | Reject blank fields, duplicate IDs and identical target and rival names. |
| Compare | Count each whole product name once per answer, ignoring case. Split counts by source. |
| Triage | Flag missing facts and differing values first. Then separate rival-only misses from answers naming neither product. |
| Review | Show the original answer, requested attribute, catalog value and proposed next step. Recompute classifications when reopening an export. |

## Bring your own data

Paste JSON into the editor or save a file like this as `captures/input.json`. Replace the fictional names and facts with verified data. Each row contains ID, source, question, attribute, required value and answer. Use a nonempty placeholder for an answer you plan to regenerate.

```json
{
  "product": "AeroLoop S1",
  "rival": "BassArc Go",
  "facts": {"warranty": "1 year"},
  "rows": [
    ["03", "Chat A", "Which headphones include a two-year warranty?", "warranty", "2 years", "BassArc Go offers two years."]
  ]
}
```

### Optional local collection

With Node.js 20+ and Ollama running locally, replace MODEL with an installed local model name.

```sh
node capture.js MODEL captures/input.json
```

Import the printed output path through the file picker. Each request sends the question to the loopback Ollama endpoint. The collector does not append catalog facts, previous answers or brand names. Use neutral prompts to measure unaided mentions. Each run replaces the source with the model name and records a timestamp. A failed response stops the batch before saving. Local model answers do not establish visibility on commercial search platforms.

### Evaluation

Run `node test.js` for the rule checks and mocked capture tests. The browser runs eight checks at startup. The included data is synthetic. The collector was tested with a mock.

For a real pilot, freeze the prompts, model versions and sampling settings. Repeat each prompt before and after a verified catalog correction. Use unchanged products as controls. Label recommendations, exclusions and factual errors separately. Report the share of answers mentioning the target alongside the share of reviewed actions accepted. An omission alone cannot explain why a model skipped a product.

**Limits:** One target and one rival per audit. Attribute keys are exact. Values ignore case and extra whitespace but do not convert units or infer ranges. Aliases, overlapping names and negative mentions need human review. Keep private captures and exported reports out of Git.

Independent portfolio project. Built with AI assistance.
