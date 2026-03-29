const STORAGE_KEY = "js-web-output-2-part-1-records";
const form = document.getElementById("recordForm");
const firstNameInput = document.getElementById("firstName");
const middleNameInput = document.getElementById("middleName");
const lastNameInput = document.getElementById("lastName");
const ageInput = document.getElementById("age");
const submitBtn = document.getElementById("submitBtn");
const clearFormBtn = document.getElementById("clearFormBtn");
const clearRecordsBtn = document.getElementById("clearRecordsBtn");
const saveBtn = document.getElementById("saveBtn");
const sortFieldSelect = document.getElementById("sortField");
const sortDirectionSelect = document.getElementById("sortDirection");
const recordsTable = document.getElementById("recordsTable");
const emptyState = document.getElementById("emptyState");
const tableBody = recordsTable.querySelector("tbody");
const message = document.getElementById("message");

const state = {
	records: [],
	editingId: null,
};

function normalizeText(value) {
	return value.trim().replace(/\s+/g, " ");
}

function normalizeAge(value) {
	return value.replace(/\D+/g, "");
}

function showMessage(text) {
	message.textContent = text;
}

function resetForm() {
	form.reset();
	state.editingId = null;
	submitBtn.textContent = "Insert";
	firstNameInput.focus();
}

function getSortedRecords() {
	const field = sortFieldSelect.value;
	const direction = sortDirectionSelect.value;

	if (!field || !direction) {
		return [...state.records];
	}

	const multiplier = direction === "asc" ? 1 : -1;

	return [...state.records].sort((a, b) => {
		return a[field].localeCompare(b[field], undefined, {
			sensitivity: "base",
		}) * multiplier;
	});
}

function renderTable() {
	const records = getSortedRecords();

	if (records.length === 0) {
		tableBody.innerHTML = "";
		recordsTable.classList.add("hidden");
		emptyState.classList.remove("hidden");
		return;
	}

	emptyState.classList.add("hidden");
	recordsTable.classList.remove("hidden");
	tableBody.innerHTML = records
		.map(
			(record) => `
				<tr>
					<td>${record.firstName}</td>
					<td>${record.middleName}</td>
					<td>${record.lastName}</td>
					<td>${record.age}</td>
					<td>
						<button type="button" data-action="delete" data-id="${record.id}">Delete</button>
						<button type="button" data-action="edit" data-id="${record.id}">Edit</button>
					</td>
				</tr>
			`,
		)
		.join("");
}

function applySort() {
	const field = sortFieldSelect.value;
	const direction = sortDirectionSelect.value;

	if (field && direction) {
		state.records = getSortedRecords();
	}

	renderTable();
}

function saveToLocalStorage() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state.records));
	alert("Record Successfully Saved to Local Storage!");
	showMessage("Records saved to local storage.");
}

function loadFromLocalStorage() {
	const saved = localStorage.getItem(STORAGE_KEY);

	if (!saved) {
		renderTable();
		return;
	}

	try {
		const parsed = JSON.parse(saved);

		if (!Array.isArray(parsed)) {
			throw new Error("Saved data is invalid.");
		}

		state.records = parsed;
		renderTable();
		showMessage("Loaded saved records from local storage.");
	} catch (error) {
		localStorage.removeItem(STORAGE_KEY);
		state.records = [];
		renderTable();
		showMessage("Saved local storage data was invalid and has been cleared.");
	}
}

function handleSubmit(event) {
	event.preventDefault();

	const record = {
		firstName: normalizeText(firstNameInput.value),
		middleName: normalizeText(middleNameInput.value),
		lastName: normalizeText(lastNameInput.value),
		age: normalizeAge(ageInput.value),
	};

	if (!record.firstName || !record.middleName || !record.lastName || !record.age) {
		showMessage("Please complete all fields before submitting.");
		return;
	}

	if (state.editingId === null) {
		state.records.push({
			id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
			...record,
		});
		showMessage("Record inserted.");
	} else {
		state.records = state.records.map((item) =>
			item.id === state.editingId ? { ...item, ...record } : item,
		);
		showMessage("Record updated.");
	}

	resetForm();
	applySort();
}

function handleTableClick(event) {
	const button = event.target.closest("button[data-action]");

	if (!button) {
		return;
	}

	const { action, id } = button.dataset;
	const record = state.records.find((item) => item.id === id);

	if (!record) {
		return;
	}

	if (action === "delete") {
		state.records = state.records.filter((item) => item.id !== id);
		if (state.editingId === id) {
			resetForm();
		}
		showMessage("Record deleted.");
		applySort();
		return;
	}

	state.editingId = id;
	firstNameInput.value = record.firstName;
	middleNameInput.value = record.middleName;
	lastNameInput.value = record.lastName;
	ageInput.value = record.age;
	submitBtn.textContent = "Update";
	showMessage("Editing selected record.");
	firstNameInput.focus();
}

function clearRecords() {
	state.records = [];
	state.editingId = null;
	renderTable();
	resetForm();
	showMessage("All records cleared from the page.");
}

form.addEventListener("submit", handleSubmit);
clearFormBtn.addEventListener("click", () => {
	resetForm();
	showMessage("Form cleared.");
});
clearRecordsBtn.addEventListener("click", clearRecords);
saveBtn.addEventListener("click", saveToLocalStorage);
sortFieldSelect.addEventListener("change", applySort);
sortDirectionSelect.addEventListener("change", applySort);
tableBody.addEventListener("click", handleTableClick);
ageInput.addEventListener("input", () => {
	ageInput.value = normalizeAge(ageInput.value);
});

loadFromLocalStorage();
resetForm();
