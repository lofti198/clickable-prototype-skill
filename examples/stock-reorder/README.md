# Demo: Shelfy, reorder low-stock products

A made-up product, used only to show the kit. This brief plays the role of the "source" that every
prototype step must come from. In a real project the source is the spec, the code, the ticket or
what the product owner said.

## Feature brief

1. On the Products page, a product whose stock is below its minimum gets a "low" label and a new
   "Reorder" button.
2. "Reorder" opens a dialog with the supplier, the price and a suggested quantity:
   twice the minimum minus what is on the shelf. The manager can change the quantity.
3. If the order total is up to 500 $, "Send order" sends it to the supplier at once.
4. If the total is over 500 $, the button says "Send for approval" and the order waits for the owner.
5. The owner sees a badge on "Orders", opens the order and approves or rejects it.
   Rejecting needs a reason; the manager sees it on the order.
6. The supplier is notified about sent orders (how exactly: not decided).

## Open questions (shown in the prototype)

- Q1: is the 500 $ limit per order or per supplier per month?
- Q2: how is the supplier notified? (partly answered)
- Q3: the suggested quantity formula (answered, point 2)

## Build

```
python ../../kit/build.py .
```

Then open `index.html` in a browser. Add `?selftest` to the URL to walk every scenario automatically.
