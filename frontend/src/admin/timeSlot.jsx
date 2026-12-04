import { useEffect, useState } from "react";
import axios from "axios";
import "./timeSlot.css";

const API_URL = "/admin_mod";

function TimeSlots() {

  const [timeSlots, setTimeSlots] = useState([]);

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    timeSlot: "",
    available: "",
  });


  // --------------------------------------------------
  // LOAD TIME SLOTS
  // --------------------------------------------------

  useEffect(() => {
    loadTimeSlots();
  }, []);


  const loadTimeSlots = async () => {

    try {

      const response = await axios.get(
        `${API_URL}/time-slots/`
      );

      setTimeSlots(response.data);

    } catch (error) {

      console.error(
        "Error loading time slots:",
        error
      );

    }
  };


  // --------------------------------------------------
  // HANDLE INPUT
  // --------------------------------------------------

  const handleChange = (event) => {

    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });

  };


  // --------------------------------------------------
  // OPEN FORM
  // --------------------------------------------------

  const openCreateForm = () => {

    setFormData({
      timeSlot: "",
      available: "",
    });

    setShowForm(true);

  };


  // --------------------------------------------------
  // CREATE TIME SLOT
  // --------------------------------------------------

  const handleSubmit = async (event) => {

    event.preventDefault();

    try {

      await axios.post(
        `${API_URL}/time-slots/create/`,
        {
          timeSlot: formData.timeSlot,
          available: Number(formData.available),
        }
      );

      setShowForm(false);

      setFormData({
        timeSlot: "",
        available: "",
      });

      await loadTimeSlots();

    } catch (error) {

      console.error(
        "Error creating time slot:",
        error
      );

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to create time slot.";

      alert(message);

    }

  };


  // --------------------------------------------------
  // DELETE TIME SLOT
  // --------------------------------------------------

  const deleteTimeSlot = async (slotId) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this time slot?"
    );

    if (!confirmDelete) {
      return;
    }

    try {

      await axios.delete(
        `${API_URL}/time-slots/delete/`,
        {
          data: {
            slotId: slotId,
          },
        }
      );

      await loadTimeSlots();

    } catch (error) {

      console.error(
        "Error deleting time slot:",
        error
      );

      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Unable to delete time slot.";

      alert(message);

    }

  };


  return (

    <div className="time-slot-page">


      {/* ==================================================
          HEADER
      ================================================== */}

      <div className="time-slot-header">

        <div>

          <h1>
            Time Slot Master
          </h1>

          <p>
            Manage class time slots and capacity
          </p>

        </div>


        <button
          className="add-time-slot-button"
          onClick={openCreateForm}
        >
          + Add Time Slot
        </button>

      </div>



      {/* ==================================================
          TIME SLOT LIST
      ================================================== */}

      <div className="time-slot-list-container">

        <div className="time-slot-list-header">

          <h2>
            Existing Time Slots
          </h2>

          <span>
            {timeSlots.length} Time Slots
          </span>

        </div>


        <table className="time-slot-table">

          <thead>

            <tr>

              <th>
                Slot ID
              </th>

              <th>
                Time Slot
              </th>

              <th>
                Maximum Classes
              </th>

              <th>
                Occupied Classes
              </th>

              <th>
                Status
              </th>

              <th>
                Action
              </th>

            </tr>

          </thead>


          <tbody>

            {timeSlots.length === 0 ? (

              <tr>

                <td colSpan="6">
                  No time slots available
                </td>

              </tr>

            ) : (

              timeSlots.map((slot) => (

                <tr key={slot.slotId}>

                  <td>
                    {slot.slotId}
                  </td>


                  <td>
                    {slot.timeSlot}
                  </td>


                  <td>
                    {slot.available}
                  </td>


                  <td>
                    {slot.occupied}
                  </td>


                  <td>

                    <span
                      className={
                        slot.isFull
                          ? "slot-status full"
                          : "slot-status available"
                      }
                    >

                      {slot.isFull
                        ? "Full"
                        : "Available"}

                    </span>

                  </td>


                  <td>

                    <button
                      className="delete-time-slot-button"
                      onClick={() =>
                        deleteTimeSlot(
                          slot.slotId
                        )
                      }
                    >
                      Delete
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>



      {/* ==================================================
          CREATE FORM
      ================================================== */}

      {showForm && (

        <div className="time-slot-modal-overlay">

          <div className="time-slot-modal">


            <div className="time-slot-modal-header">

              <h2>
                Add Time Slot
              </h2>


              <button
                className="close-button"
                onClick={() =>
                  setShowForm(false)
                }
              >
                ×
              </button>

            </div>



            <form onSubmit={handleSubmit}>


              <div className="time-slot-form-group">

                <label>
                  Time Slot
                </label>


                <input
                  type="text"
                  name="timeSlot"
                  value={formData.timeSlot}
                  onChange={handleChange}
                  placeholder="Example: 10:00 AM - 12:00 PM"
                  required
                />

              </div>



              <div className="time-slot-form-group">

                <label>
                  Maximum Classes
                </label>


                <input
                  type="number"
                  name="available"
                  value={formData.available}
                  onChange={handleChange}
                  min="1"
                  placeholder="Example: 2"
                  required
                />

              </div>



              <div className="time-slot-form-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() =>
                    setShowForm(false)
                  }
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="save-button"
                >
                  Add Time Slot
                </button>

              </div>


            </form>

          </div>

        </div>

      )}

    </div>

  );

}

export default TimeSlots;
