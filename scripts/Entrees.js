import { setEntreeChoice } from "./TransientState.js";

// Fires on any change event, but only acts if it was the entree radio group.
// Checking the name keeps this handler from reacting to the other columns.
const handleEntreeChoice = (event) => {
  if (event.target.name === "entree") {
    // The value comes out of the DOM as a string, so convert it back to a number
    // to match the numeric ids in the data.
    setEntreeChoice(parseInt(event.target.value));
  }
};

// Listen once when the file loads rather than inside the render function,
// so we don't stack up duplicate listeners every time the page rebuilds.
document.addEventListener("change", handleEntreeChoice);

export const Entrees = async () => {
  const response = await fetch("http://localhost:8088/entrees");
  const entrees = await response.json();

  // Turn each entree into a radio button. value is the id (used to look the item
  // up later), the text after it is the readable name shown to the customer.
  // join("") glues the array into one string with no commas between items.
  const radioButtons = entrees
    .map((entree) => {
      return `<li>
      <input type="radio" name="entree" value="${entree.id}" /> ${entree.name}
    </li>`;
    })
    .join("");

  return `<ul>${radioButtons}</ul>`;
};
