const PAGE_SIZE = 5;
let allStudents = [];
let currentPage = 1;
const searchInput   = document.getElementById("searchInput");
const sortSelect    = document.getElementById("sortSelect");
const programFilter = document.getElementById("programFilter");
const yearFilter    = document.getElementById("yearFilter");
const resetBtn      = document.getElementById("resetBtn");
const tableBody     = document.getElementById("tableBody");
const recordCount   = document.getElementById("recordCount");
const message       = document.getElementById("message");
const pagination    = document.getElementById("pagination");
const prevBtn       = document.getElementById("prevBtn");
const nextBtn       = document.getElementById("nextBtn");
const pageInfo      = document.getElementById("pageInfo");
fetch("students_25.json")
  .then(function (response) {
    if (!response.ok) {
      throw new Error("HTTP error " + response.status);
    }
    return response.json();
  })
  .then(function (data) {
    allStudents = data;
    updateTable();
  })
  .catch(function (error) {
    console.error("Failed to load students_25.json:", error);
    showMessage(
      "Could not load student records. Make sure you are running a local server (e.g., VS Code Live Server) and that students_25.json is in the same folder.",
      true
    );
    recordCount.textContent = "Showing 0 records";
  });
function renderTable(records, totalCount) {
  tableBody.innerHTML = "";

  records.forEach(function (student) {
    const row = document.createElement("tr");
    row.appendChild(makeCell(student.first_name));
    row.appendChild(makeCell(student.middle_initial));
    row.appendChild(makeCell(student.last_name));
    row.appendChild(makeCell(student.program, "badge badge-" + student.program.toLowerCase()));
    row.appendChild(makeCell(student.year_level, "year-pill"));

    tableBody.appendChild(row);
  });
  if (totalCount === 0) {
    recordCount.textContent = "Showing 0 records";
    showMessage("No matching records found.", false);
  } else {
    const start = (currentPage - 1) * PAGE_SIZE + 1;
    const end   = start + records.length - 1;
    recordCount.textContent =
      "Showing " + start + "–" + end + " of " + totalCount +
      " record" + (totalCount === 1 ? "" : "s");
    hideMessage();
  }
}
function makeCell(value, pillClass) {
  const cell = document.createElement("td");
  if (pillClass) {
    const pill = document.createElement("span");
    pill.className = pillClass;
    pill.textContent = value;
    cell.appendChild(pill);
  } else {
    cell.textContent = value;
  }
  return cell;
}
function getFilteredRecords() {
  const query   = searchInput.value.trim().toLowerCase();
  const program = programFilter.value;
  const year    = yearFilter.value;

  return allStudents.filter(function (student) {
    const matchesSearch =
      query === "" ||
      student.first_name.toLowerCase().includes(query) ||
      student.middle_initial.toLowerCase().includes(query) ||
      student.last_name.toLowerCase().includes(query) ||
      student.program.toLowerCase().includes(query);
    const matchesProgram = program === "all" || student.program === program;
    const matchesYear = year === "all" || student.year_level === Number(year);
    return matchesSearch && matchesProgram && matchesYear;
  });
}
function getSortedRecords(records) {
  const sorted = [...records];
  const option = sortSelect.value;

  switch (option) {
    case "first-asc":
      sorted.sort((a, b) => a.first_name.localeCompare(b.first_name));
      break;
    case "first-desc":
      sorted.sort((a, b) => b.first_name.localeCompare(a.first_name));
      break;
    case "last-asc":
      sorted.sort((a, b) => a.last_name.localeCompare(b.last_name));
      break;
    case "last-desc":
      sorted.sort((a, b) => b.last_name.localeCompare(a.last_name));
      break;
    case "year-asc":
      sorted.sort((a, b) => a.year_level - b.year_level);
      break;
    case "year-desc":
      sorted.sort((a, b) => b.year_level - a.year_level);
      break;
    default:
      break;
  }

  return sorted;
}
function updateTable() {
  const filtered = getFilteredRecords();
  const sorted   = getSortedRecords(filtered);
  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  if (currentPage > totalPages) {
    currentPage = totalPages;
  }
  const startIndex  = (currentPage - 1) * PAGE_SIZE;
  const pageRecords = sorted.slice(startIndex, startIndex + PAGE_SIZE);

  renderTable(pageRecords, sorted.length);
  updatePagination(totalPages, sorted.length);
}

function updatePagination(totalPages, totalCount) {
  pagination.hidden = totalCount === 0;

  pageInfo.textContent = "Page " + currentPage + " of " + totalPages;
  prevBtn.disabled = currentPage === 1;
  nextBtn.disabled = currentPage === totalPages;
}
function onControlChange() {
  currentPage = 1;
  updateTable();
}

function resetAll() {
  searchInput.value   = "";
  sortSelect.value    = "default";
  programFilter.value = "all";
  yearFilter.value    = "all";
  currentPage = 1;
  updateTable();
}
function showMessage(text, isError) {
  message.textContent = text;
  message.className = isError ? "message error" : "message";
  message.hidden = false;
}

function hideMessage() {
  message.hidden = true;
}
searchInput.addEventListener("input", onControlChange);
sortSelect.addEventListener("change", onControlChange);
programFilter.addEventListener("change", onControlChange);
yearFilter.addEventListener("change", onControlChange);
resetBtn.addEventListener("click", resetAll);

prevBtn.addEventListener("click", function () {
  if (currentPage > 1) {
    currentPage--;
    updateTable();
  }
});

nextBtn.addEventListener("click", function () {
  currentPage++;
  updateTable();
});