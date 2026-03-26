const currentUser = JSON.parse(localStorage.getItem("currentUser")) || null;
if (!currentUser) {
  window.location.href = "login.html";
}

let foodItems = [];

async function fetchFoodItems() {
  try {
    const response = await fetch("fooditems.json");
    if (!response.ok) {
      throw new Error("Network response was not ok");
    }
    foodItems = await response.json();
    console.log(foodItems);
    populateMenu(foodItems);
  } catch (error) {
    console.log("Error fetching food items:", error);
  }
}

function populateMenu(foodItems) {
  const categories = {
    bestSellers: [],
    trending: [],
    starter: [],
    beverages: [],
    "main-course": [],
  };
  foodItems.forEach((item) => {
    //is this item a best seller?
    if (item.best_seller === "yes") {
      categories["bestSellers"].push(item);
    }
    //is this item trending?
    if (item.trending === "yes") {
      categories["trending"].push(item);
    }
    //put it in approperiate category

    let cate = item.category.toLowerCase().replace(" ", "-");

    //main course -> main-course
    categories[cate].push(item);
  });
  for (const category in categories) {
    const categoryContainer = document.getElementById(category);
    console.log(categoryContainer);

    const innerHTML = categories[category]
      .map((item) => {
        console.log(item);
        return createMenuItem(item);
      })
      .join("");

    categoryContainer.querySelector(".ourmenu-items").innerHTML = innerHTML;
  }

  console.log(categories);
}

function createMenuItem(item) {
  const html = `<div class="ourmenu-card">
            <img
              src="${item.imageurl}"
              alt="${item.title}"
            />
            <div class="menu-card-content">
              <h4>${item.title}</h4>
              <p>${item.description}</p>
              <span
                >Price: <strike class="strike-price">$${item.actual_price}</strike> $${item.selling_price}</span
              </span>
            </div>
            <div class="add-to-cart-btn">
              <button onClick="addToCart('${item.id}' ,'${item.selling_price}', '${item.title}','${item.imageurl}')" class="cta-button">Add to Cart</button>
            </div>
    </div>`;
  return html;
}

// fetchFoodItems();

//for cart functionality

function addToCart(itemId, itemPrice, itemTitle, itemImageUrl) {
  console.log(
    "item added to cart:",
    itemId,
    itemPrice,
    itemTitle,
    itemImageUrl,
  );
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  console.log(cart);
  const itemIndex = cart.findIndex((item) => item.id === itemId);
  if (itemIndex > -1) {
    cart[itemIndex].quantity += 1;
  } else {
    cart.push({
      id: itemId,
      quantity: 1,
      title: itemTitle,
      imageUrl: itemImageUrl,
      price: itemPrice,
    });
  }
  console.log("cart", cart);
  // Save the updated cart back to localStorage
  localStorage.setItem("cart", JSON.stringify(cart));

  // Display success message
  showSuccessMessage(`${itemTitle} has been added to your cart!`);

  //updateCartCount();
  console.log(JSON.parse(localStorage.getItem("cart")));
}
console.log("calling add to cart");
// addToCart(1,40,"Idli","img.png");

// Function to display success message
function showSuccessMessage(message) {
  const messageDiv = document.createElement("div");
  messageDiv.classList.add("success-message");
  messageDiv.textContent = message;
  document.body.appendChild(messageDiv);

  // Remove the message after 3 seconds
  setTimeout(() => {
    messageDiv.remove();
  }, 3000);
}

function redirecttoproductdetails(id) {
  window.location.href = `product.html?id=${id}`;
}

//search functionality

function searchItems(query) {
  console.log("function calling");
  const searchContainer = document
    .getElementById("search-items")
    .querySelector(".ourmenu-items");
  searchContainer.innerHTML = ""; //clear previous search results
  // if (query.length < 2) return;

  // console.log(foodItems);
  console.log(query);
  const filteredItems = foodItems.filter((item) =>
    item.title.toLowerCase().includes(query.toLowerCase()),
  );

  // if (filteredItems.length === 0) {
  //   searchContainer.innerHTML = "<p>No items found</p>";
  // } else {
  //   const searchHTML = filteredItems
  //     .map((item) => createMenuItem(item))
  //     .join("");
  //   searchContainer.innerHTML = searchHTML;
  // }
  if (filteredItems.length > 0) {
    const itemsHTML = filteredItems.map(createMenuItem).join("");
    searchContainer.innerHTML = itemsHTML;
  } else {
    searchContainer.innerHTML = "<p>No items found.</p>";
  }
}
// document.getElementsByClassName("search-input").addEventListner("input", (event) => {
// 	const query = event.target.value;
// 	searItems(query);
// 	console.log("search query:",query)
// })

// Event listener for search input
// let timeout = null;
// const input = document.querySelector(".search-input");
// input.addEventListener("input", (event) => {
//   const query = event.target.value;
//   //   searchItems(query);
//   console.log("search query:", query);

//   if (query) {
//     // Clear the previous timeout if it exists
//     if (timeout) {
//       clearTimeout(timeout);
//     }

//     timeout = setTimeout(() => {
//       searchItems(query);
//     }, 1000); // Wait for 500ms before searching //1 sec delay
//   } else {
//     // Optionally clear the search results if input is empty
//     document
//       .getElementById("search-items")
//       .querySelector(".ourmenu-items").innerHTML = "";
//   }
// });
let timeout = null;
const input = document.querySelector(".search-input");
const searchSection = document.getElementById("search-items");

input.addEventListener("input", (event) => {
  const query = event.target.value.trim();

  console.log("search query:", query);

  // Clear previous timeout
  if (timeout) {
    clearTimeout(timeout);
  }

  if (query.length === 0) {
    searchSection.style.display = "none";
    searchSection.querySelector(".ourmenu-items").innerHTML = "";
    return;
  }

  timeout = setTimeout(() => {
    searchItems(query);
    searchSection.style.display = "block"; //  FIXED
  }, 400);
});
// When the webpage is loaded, fetch the food items and display them
document.addEventListener("DOMContentLoaded", function () {
  fetchFoodItems(); // Fetch food items when the page loads

  updateHeaderCart();
  updateTotalPrice();
  renderCart();
});

function updateHeaderCart() {
  let count =
    JSON.parse(localStorage.getItem("cart"))?.reduce((acc, item) => {
      return acc + item.quantity;
    }, 0) || 0;
  document.querySelector(".header-cart").innerText = `Cart (${count})`;
}

// document.addEventListener("DOMContentLoaded", function () {
//   updateHeaderCart();
//   updateTotalPrice();
//   renderCart();
// });
