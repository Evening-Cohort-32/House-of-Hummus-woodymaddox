// Builds the receipt list under Monthly Sales. A purchase only stores the ids
// of what was chosen, not the prices, so this has to fetch the full lists and
// add the prices up itself.
export const Sales = async () => {
  const purchasesResponse = await fetch("http://localhost:8088/purchases");
  const purchases = await purchasesResponse.json();

  // Need all three lists so we can match an id back to its price.
  const entreesResponse = await fetch("http://localhost:8088/entrees");
  const entrees = await entreesResponse.json();

  const vegetablesResponse = await fetch("http://localhost:8088/vegetables");
  const vegetables = await vegetablesResponse.json();

  const sidesResponse = await fetch("http://localhost:8088/sides");
  const sides = await sidesResponse.json();

  const receipts = purchases
    .map((purchase) => {
      // find() returns the item whose id matches the foreign key on the purchase.
      // Using the FK (entreeId) here, NOT purchase.id — purchase.id is the
      // receipt number, the FKs point to what was actually ordered.
      const entree = entrees.find((e) => e.id === purchase.entreeId);
      const vegetable = vegetables.find((v) => v.id === purchase.vegetableId);
      const side = sides.find((s) => s.id === purchase.sideDishId);

      //
      // side?.price -> if the item is missing, gives undefined instead of crashing.
      // ?? 0 -> turns that undefined into 0, so a missing slot just adds $0.
      const total =
        (entree?.price ?? 0) + (vegetable?.price ?? 0) + (side?.price ?? 0);
      // const total = entree.price + vegetable.price + side.price;

      // toFixed(2) forces two decimals so 8 shows as 8.00.
      return `<div>Receipt #${purchase.id} = $${total.toFixed(2)}</div>`;
    })
    .join("");

  return receipts;
};
