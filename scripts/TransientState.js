// Holds the customer's in-progress choices and handles saving a finished order.
// This object lives in memory only — it resets when the page reloads, which is
// fine because it's just tracking what the customer is picking right now.
const order = {
  entreeId: 0,
  vegetableId: 0,
  sideDishId: 0,
};

// One setter per choice. Keeping the order object private and only changing it
// through these means nothing outside this file can mess with the state directly.
export const setEntreeChoice = (id) => {
  order.entreeId = id;
  console.log(order);
};

export const setVegetableChoice = (id) => {
  order.vegetableId = id;
  console.log(order);
};

export const setSideDishChoice = (id) => {
  order.sideDishId = id;
  console.log(order);
};

// Takes the current in-memory order and saves it to the database permanently.
export const placeOrder = async () => {
  const postOptions = {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order), // the object has to be a string to send it
  };

  // Wait for the save to finish before doing anything else, otherwise we might
  // wipe the order below before it actually got sent.
  await fetch("http://localhost:8088/purchases", postOptions);

  // Reset for the next customer now that this order is saved.
  order.entreeId = 0;
  order.vegetableId = 0;
  order.sideDishId = 0;

  // Announce that the data changed so the page knows to rebuild itself.
  const stateChangedEvent = new CustomEvent("stateChanged");
  document.dispatchEvent(stateChangedEvent);
};
