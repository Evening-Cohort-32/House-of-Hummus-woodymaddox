// Same pattern as Entrees. Note the endpoint is /sides but the radio name is
// "sideDish" — they don't match, so it's easy to mix up.

import { setSideDishChoice } from "./TransientState.js";

const handleSideDishChoice = (event) => {
  if (event.target.name === "sideDish") {
    setSideDishChoice(parseInt(event.target.value));
  }
};

document.addEventListener("change", handleSideDishChoice);

export const sideDishes = async () => {
  const response = await fetch("http://localhost:8088/sides");
  const sides = await response.json();

  const radioButtons = sides
    .map((side) => {
      return `<li>
      <input type="radio" name="sideDish" value="${side.id}" /> ${side.title}
    </li>`;
    })
    .join("");

  return `<ul>${radioButtons}</ul>`;
};
