// Same pattern as Entrees, but vegetables store their label in `type` not `name`.

import { setVegetableChoice } from "./TransientState.js";

const handleVeggieChoice = (event) => {
  if (event.target.name === "vegetable") {
    setVegetableChoice(parseInt(event.target.value));
  }
};

document.addEventListener("change", handleVeggieChoice);

export const Veggies = async () => {
  const response = await fetch("http://localhost:8088/vegetables");
  const vegetables = await response.json();

  const radioButtons = vegetables
    .map((vegetable) => {
      return `<li>
      <input type="radio" name="vegetable" value="${vegetable.id}" /> ${vegetable.type}
    </li>`;
    })
    .join("");

  return `<ul>${radioButtons}</ul>`;
};
