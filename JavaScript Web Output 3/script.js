const apiUrl = "https://jsonplaceholder.typicode.com/todos/";
			const loadBtn = document.getElementById("loadBtn");
			const clearBtn = document.getElementById("clearBtn");
			const todoTable = document.getElementById("todoTable");
			const tableBody = todoTable.querySelector("tbody");
			const message = document.getElementById("message");

			let hasLoaded = false;

			function getLoadErrorMessage(error) {
				if (window.location.protocol === "file:") {
					return "The page is running from a local file. Open it with Live Server or a local web server so the API request can work properly.";
				}

				if (!navigator.onLine) {
					return "No internet connection detected. Connect to the internet, then try loading the API again.";
				}

				return error instanceof Error && error.message
					? error.message
					: "An unexpected error occurred while loading the API data.";
			}

			async function loadTodos() {
				if (hasLoaded) {
					message.textContent =
						"Data has already been loaded. Clear the table first before loading again.";
					return;
				}

				message.textContent = "Loading data from the API...";

				try {
					const response = await fetch(apiUrl);

					if (!response.ok) {
						throw new Error("Unable to load data from the API.");
					}

					const todos = await response.json();
					const rows = todos
						.map((todo) => {
							const statusLabel = todo.completed
								? "Completed"
								: "Not yet Completed";
							const statusClass = todo.completed
								? "status-complete"
								: "status-pending";

							return `
            <tr>
              <td>${todo.userId}</td>
              <td>${todo.id}</td>
              <td>${todo.title}</td>
              <td class="${statusClass}">${statusLabel}</td>
            </tr>
          `;
						})
						.join("");

					tableBody.innerHTML = rows;
					todoTable.hidden = false;
					hasLoaded = true;
					message.textContent =
						"All the data you have seen came from the API.";
				} catch (error) {
					message.textContent = getLoadErrorMessage(error);
				}
			}

			function clearTable() {
				tableBody.innerHTML = "";
				todoTable.hidden = true;
				hasLoaded = false;
				message.textContent = "Table cleared.";
			}

			loadBtn.addEventListener("click", loadTodos);
			clearBtn.addEventListener("click", clearTable);

			if (window.location.protocol === "file:") {
				message.textContent =
					"Tip: if the API does not load while opening this file directly, run it through Live Server or another local web server.";
			}

