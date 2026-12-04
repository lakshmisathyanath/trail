import { useEffect, useState } from "react";
import axios from "axios";
import "./expenses.css";

const API_URL = "/office";

function Expenses() {

    const [expenses, setExpenses] = useState([]);

    const [search, setSearch] = useState("");
    const [paymentFilter, setPaymentFilter] = useState("");

    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);

    const [expenseForm, setExpenseForm] = useState({
        paymentNo: "",
        purpose: "",
        amount: "",
        paymentMode: "Cash",
        paymentDate: new Date().toISOString().split("T")[0],
    });


    // Load expenses
    const loadExpenses = async () => {

        try {

            const response = await axios.get(
                `${API_URL}/expenses/`
            );

            setExpenses(response.data);

        } catch (error) {

            console.error("Error loading expenses:", error);

        }
    };


    useEffect(() => {

        loadExpenses();

    }, []);


    // Open Add Expense
    const openAddExpense = () => {

        setEditMode(false);

        setExpenseForm({
            paymentNo: "",
            purpose: "",
            amount: "",
            paymentMode: "Cash",
            paymentDate: new Date().toISOString().split("T")[0],
        });

        setShowModal(true);
    };


    // Open Edit Expense
    const openEditExpense = (expense) => {

        setEditMode(true);

        setExpenseForm({
            paymentNo: expense.paymentNo,
            purpose: expense.purpose,
            amount: expense.amount,
            paymentMode: expense.paymentMode,
            paymentDate: expense.paymentDate,
        });

        setShowModal(true);
    };


    // Handle form changes
    const handleChange = (e) => {

        setExpenseForm({
            ...expenseForm,
            [e.target.name]: e.target.value,
        });

    };


    // Save Expense
    const saveExpense = async (e) => {

        e.preventDefault();

        if (!expenseForm.purpose.trim()) {

            alert("Please enter the purpose");

            return;
        }


        if (
            !expenseForm.amount ||
            Number(expenseForm.amount) <= 0
        ) {

            alert("Please enter a valid amount");

            return;
        }


        if (!expenseForm.paymentDate) {

            alert("Please select the payment date");

            return;
        }


        try {

            if (editMode) {

                await axios.put(
                    `${API_URL}/expenses/`,
                    {
                        paymentNo: expenseForm.paymentNo,
                        purpose: expenseForm.purpose,
                        amount: Number(expenseForm.amount),
                        paymentMode: expenseForm.paymentMode,
                        paymentDate: expenseForm.paymentDate,
                    }
                );

                alert("Expense updated successfully");

            } else {

                await axios.post(
                    `${API_URL}/expenses/`,
                    {
                        purpose: expenseForm.purpose,
                        amount: Number(expenseForm.amount),
                        paymentMode: expenseForm.paymentMode,
                        paymentDate: expenseForm.paymentDate,
                    }
                );

                alert("Expense added successfully");
            }


            setShowModal(false);

            loadExpenses();

        } catch (error) {

            console.error(error);

            alert(
                error.response?.data?.error ||
                "Something went wrong"
            );
        }
    };


    // Delete Expense
    const deleteExpense = async (paymentNo) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this expense?"
        );

        if (!confirmDelete) {
            return;
        }


        try {

            await axios.delete(
                `${API_URL}/expenses/`,
                {
                    data: {
                        paymentNo: paymentNo,
                    },
                }
            );

            alert("Expense deleted successfully");

            loadExpenses();

        } catch (error) {

            console.error(error);

            alert(
                error.response?.data?.error ||
                "Unable to delete expense"
            );
        }
    };


    // Filter expenses
    const filteredExpenses = expenses.filter((expense) => {

        const searchText = search.toLowerCase();

        const matchesSearch =
            expense.paymentNo
                .toString()
                .includes(searchText) ||
            expense.purpose
                .toLowerCase()
                .includes(searchText);

        const matchesPayment =
            paymentFilter === "" ||
            expense.paymentMode === paymentFilter;

        return (
            matchesSearch &&
            matchesPayment
        );
    });


    // Calculate total expense
    const totalExpense = filteredExpenses.reduce(
        (total, expense) =>
            total + Number(expense.amount),
        0
    );


    return (
        <div className="expense-page">

            {/* Header */}

            <div className="expense-header">

                <div>

                    <h1>
                        Expense Management
                    </h1>

                    <p>
                        Manage and track office expenses
                    </p>

                </div>


                <button
                    className="add-expense-btn"
                    onClick={openAddExpense}
                >
                    + Add Expense
                </button>

            </div>


            {/* Summary */}

            <div className="expense-summary">

                <div className="summary-card">

                    <span>
                        Total Expenses
                    </span>

                    <strong>
                        ₹ {totalExpense.toLocaleString("en-IN")}
                    </strong>

                </div>


                <div className="summary-card">

                    <span>
                        Total Transactions
                    </span>

                    <strong>
                        {filteredExpenses.length}
                    </strong>

                </div>

            </div>


            {/* Filters */}

            <div className="expense-filters">

                <input
                    type="text"
                    placeholder="Search payment no or purpose..."
                    value={search}
                    onChange={(e) =>
                        setSearch(e.target.value)
                    }
                />


                <select
                    value={paymentFilter}
                    onChange={(e) =>
                        setPaymentFilter(e.target.value)
                    }
                >

                    <option value="">
                        All Payment Modes
                    </option>

                    <option value="Cash">
                        Cash
                    </option>

                    <option value="UPI">
                        UPI
                    </option>

                    <option value="GPay">
                        GPay
                    </option>

                    <option value="Bank">
                        Bank
                    </option>

                    <option value="Card">
                        Card
                    </option>

                </select>

            </div>


            {/* Expense Table */}

            <div className="expense-table-container">

                <table className="expense-table">

                    <thead>

                        <tr>

                            <th>
                                Payment No
                            </th>

                            <th>
                                Date
                            </th>

                            <th>
                                Purpose
                            </th>

                            <th>
                                Amount
                            </th>

                            <th>
                                Payment Mode
                            </th>

                            <th>
                                Actions
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        {filteredExpenses.length === 0 ? (

                            <tr>

                                <td
                                    colSpan="6"
                                    className="no-data"
                                >
                                    No expenses found
                                </td>

                            </tr>

                        ) : (

                            filteredExpenses.map(
                                (expense) => (

                                    <tr
                                        key={
                                            expense.paymentNo
                                        }
                                    >

                                        <td>
                                            {expense.paymentNo}
                                        </td>

                                        <td>
                                            {expense.paymentDate}
                                        </td>

                                        <td>
                                            {expense.purpose}
                                        </td>

                                        <td className="expense-amount">

                                            ₹{" "}
                                            {Number(
                                                expense.amount
                                            ).toLocaleString(
                                                "en-IN"
                                            )}

                                        </td>

                                        <td>
                                            {expense.paymentMode}
                                        </td>

                                        <td>

                                            <button
                                                className="edit-expense-btn"
                                                onClick={() =>
                                                    openEditExpense(
                                                        expense
                                                    )
                                                }
                                            >
                                                Edit
                                            </button>


                                            <button
                                                className="delete-expense-btn"
                                                onClick={() =>
                                                    deleteExpense(
                                                        expense.paymentNo
                                                    )
                                                }
                                            >
                                                Delete
                                            </button>

                                        </td>

                                    </tr>

                                )
                            )

                        )}

                    </tbody>

                </table>

            </div>


            {/* Add / Edit Modal */}

            {showModal && (

                <div
                    className="modal-overlay"
                    onClick={() =>
                        setShowModal(false)
                    }
                >

                    <div
                        className="expense-modal"
                        onClick={(e) =>
                            e.stopPropagation()
                        }
                    >

                        <div className="modal-header">

                            <h3>

                                {editMode
                                    ? "Edit Expense"
                                    : "Add Expense"}

                            </h3>


                            <button
                                className="close-btn"
                                onClick={() =>
                                    setShowModal(false)
                                }
                            >
                                ×
                            </button>

                        </div>


                        <form
                            onSubmit={saveExpense}
                        >

                            <label>
                                Purpose
                            </label>

                            <input
                                type="text"
                                name="purpose"
                                value={
                                    expenseForm.purpose
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Enter expense purpose"
                            />


                            <label>
                                Amount
                            </label>

                            <input
                                type="number"
                                name="amount"
                                value={
                                    expenseForm.amount
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Enter amount"
                                min="1"
                            />


                            <label>
                                Payment Mode
                            </label>

                            <select
                                name="paymentMode"
                                value={
                                    expenseForm.paymentMode
                                }
                                onChange={
                                    handleChange
                                }
                            >

                                <option value="Cash">
                                    Cash
                                </option>

                                <option value="UPI">
                                    UPI
                                </option>

                                <option value="GPay">
                                    GPay
                                </option>

                                <option value="Bank">
                                    Bank
                                </option>

                                <option value="Card">
                                    Card
                                </option>

                            </select>


                            <label>
                                Payment Date
                            </label>

                            <input
                                type="date"
                                name="paymentDate"
                                value={
                                    expenseForm.paymentDate
                                }
                                onChange={
                                    handleChange
                                }
                            />


                            <button
                                type="submit"
                                className="save-expense-btn"
                            >

                                {editMode
                                    ? "Update Expense"
                                    : "Save Expense"}

                            </button>

                        </form>

                    </div>

                </div>

            )}

        </div>
    );
}

export default Expenses;
