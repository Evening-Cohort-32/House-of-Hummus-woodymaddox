// Pulls together every piece of the page. Each import is one component that
// knows how to build its own chunk of HTML.
import { Entrees } from "./Entrees.js";
import { Veggies } from "./Vegetables.js";
import { sideDishes } from "./SideDishes.js";
import { Sales } from "./Sales.js";

// async because every component does its own fetch and returns a promise.
export const FoodTruck = async () => {
  // await each one so we get the actual HTML string back, not a pending promise.
  // Without await, we'd be dropping [object Promise] into the page instead of
  // the real markup.
  const entreesHTML = await Entrees();
  const vegetablesHTML = await Veggies();
  const sidesHTML = await sideDishes();
  const salesHTML = await Sales();

  // Drop each component's HTML into the right slot. The class names here matter —
  // they're how the styles and the tests find each section, so don't rename them.
  return `
    <h1>House of Hummus</h1>

    <article class="choices">
      <section class="choices__base">
        <h2>Base Dish</h2>
        ${entreesHTML}
      </section>

      <section class="choices__veggies">
        <h2>Vegetable</h2>
        ${vegetablesHTML}
      </section>

      <section class="choices__sides">
        <h2>Side Dish</h2>
        ${sidesHTML}
      </section>
    </article>

    <article class="purchase">
      <button id="purchase">Purchase Combo</button>
    </article>

    <article class="customerOrders">
      <h2>Monthly Sales</h2>
      ${salesHTML}
    </article>
  `;
};
