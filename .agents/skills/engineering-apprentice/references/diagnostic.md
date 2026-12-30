# Initial diagnostic

Use this small example when no repository is available.

```js
function total(items) {
  return items.reduce((sum, item) => sum + item.price, 0);
}
```

Ask the learner to predict the result for an empty list and for two prices, explain the accumulator, and propose a test for a surprising input. Ask what they would inspect before changing the function. Offer explanations on request and record assistance. This probes a narrow slice of comprehension and testing. Leave other dimensions unassessed until evidence appears.
