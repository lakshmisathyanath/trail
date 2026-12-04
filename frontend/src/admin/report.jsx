import { useEffect, useState } from "react";
import axios from "axios";
import "./report.css";

function Report() {

  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [fees, setFees] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [defaulters, setDefaulters] = useState([]);

  const [loading, setLoading] = useState(true);


  // LOAD ALL REPORT DATA
  const loadReport = async () => {

    try {

      setLoading(true);

      const studentsResponse = await axios.get(
        "/office/students/"
      );

      const batchesResponse = await axios.get(
        "/office/batches/"
      );

      const feesResponse = await axios.get(
        "/office/fees/students/"
      );

      const expensesResponse = await axios.get(
        "/office/expenses/"
      );

      const defaultersResponse = await axios.get(
        "/office/fees/pending/"
      );


      setStudents(
        studentsResponse.data
      );

      setBatches(
        batchesResponse.data
      );

      setFees(
        feesResponse.data
      );

      setExpenses(
        expensesResponse.data
      );

      setDefaulters(
        defaultersResponse.data
      );

    } catch (error) {

      console.error(
        "Report loading error:",
        error
      );

    } finally {

      setLoading(false);

    }

  };


  useEffect(() => {

    loadReport();

    const interval = setInterval(
      loadReport,
      30000
    );

    return () => clearInterval(interval);

  }, []);


  // --------------------------------
  // SUMMARY
  // --------------------------------

  const totalStudents =
    students.length;


  const totalBatches =
    batches.length;


  const feesCollected =
    fees.reduce(
      (total, student) =>
        total + Number(student.paid || 0),
      0
    );


  const totalExpenses =
    expenses.reduce(
      (total, expense) =>
        total + Number(expense.amount || 0),
      0
    );


  const totalPayable =
    fees.reduce(
      (total, student) =>
        total + Number(student.payableFee || 0),
      0
    );


  const totalPending =
    fees.reduce(
      (total, student) =>
        total + Number(student.balance || 0),
      0
    );


  return (

    <div className="report-page">

      {/* PAGE HEADER */}

      <div className="report-header">

        <div>

          <h1>Reports</h1>

          <p>
            Complete overview of students,
            batches, fees and expenses
          </p>

        </div>

        <button
          className="report-refresh-button"
          onClick={loadReport}
        >
          ↻ Refresh
        </button>

      </div>


      {/* LOADING */}

      {loading && (
        <div className="report-loading">
          Loading report data...
        </div>
      )}


      {/* SUMMARY CARDS */}

      <div className="report-summary">

        <div className="report-summary-card">

          <div className="report-card-icon">
            ♙
          </div>

          <div>

            <span>
              Total Students
            </span>

            <h2>
              {totalStudents}
            </h2>

          </div>

        </div>


        <div className="report-summary-card">

          <div className="report-card-icon">
            ▤
          </div>

          <div>

            <span>
              Active Batches
            </span>

            <h2>
              {totalBatches}
            </h2>

          </div>

        </div>


        <div className="report-summary-card">

          <div className="report-card-icon">
            ₹
          </div>

          <div>

            <span>
              Fees Collected
            </span>

            <h2>
              ₹{feesCollected.toLocaleString()}
            </h2>

          </div>

        </div>


        <div className="report-summary-card">

          <div className="report-card-icon">
            ₹
          </div>

          <div>

            <span>
              Total Expenses
            </span>

            <h2>
              ₹{totalExpenses.toLocaleString()}
            </h2>

          </div>

        </div>

      </div>


      {/* FEE SUMMARY */}

      <div className="report-mini-summary">

        <div>

          <span>
            Total Payable
          </span>

          <strong>
            ₹{totalPayable.toLocaleString()}
          </strong>

        </div>


        <div>

          <span>
            Total Collected
          </span>

          <strong>
            ₹{feesCollected.toLocaleString()}
          </strong>

        </div>


        <div>

          <span>
            Pending Fees
          </span>

          <strong className="pending-text">
            ₹{totalPending.toLocaleString()}
          </strong>

        </div>


        <div>

          <span>
            Defaulters
          </span>

          <strong className="pending-text">
            {defaulters.length}
          </strong>

        </div>

      </div>


      {/* -------------------------------- */}
      {/* BATCH REPORT */}
      {/* -------------------------------- */}

      <div className="report-section">

        <div className="report-section-header">

          <div>

            <h2>
              Batch-wise Student Report
            </h2>

            <p>
              Current active batches and their
              student count.
            </p>

          </div>

        </div>


        <div className="report-table-wrapper">

          <table className="report-table">

            <thead>

              <tr>

                <th>
                  Batch ID
                </th>

                <th>
                  Course
                </th>

                <th>
                  Faculty
                </th>

                <th>
                  Mode
                </th>

                <th>
                  Start Date
                </th>

                <th>
                  Students
                </th>

                <th>
                  Status
                </th>

              </tr>

            </thead>


            <tbody>

              {batches.length === 0 ? (

                <tr>

                  <td
                    colSpan="7"
                    className="empty-report"
                  >
                    No active batches found.
                  </td>

                </tr>

              ) : (

                batches.map((batch) => (

                  <tr key={batch.batchId}>

                    <td>
                      {batch.batchId}
                    </td>

                    <td>
                      {batch.courseName}
                    </td>

                    <td>
                      {batch.facultyName || "-"}
                    </td>

                    <td>
                      {batch.mode}
                    </td>

                    <td>
                      {batch.startDate}
                    </td>

                    <td>

                      <strong>
                        {batch.studentCount}
                      </strong>

                    </td>

                    <td>

                      <span className="status-badge">
                        {batch.batchStatus}
                      </span>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* -------------------------------- */}
      {/* FEE REPORT */}
      {/* -------------------------------- */}

      <div className="report-section">

        <div className="report-section-header">

          <div>

            <h2>
              Fee Report
            </h2>

            <p>
              Complete student-wise fee status.
            </p>

          </div>

        </div>


        <div className="report-table-wrapper">

          <table className="report-table">

            <thead>

              <tr>

                <th>
                  Student ID
                </th>

                <th>
                  Student Name
                </th>

                <th>
                  Batch
                </th>

                <th>
                  Course
                </th>

                <th>
                  Course Fees
                </th>

                <th>
                  Discount
                </th>

                <th>
                  Payable
                </th>

                <th>
                  Paid
                </th>

                <th>
                  Balance
                </th>

              </tr>

            </thead>


            <tbody>

              {fees.length === 0 ? (

                <tr>

                  <td
                    colSpan="9"
                    className="empty-report"
                  >
                    No fee records found.
                  </td>

                </tr>

              ) : (

                fees.map((fee) => (

                  <tr key={fee.studentId}>

                    <td>
                      {fee.studentId}
                    </td>

                    <td>
                      {fee.studentName}
                    </td>

                    <td>
                      {fee.batchId}
                    </td>

                    <td>
                      {fee.courseName}
                    </td>

                    <td>
                      ₹{Number(
                        fee.courseFees || 0
                      ).toLocaleString()}
                    </td>

                    <td>
                      ₹{Number(
                        fee.discount || 0
                      ).toLocaleString()}
                    </td>

                    <td>
                      ₹{Number(
                        fee.payableFee || 0
                      ).toLocaleString()}
                    </td>

                    <td className="paid-text">

                      ₹{Number(
                        fee.paid || 0
                      ).toLocaleString()}

                    </td>

                    <td>

                      {Number(fee.balance || 0) > 0 ? (

                        <span className="balance-pending">

                          ₹{Number(
                            fee.balance
                          ).toLocaleString()}

                        </span>

                      ) : (

                        <span className="balance-clear">

                          Paid

                        </span>

                      )}

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* -------------------------------- */}
      {/* EXPENSE REPORT */}
      {/* -------------------------------- */}

      <div className="report-section">

        <div className="report-section-header">

          <div>

            <h2>
              Expense Report
            </h2>

            <p>
              All expenses recorded by the office.
            </p>

          </div>

        </div>


        <div className="report-table-wrapper">

          <table className="report-table">

            <thead>

              <tr>

                <th>
                  Payment No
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
                  Payment Date
                </th>

              </tr>

            </thead>


            <tbody>

              {expenses.length === 0 ? (

                <tr>

                  <td
                    colSpan="5"
                    className="empty-report"
                  >
                    No expenses found.
                  </td>

                </tr>

              ) : (

                expenses.map((expense) => (

                  <tr key={expense.paymentNo}>

                    <td>
                      {expense.paymentNo}
                    </td>

                    <td>
                      {expense.purpose}
                    </td>

                    <td className="expense-amount">

                      ₹{Number(
                        expense.amount || 0
                      ).toLocaleString()}

                    </td>

                    <td>
                      {expense.paymentMode}
                    </td>

                    <td>
                      {expense.paymentDate}
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* -------------------------------- */}
      {/* DEFAULTER REPORT */}
      {/* -------------------------------- */}

      <div className="report-section">

        <div className="report-section-header">

          <div>

            <h2>
              Defaulter List
            </h2>

            <p>
              Students who have pending fees.
            </p>

          </div>

          <div className="defaulter-count">

            {defaulters.length} Pending

          </div>

        </div>


        <div className="report-table-wrapper">

          <table className="report-table">

            <thead>

              <tr>

                <th>
                  Student ID
                </th>

                <th>
                  Student Name
                </th>

                <th>
                  Batch
                </th>

                <th>
                  Course
                </th>

                <th>
                  Payable
                </th>

                <th>
                  Paid
                </th>

                <th>
                  Pending
                </th>

              </tr>

            </thead>


            <tbody>

              {defaulters.length === 0 ? (

                <tr>

                  <td
                    colSpan="7"
                    className="empty-report"
                  >
                    No pending fee students found.
                  </td>

                </tr>

              ) : (

                defaulters.map((student) => (

                  <tr key={student.studentId}>

                    <td>
                      {student.studentId}
                    </td>

                    <td>
                      {student.studentName}
                    </td>

                    <td>
                      {student.batchId}
                    </td>

                    <td>
                      {student.courseName}
                    </td>

                    <td>
                      ₹{Number(
                        student.payableFee || 0
                      ).toLocaleString()}
                    </td>

                    <td className="paid-text">
                      ₹{Number(
                        student.paid || 0
                      ).toLocaleString()}
                    </td>

                    <td>

                      <span className="balance-pending">

                        ₹{Number(
                          student.balance || 0
                        ).toLocaleString()}

                      </span>

                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>


      {/* -------------------------------- */}
      {/* STUDENT LIST */}
      {/* -------------------------------- */}

      <div className="report-section">

        <div className="report-section-header">

          <div>

            <h2>
              Student Report
            </h2>

            <p>
              Complete list of registered students.
            </p>

          </div>

        </div>


        <div className="report-table-wrapper">

          <table className="report-table">

            <thead>

              <tr>

                <th>
                  Student ID
                </th>

                <th>
                  Student Name
                </th>

                <th>
                  Batch
                </th>

                <th>
                  Phone
                </th>

                <th>
                  Qualification
                </th>

                <th>
                  Join Date
                </th>

                <th>
                  Mode
                </th>

              </tr>

            </thead>


            <tbody>

              {students.length === 0 ? (

                <tr>

                  <td
                    colSpan="7"
                    className="empty-report"
                  >
                    No students found.
                  </td>

                </tr>

              ) : (

                students.map((student) => (

                  <tr key={student.studentId}>

                    <td>
                      {student.studentId}
                    </td>

                    <td>
                      {student.studentName}
                    </td>

                    <td>
                      {student.batchId}
                    </td>

                    <td>
                      {student.phone}
                    </td>

                    <td>
                      {student.qualification || "-"}
                    </td>

                    <td>
                      {student.joinDate}
                    </td>

                    <td>
                      {student.mode}
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>

  );
}

export default Report;
