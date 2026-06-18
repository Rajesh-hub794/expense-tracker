const form = document.getElementById("expense-form");
const expenseList = document.getElementById("expense-list");

const totalElement = document.getElementById("total");
const monthTotalElement = document.getElementById("monthTotal");
const transactionCountElement = document.getElementById("transactionCount");
const topCategoryElement = document.getElementById("topCategory");

const darkModeBtn = document.getElementById("darkModeBtn");
const toggleThemeBtn = document.getElementById("toggleThemeBtn");

const downloadBtn = document.getElementById("downloadBtn");
const downloadBtn2 = document.getElementById("downloadBtn2");

const searchInput = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");

const emptyChartMessage = document.getElementById("emptyChartMessage");

let expenses = JSON.parse(localStorage.getItem("expenses")) || [];
let chart = null;

/* ---------------------------
   SAVE
--------------------------- */

function saveExpenses() {
    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );
}

/* ---------------------------
   THEME
--------------------------- */

function updateThemeButtons() {

    const isLight =
        document.body.classList.contains("light-mode");

    const text = isLight
        ? "Switch to Dark"
        : "Switch to Light";

    const icon = isLight
        ? "fas fa-moon"
        : "fas fa-sun";

    document.getElementById("themeText").textContent =
        text;

    document.querySelector("#darkModeBtn i").className =
        icon;

    if (document.getElementById("themeText2")) {

        document.getElementById("themeText2").textContent =
            text;

        document.querySelector("#toggleThemeBtn i").className =
            icon;
    }
}

function toggleTheme() {

    document.body.classList.toggle("light-mode");

    localStorage.setItem(
        "theme",
        document.body.classList.contains("light-mode")
            ? "light"
            : "dark"
    );

    updateThemeButtons();
    updateChart();
}

darkModeBtn.addEventListener(
    "click",
    toggleTheme
);

if (toggleThemeBtn) {
    toggleThemeBtn.addEventListener(
        "click",
        toggleTheme
    );
}

if (
    localStorage.getItem("theme") === "light"
) {
    document.body.classList.add("light-mode");
}

updateThemeButtons();

/* ---------------------------
   ADD EXPENSE
--------------------------- */

form.addEventListener("submit", (e) => {

    e.preventDefault();

    const desc =
        document.getElementById("desc")
        .value.trim();

    const amount =
        parseFloat(
            document.getElementById("amount")
            .value
        );

    const category =
        document.getElementById("category")
        .value;

    const date =
        document.getElementById("date")
        .value;

    if (
        !desc ||
        !amount ||
        !date
    ) {
        alert("Please fill all fields.");
        return;
    }

    expenses.push({
        id: Date.now(),
        desc,
        amount,
        category,
        date
    });

    saveExpenses();
    renderExpenses();

    form.reset();
});

/* ---------------------------
   DELETE
--------------------------- */

function deleteExpense(id) {

    const confirmDelete =
        confirm(
            "Delete this expense?"
        );

    if (!confirmDelete) return;

    expenses =
        expenses.filter(
            exp => exp.id !== id
        );

    saveExpenses();
    renderExpenses();
}

/* ---------------------------
   EDIT
--------------------------- */

function editExpense(id) {

    const expense =
        expenses.find(
            exp => exp.id === id
        );

    if (!expense) return;

    const newDesc =
        prompt(
            "Description",
            expense.desc
        );

    if (newDesc === null) return;

    const newAmount =
        prompt(
            "Amount",
            expense.amount
        );

    if (newAmount === null) return;

    const newCategory =
        prompt(
            "Category (Food, Travel, Shopping, Bills, Entertainment, Other)",
            expense.category
        );

    if (newCategory === null) return;

    expense.desc =
        newDesc.trim();

    expense.amount =
        Number(newAmount);

    expense.category =
        newCategory;

    saveExpenses();
    renderExpenses();
}

/* ---------------------------
   STATS
--------------------------- */

function updateStats() {

    const total =
        expenses.reduce(
            (sum, item) =>
                sum + Number(item.amount),
            0
        );

    totalElement.textContent =
        `₹${total.toFixed(2)}`;

    transactionCountElement.textContent =
        expenses.length;

    const currentMonth =
        new Date().getMonth();

    const currentYear =
        new Date().getFullYear();

    const monthTotal =
        expenses
            .filter(item => {

                const d =
                    new Date(item.date);

                return (
                    d.getMonth() === currentMonth &&
                    d.getFullYear() === currentYear
                );
            })
            .reduce(
                (sum, item) =>
                    sum + Number(item.amount),
                0
            );

    monthTotalElement.textContent =
        `₹${monthTotal.toFixed(2)}`;

    document.getElementById(
        "monthlySummary"
    ).textContent =
        `₹${monthTotal.toFixed(2)}`;

    calculateTopCategory();
}

/* ---------------------------
   TOP CATEGORY
--------------------------- */

function calculateTopCategory() {

    const totals = {};

    expenses.forEach(exp => {

        totals[exp.category] =
            (totals[exp.category] || 0)
            + Number(exp.amount);
    });

    let max = 0;
    let top = "-";

    for (const category in totals) {

        if (totals[category] > max) {

            max = totals[category];
            top = category;
        }
    }

    topCategoryElement.textContent =
        top;
}

/* ---------------------------
   CHART
--------------------------- */

function updateChart() {

    const canvas =
        document.getElementById(
            "expenseChart"
        );

    if (expenses.length === 0) {

        canvas.style.display = "none";
        emptyChartMessage.style.display =
            "block";

        if (chart) {
            chart.destroy();
            chart = null;
        }

        return;
    }

    canvas.style.display = "block";
    emptyChartMessage.style.display =
        "none";

    const categories = [
        "Food",
        "Travel",
        "Shopping",
        "Bills",
        "Entertainment",
        "Other"
    ];

    const values =
        categories.map(cat => {

            return expenses
                .filter(
                    e => e.category === cat
                )
                .reduce(
                    (sum, e) =>
                        sum + Number(e.amount),
                    0
                );
        });

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: categories,

            datasets: [{
                data: values,

                backgroundColor: [
                    "#3B82F6",
                    "#10B981",
                    "#F43F5E",
                    "#F59E0B",
                    "#8B5CF6",
                    "#6B7280"
                ],

                borderWidth: 0
            }]
        },

        options: {

            responsive: true,

            plugins: {

                legend: {

                    labels: {

                        color:
                            document.body.classList.contains(
                                "light-mode"
                            )
                                ? "#111827"
                                : "#ffffff"
                    }
                }
            }
        }
    });
}

/* ---------------------------
   RENDER TABLE
--------------------------- */

function renderExpenses() {

    expenseList.innerHTML = "";

    const search =
        searchInput.value
        .toLowerCase();

    const filter =
        filterCategory.value;

    const filtered =
        expenses.filter(exp => {

            const matchSearch =
                exp.desc
                .toLowerCase()
                .includes(search);

            const matchCategory =
                filter === "all"
                || exp.category === filter;

            return (
                matchSearch &&
                matchCategory
            );
        });

    if (
        filtered.length === 0
    ) {

        expenseList.innerHTML = `
        <tr>
            <td colspan="6"
                style="text-align:center;padding:30px;">
                No expenses found
            </td>
        </tr>
        `;
    }

    filtered.forEach(
        (expense, index) => {

        expenseList.innerHTML += `
        <tr>

            <td>${index + 1}</td>

            <td>${expense.desc}</td>

            <td>${expense.category}</td>

            <td>₹${expense.amount}</td>

            <td>${expense.date}</td>

            <td>

                <button
                    class="edit-btn"
                    onclick="editExpense(${expense.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteExpense(${expense.id})">
                    Delete
                </button>

            </td>

        </tr>
        `;
    });

    updateStats();
    updateChart();
}

/* ---------------------------
   SEARCH
--------------------------- */

searchInput.addEventListener(
    "input",
    renderExpenses
);

/* ---------------------------
   FILTER
--------------------------- */

filterCategory.addEventListener(
    "change",
    renderExpenses
);

/* ---------------------------
   CSV DOWNLOAD
--------------------------- */

function downloadCSV() {

    let csv =
        "Description,Category,Amount,Date\n";

    expenses.forEach(exp => {

        csv +=
            `${exp.desc},${exp.category},${exp.amount},${exp.date}\n`;
    });

    const blob =
        new Blob(
            [csv],
            {
                type: "text/csv"
            }
        );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;
    a.download = "expenses.csv";

    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    URL.revokeObjectURL(url);
}

downloadBtn.addEventListener(
    "click",
    downloadCSV
);

if (downloadBtn2) {

    downloadBtn2.addEventListener(
        "click",
        downloadCSV
    );
}

/* ---------------------------
   INITIAL LOAD
--------------------------- */

renderExpenses();