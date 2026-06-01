// The entry point. Everything starts here: it builds the page, then listens
// for the events that should rebuild it.
import { FoodTruck } from "./FoodTruck.js";
import { placeOrder } from "./TransientState.js";

// Grab the main container once. Everything gets drawn inside this.
const container = document.querySelector("#container");

// Rebuilds the entire page from scratch. async because FoodTruck has to fetch
// data before it can return its HTML.
const render = async () => {
  container.innerHTML = await FoodTruck();
};

// First draw when the page loads.
render();

// placeOrder fires a "stateChanged" event after a purchase saves. When that
// happens, redraw so the new receipt shows up without a manual refresh.
document.addEventListener("stateChanged", () => {
  render();
});

// Listen on the container, not the button itself. render() wipes and rebuilds
// everything inside the container, so a listener stuck to the button would die
// on the next redraw. The container always stays put, so we listen here and
// just check whether the thing that got clicked was the purchase button.
container.addEventListener("click", (event) => {
  if (event.target.id === "purchase") {
    placeOrder();
  }
});
