import { useEffect, useState } from "react";
import axios from "axios";
import "./payments.css";


function StudentPayments() {

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  useEffect(() => {

    const user = JSON.parse(
      localStorage.getItem("user")
    );

    const studentId =
      user?.studentId ||
      user?.student_id ||
      user?.userId ||
      user?.user_id;


    if (!studentId) {
      setError("Student information not found.");
      setLoading(false);
      return;
    }


    axios.get(
      `/student/payments/?studentId=${studentId}`
    )
      .then((response) => {

        setData(response.data);
        setLoading(false);

      })
      .catch((error) => {

        console.error(error);

        setError(
          error.response?.data?.error ||
          "Unable to load payment details."
        );

        setLoading(false);

      });

  }, []);


  if (loading) {
    return (
      <div className="student-payments-page">
        <div className="payments-loading">
          Loading payment details...
        </div>
      </div>
    );
  }


  if (error) {
    return (
      <div className="student-payments-page">

        <div className="payments-page-header">
          <h1>Payments</h1>
          <p>View your fee details and payment history.</p>
        </div>

        <div className="payments-error">
          {error}
        </div>

      </div>
    );
  }


  return (

    <div className="student-payments-page">

      {/* PAGE HEADER */}

      <div className="payments-page-header">

        <h1>Payments</h1>

        <p>
          View your fee details and payment history.
        </p>

      </div>


      {/* STUDENT / COURSE */}

      <div className="payment-course-info">

        <div>
          <span>Student</span>
          <strong>{data.studentName}</strong>
        </div>

        <div>
          <span>Student ID</span>
          <strong>{data.studentId}</strong>
        </div>

        <div>
          <span>Course</span>
          <strong>{data.courseName}</strong>
        </div>

      </div>


      {/* FEE SUMMARY */}

      <div className="payment-summary-grid">

        <div className="payment-card">

          <span>Course Fee</span>

          <strong>
            ₹{data.courseFee.toLocaleString("en-IN")}
          </strong>

        </div>


        <div className="payment-card">

          <span>Discount</span>

          <strong>
            ₹{data.discount.toLocaleString("en-IN")}
          </strong>

        </div>


        <div className="payment-card">

          <span>Net Fee</span>

          <strong>
            ₹{data.netFee.toLocaleString("en-IN")}
          </strong>

        </div>


        <div className="payment-card paid">

          <span>Paid</span>

          <strong>
            ₹{data.totalPaid.toLocaleString("en-IN")}
          </strong>

        </div>


        <div className="payment-card outstanding">

          <span>Outstanding</span>

          <strong>
            ₹{data.outstanding.toLocaleString("en-IN")}
          </strong>

        </div>

      </div>


      {/* PAYMENT DETAILS */}

      <div className="payment-details-section">

        <div className="section-title">

          <h2>Payment Details</h2>

        </div>


        <div className="payment-details-grid">

          <div className="detail-item">

            <span>Fee Mode</span>

            <strong>{data.feeMode || "-"}</strong>

          </div>


          <div className="detail-item">

            <span>Installments</span>

            <strong>
              {data.installmentNumbers || "-"}
            </strong>

          </div>


          <div className="detail-item">

            <span>Payment Mode</span>

            <strong>
              {data.paymentMode || "-"}
            </strong>

          </div>


          <div className="detail-item">

            <span>Discount Reason</span>

            <strong>
              {data.discountReason || "-"}
            </strong>

          </div>

        </div>

      </div>


      {/* PAYMENT HISTORY */}

      <div className="payment-history-section">

        <div className="section-title">

          <h2>Payment History</h2>

        </div>


        {data.payments.length === 0 ? (

          <div className="no-payments">
            No payments have been recorded yet.
          </div>

        ) : (

          <div className="payment-table-wrapper">

            <table className="payment-table">

              <thead>

                <tr>

                  <th>Receipt</th>

                  <th>Date</th>

                  <th>Mode</th>

                  <th>Transaction ID</th>

                  <th>Amount</th>

                </tr>

              </thead>


              <tbody>

                {data.payments.map((payment) => (

                  <tr key={payment.receiptNo}>

                    <td>
                      #{payment.receiptNo}
                    </td>

                    <td>
                      {payment.paymentDate}
                    </td>

                    <td>
                      {payment.paymentMode}
                    </td>

                    <td>
                      {payment.transactionId}
                    </td>

                    <td className="amount-cell">

                      ₹
                      {payment.amount.toLocaleString(
                        "en-IN"
                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );
}


export default StudentPayments;
