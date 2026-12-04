import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import "./batch.css";

const API_URL = "/office";

function BatchManagement() {

  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // =========================================================
  // LOAD BATCHES
  // =========================================================

  useEffect(() => {

    loadBatches();

  }, []);


  // =========================================================
  // GET BATCHES
  // =========================================================

  const loadBatches = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/batches/`
      );

      console.log(
        "Batch API Response:",
        response.data
      );

      setBatches(
        Array.isArray(response.data)
          ? response.data
          : []
      );

    } catch (error) {

      console.error(
        "Error loading batches:",
        error
      );

      setError(
        error.response?.data?.error ||
        "Unable to load batches."
      );

      setBatches([]);

    } finally {

      setLoading(false);

    }
  };


  // =========================================================
  // SEARCH
  // =========================================================

  const filteredBatches = batches.filter((batch) => {

    const searchText = search.toLowerCase();

    return (

      String(
        batch.batchId || ""
      )
        .toLowerCase()
        .includes(searchText)

      ||

      String(
        batch.courseName || ""
      )
        .toLowerCase()
        .includes(searchText)

      ||

      String(
        batch.facultyName || ""
      )
        .toLowerCase()
        .includes(searchText)

    );

  });


  // =========================================================
  // DATE FORMAT
  // =========================================================

  const formatDate = (date) => {

    if (!date) {
      return "-";
    }

    const formattedDate = new Date(
      `${date}T00:00:00`
    );

    if (isNaN(formattedDate.getTime())) {
      return date;
    }

    return formattedDate.toLocaleDateString(
      "en-GB"
    );

  };


  // =========================================================
  // OPEN BATCH
  // =========================================================

  const openBatch = (batchId) => {

    navigate(
      `/office/batch/${batchId}`
    );

  };


  // =========================================================
  // PAGE
  // =========================================================

  return (

    <div className="office-batch-page">

      {/* HEADER */}

      <div className="office-batch-header">

        <div>

          <h1>
            Batch Management
          </h1>

          <p>
            Manage training batches and students
          </p>

        </div>

      </div>


      {/* SEARCH */}

      <div className="office-batch-search">

        <input
          type="text"
          placeholder="Search by Batch ID, Course or Faculty"
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

      </div>


      {/* BATCH COUNT */}

      <div className="office-batch-count">

        <h2>
          Existing Batches
        </h2>

        <span>
          {filteredBatches.length} Batches
        </span>

      </div>


      {/* ERROR */}

      {error && (

        <div className="no-batches">

          {error}

        </div>

      )}


      {/* LOADING */}

      {loading ? (

        <div className="no-batches">

          Loading batches...

        </div>

      ) : (

        /* BATCH GRID */

        <div className="office-batch-grid">

          {filteredBatches.length === 0 ? (

            <div className="no-batches">

              No batches available

            </div>

          ) : (

            filteredBatches.map((batch) => (

              <div
                className="office-batch-card"
                key={batch.batchId}
              >

                {/* CARD TOP */}

                <div className="batch-card-top">

                  <span className="batch-id">

                    {batch.batchId}

                  </span>

                  <span className="batch-status">

                    {batch.batchStatus || "-"}

                  </span>

                </div>


                {/* COURSE */}

                <h3>

                  {batch.courseName || "-"}

                </h3>


                {/* DETAILS */}

                <div className="batch-card-details">

                  {/* FACULTY */}

                  <div>

                    <span>
                      Faculty
                    </span>

                    <strong>
                      {batch.facultyName || "-"}
                    </strong>

                  </div>


                  {/* MODE */}

                  <div>

                    <span>
                      Mode
                    </span>

                    <strong>
                      {batch.mode || "-"}
                    </strong>

                  </div>


                  {/* TIME SLOT */}

                  <div>

                    <span>
                      Time Slot
                    </span>

                    <strong>
                      {batch.timeSlot || "-"}
                    </strong>

                  </div>


                  {/* START DATE */}

                  <div>

                    <span>
                      Start Date
                    </span>

                    <strong>
                      {formatDate(
                        batch.startDate
                      )}
                    </strong>

                  </div>


                  {/* END DATE */}

                  <div>

                    <span>
                      End Date
                    </span>

                    <strong>
                      {formatDate(
                        batch.endDate
                      )}
                    </strong>

                  </div>


                  {/* STUDENTS */}

                  <div>

                    <span>
                      Students
                    </span>

                    <strong>
                      {batch.studentCount ?? 0}
                    </strong>

                  </div>

                </div>


                {/* VIEW BUTTON */}

                <button
                  className="view-batch-button"
                  onClick={() =>
                    openBatch(
                      batch.batchId
                    )
                  }
                >
                  View Batch →
                </button>

              </div>

            ))

          )}

        </div>

      )}

    </div>

  );

}

export default BatchManagement;
