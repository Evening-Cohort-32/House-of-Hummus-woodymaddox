# House of Hummus — Project Notes

Notes to myself on what this thing is, how it works, etc.
If I come back to this in six months, start here.

## What it is

A little ordering page for a food truck that does Southern/Greek fusion. The customer
picks one base dish, one vegetable, and one side, then hits a button to buy the combo.
Every order they place shows up as a receipt at the bottom with the total price.

Nothing fancy — three columns of radio buttons, a button, and a running list of receipts.

## How the data is set up

All the real data lives in a local API (json-server reading from `api/database.json`),
running on port 8088. There are four collections:

- **entrees** — the base dishes. Each has an id, a `name`, and a price.
- **vegetables** — each has an id, a `type` (that's the label, not `name`), and a price.
- **sides** — each has an id, a `title` (label), and a price.
- **purchases** — starts empty. Fills up as the customer buys combos.

Important gotcha: the three food lists each use a **different field** for their label.
Entrees use `name`, vegetables use `type`, sides use `title`. Easy to mix up. The id and
price fields are consistent across all of them.

A purchase only stores the three ids of what was chosen plus its own id:
`{ entreeId, vegetableId, sideDishId, id }`. It does NOT store the total price — the price
gets calculated when the receipt is drawn. That's on purpose: prices live in one place
(the food lists), so if a price changes, old receipts recalculate correctly.

## The two kinds of state

This is the core idea of the whole project.

**Transient state** — the customer's in-progress choices. Lives in memory only, in the
`order` object inside TransientState.js. Gets wiped when the page reloads or after a
purchase. It's just tracking "what is this person picking right now." It never goes in
the database diagram because it isn't stored data — it's temporary app state.

**Permanent state** — the saved purchases in the API. Survives refreshes. This is what
gets drawn as receipts.

The whole flow is basically: collect choices in transient state → on purchase, copy them
into permanent state → clear transient state → redraw.

## The workflow, start to finish

1. Page loads. `main.js` runs `render()`, which calls `FoodTruck()`.
2. `FoodTruck()` asks each component (Entrees, Vegetables, SideDishes, Sales) to build its
   HTML. Each one fetches its data from the API and returns a string of HTML.
3. All that HTML gets dropped into the container. Page is now visible.
4. Customer clicks a radio button. A `change` event fires. The matching component's handler
   catches it, reads the chosen id off the radio's value, and saves it into transient state.
5. They do this for all three columns. Transient state now holds all three ids.
6. Customer clicks "Purchase Combo." `main.js` catches the click and calls `placeOrder()`.
7. `placeOrder()` POSTs the order to the API (now it's permanent), clears transient state,
   and fires a custom `stateChanged` event.
8. `main.js` is listening for `stateChanged`. It runs `render()` again.
9. The page rebuilds. This time `Sales()` finds the new purchase and draws its receipt.

The key trick: I never manually refresh or surgically update the page. Any time data
changes, I just rebuild the whole thing. The custom event is the signal that says "data
changed, redraw now."

## What each file does

- **TransientState.js** — holds the in-progress `order` object, the setters that change it,
  and `placeOrder()` which saves the order and fires the redraw signal. The brain of the
  state logic.
- **Entrees.js / Vegetables.js / SideDishes.js** — each builds one column of radio buttons
  from its data, and listens for clicks on its own radios to update transient state. Same
  pattern three times, just different fields/endpoints.
- **Sales.js** — builds the receipt list. Has to fetch all the food lists too, so it can
  match each saved id back to its price and add up the total.
- **FoodTruck.js** — the assembler. Calls all the components and stitches their HTML into
  the full page layout.
- **main.js** — the starter and traffic cop. Does the first draw, listens for the purchase
  click, listens for `stateChanged`, and triggers redraws.

Dependency-wise, everything flows toward TransientState.js (the components and main all
import from it). main.js sits at the top and pulls in FoodTruck, which pulls in everything
else.

## Why a few things are written the way they are

- **Everything is `async` / `await`ed** because every component fetches data, which takes
  time. If I forgot an `await`, I'd be trying to put an unfinished promise into the page
  instead of actual HTML, and it'd break.
- **The click listener is on the container, not the button.** Every redraw destroys and
  rebuilds everything inside the container, including the button. A listener glued to the
  button would die on the first redraw. The container stays put, so I listen there and just
  check if the thing clicked was the button.
- **The change listeners are registered once at the top of each file**, not inside the
  render function, so they don't pile up duplicates every time the page rebuilds.
- **`parseInt` on the radio value** because values come out of the DOM as strings, and the
  ids in the data are numbers — they have to match.
- **`find()` in the receipts** matches a saved id back to the full item so I can grab its
  price. Using the foreign key (entreeId etc.) there, not the purchase's own id — the
  purchase id is just the receipt number.

## Running it

Two servers, two terminals, both from inside the project folder:

- API: `json-server api/database.json -p 8088`
- Web: `serve` (or `npm run start-server`)

Then open the page in Chrome. Keep both running while working — if the API server is down,
all the fetches fail and nothing loads.
