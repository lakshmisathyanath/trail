import { useEffect, useState } from "react";
import axios from "axios";
import "./course.css";

function Course() {

  const API_URL = "/admin_mod";

  const [courses, setCourses] = useState([]);
  const [topics, setTopics] = useState([]);

  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showDetails, setShowDetails] = useState(false);

  const [formData, setFormData] = useState({
    courseId: "",
    courseName: "",
    category: "Regular",
    duration: "",
    durationUnit: "Hours",
    fees: "",
    status: "Available",
  });

  const [topicList, setTopicList] = useState([]);


  // =========================================
  // GET COURSES
  // =========================================

  useEffect(() => {
    getCourses();
  }, []);


  async function getCourses() {

    try {

      const response = await axios.get(
        `${API_URL}/courses/`
      );

      setCourses(response.data);

    } catch (error) {

      console.error(
        "Error loading courses:",
        error
      );

    }
  }


  // =========================================
  // VIEW COURSE
  // =========================================

  async function handleViewCourse(course) {

    try {

      const response = await axios.get(
        `${API_URL}/topics/?courseId=${course.courseId}`
      );

      /*
        Keep only topics belonging to
        the selected course.
      */

      const courseTopics = response.data.filter(
        (topic) =>
          String(topic.courseId) ===
          String(course.courseId)
      );

      setSelectedCourse({
        ...course,
        topics: courseTopics,
      });

      setShowDetails(true);

    } catch (error) {

      console.error(
        "Error loading course details:",
        error
      );

    }
  }


  // =========================================
  // HANDLE COURSE FORM
  // =========================================

  function handleChange(event) {

    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }


  // =========================================
  // ADD COURSE
  // =========================================

  function handleAddCourse() {

    setEditMode(false);

    setFormData({
      courseId: "",
      courseName: "",
      category: "Regular",
      duration: "",
      durationUnit: "Hours",
      fees: "",
      status: "Available",
    });

    setTopicList([]);

    setShowForm(true);
  }


  // =========================================
  // ADD TOPIC
  // =========================================

  function addTopic() {

    setTopicList([
      ...topicList,
      {
        topicId: "",
        topic: "",
        topicModules: "",
        duration: "",
      },
    ]);
  }


  // =========================================
  // UPDATE TOPIC
  // =========================================

  function handleTopicChange(index, event) {

    const { name, value } = event.target;

    const updatedTopics = [...topicList];

    updatedTopics[index][name] = value;

    setTopicList(updatedTopics);
  }


  // =========================================
  // REMOVE TOPIC
  // =========================================

  function removeTopic(index) {

    const updatedTopics = topicList.filter(
      (_, topicIndex) =>
        topicIndex !== index
    );

    setTopicList(updatedTopics);
  }


  // =========================================
  // EDIT COURSE
  // =========================================

  async function handleEditCourse(course) {

    try {

      const response = await axios.get(
        `${API_URL}/topics/?courseId=${course.courseId}`
      );

      /*
        IMPORTANT:
        Only load topics belonging to
        this particular course.
      */

      const courseTopics = response.data.filter(
        (topic) =>
          String(topic.courseId) ===
          String(course.courseId)
      );

      setTopics(courseTopics);

      setTopicList(
        courseTopics.map((topic) => ({
          topicId: topic.topicId,
          topic: topic.topic,
          topicModules: topic.topicModules,
          duration: topic.duration,
        }))
      );

    } catch (error) {

      console.error(
        "Error loading topics:",
        error
      );

      setTopicList([]);

    }


    setFormData({
      courseId: course.courseId,
      courseName: course.courseName,
      category: course.category,
      duration: course.duration,
      durationUnit: course.durationUnit,
      fees: course.fees,
      status: course.status,
    });

    setShowDetails(false);
    setSelectedCourse(null);

    setEditMode(true);
    setShowForm(true);
  }


  // =========================================
  // SAVE COURSE
  // =========================================

  async function handleSubmit(event) {

    event.preventDefault();

    try {

      let courseId = formData.courseId;


      // =====================================
      // UPDATE COURSE
      // =====================================

      if (editMode) {

        await axios.put(
          `${API_URL}/courses/update/`,
          formData
        );

      }


      // =====================================
      // CREATE COURSE
      // =====================================

      else {

        const response = await axios.post(
          `${API_URL}/courses/create/`,
          {
            courseName: formData.courseName,
            category: formData.category,
            duration: formData.duration,
            durationUnit: formData.durationUnit,
            fees: formData.fees,
            status: formData.status,
          }
        );


        /*
          Backend generates the Course ID.
        */

        courseId =
          response.data.courseId ||
          response.data.course_id;
      }


      // =====================================
      // SAVE TOPICS
      // =====================================

      for (const topic of topicList) {


        // ===================================
        // EXISTING TOPIC
        // ===================================

        if (topic.topicId) {

          await axios.put(
            `${API_URL}/topics/update/`,
            {
              topicId: topic.topicId,
              courseId: courseId,
              topic: topic.topic,
              topicModules: topic.topicModules,
              duration: topic.duration,
            }
          );

        }


        // ===================================
        // NEW TOPIC
        // ===================================

        else {

          await axios.post(
            `${API_URL}/topics/create/`,
            {
              courseId: courseId,
              topic: topic.topic,
              topicModules: topic.topicModules,
              duration: topic.duration,
            }
          );

        }

      }


      // =====================================
      // SUCCESS
      // =====================================

      alert(
        editMode
          ? "Course updated successfully"
          : "Course created successfully"
      );


      setShowForm(false);
      setEditMode(false);
      setTopicList([]);


      setFormData({
        courseId: "",
        courseName: "",
        category: "Regular",
        duration: "",
        durationUnit: "Hours",
        fees: "",
        status: "Available",
      });


      getCourses();

    } catch (error) {

      console.error(
        "Error saving course:",
        error
      );

      console.error(
        "Server response:",
        error.response?.data
      );


      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Error saving course.";


      alert(message);
    }
  }


  // =========================================
  // DELETE COURSE
  // =========================================

  async function handleRemoveCourse(courseId) {

    const confirmDelete =
      window.confirm(
        "Are you sure you want to delete this course?"
      );

    if (!confirmDelete) {
      return;
    }


    try {

      await axios.delete(
        `${API_URL}/courses/delete/`,
        {
          data: {
            courseId: courseId,
          },
        }
      );


      setShowDetails(false);
      setSelectedCourse(null);

      getCourses();

    } catch (error) {

      console.error(
        "Error deleting course:",
        error
      );


      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Error deleting course.";


      alert(message);
    }
  }


  // =========================================
  // CANCEL FORM
  // =========================================

  function handleCancel() {

    setFormData({
      courseId: "",
      courseName: "",
      category: "Regular",
      duration: "",
      durationUnit: "Hours",
      fees: "",
      status: "Available",
    });

    setTopicList([]);

    setEditMode(false);
    setShowForm(false);
  }


  // =========================================
  // RETURN
  // =========================================

  return (

    <div className="course-page">


      {/* =====================================
          COURSE HEADER
      ===================================== */}

      <div className="course-header">

        <div>

          <h1>
            Course Management
          </h1>

          <p>
            Manage courses and syllabus topics.
          </p>

        </div>


        <button
          className="add-course-button"
          onClick={handleAddCourse}
        >
          + Add Course
        </button>

      </div>


      {/* =====================================
          COURSE LIST
      ===================================== */}

      <div className="course-list-container">

        <div className="course-list-header">

          <h2>
            Existing Courses
          </h2>

          <span>
            {courses.length} Courses
          </span>

        </div>


        {courses.length === 0 ? (

          <div className="no-courses">
            No courses available.
          </div>

        ) : (

          <table>

            <thead>

              <tr>

                <th>
                  Course ID
                </th>

                <th>
                  Course Name
                </th>

                <th>
                  Category
                </th>

                <th>
                  Duration
                </th>

                <th>
                  Fees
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

              {courses.map((course) => (

                <tr
                  key={course.courseId}
                >

                  <td>
                    {course.courseId}
                  </td>

                  <td>
                    {course.courseName}
                  </td>

                  <td>
                    {course.category}
                  </td>

                  <td>
                    {course.duration}{" "}
                    {course.durationUnit}
                  </td>

                  <td>
                    ₹{course.fees}
                  </td>

                  <td>
                    {course.status}
                  </td>

                  <td>

                    <button
                      className="view-button"
                      onClick={() =>
                        handleViewCourse(course)
                      }
                    >
                      View
                    </button>

                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        )}

      </div>


      {/* =====================================
          CREATE / EDIT COURSE POPUP
      ===================================== */}

      {showForm && (

        <div className="course-form-overlay">

          <div className="course-form-modal">


            {/* MODAL HEADER */}

            <div className="course-modal-header">

              <div>

                <h2>
                  {editMode
                    ? "Edit Course"
                    : "Add Course"}
                </h2>

                <p>
                  {editMode
                    ? "Update course and syllabus details."
                    : "Create a new course and add syllabus topics."}
                </p>

              </div>


              <button
                type="button"
                className="close-modal-button"
                onClick={handleCancel}
              >
                ✕
              </button>

            </div>


            <form onSubmit={handleSubmit}>


              {/* =================================
                  COURSE DETAILS
              ================================= */}

              <div className="form-row">

                <div className="form-group">

                  <label>
                    Course Name
                  </label>

                  <input
                    type="text"
                    name="courseName"
                    value={formData.courseName}
                    onChange={handleChange}
                    placeholder="Enter course name"
                    required
                  />

                </div>


                <div className="form-group">

                  <label>
                    Category
                  </label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >

                    <option value="Regular">
                      Regular
                    </option>

                    <option value="Addon">
                      Addon
                    </option>

                    <option value="Corp">
                      Corp
                    </option>

                  </select>

                </div>

              </div>


              {/* DURATION + FEES */}

              <div className="form-row">

                <div className="form-group">

                  <label>
                    Duration
                  </label>

                  <div className="duration-group">

                    <input
                      type="number"
                      name="duration"
                      value={formData.duration}
                      onChange={handleChange}
                      placeholder="Duration"
                      required
                    />

                    <select
                      name="durationUnit"
                      value={formData.durationUnit}
                      onChange={handleChange}
                    >

                      <option value="Hours">
                        Hours
                      </option>

                      <option value="Days">
                        Days
                      </option>

                      <option value="Months">
                        Months
                      </option>

                    </select>

                  </div>

                </div>


                <div className="form-group">

                  <label>
                    Fees
                  </label>

                  <input
                    type="number"
                    name="fees"
                    value={formData.fees}
                    onChange={handleChange}
                    placeholder="Enter fees"
                    required
                  />

                </div>

              </div>


              {/* STATUS */}

              <div className="form-row">

                <div className="form-group">

                  <label>
                    Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >

                    <option value="Available">
                      Available
                    </option>

                    <option value="Not Available">
                      Not Available
                    </option>

                  </select>

                </div>

              </div>


              {/* =================================
                  TOPICS
              ================================= */}

              <div className="topic-section">

                <div className="topic-header">

                  <div>

                    <h2>
                      Syllabus Topics
                    </h2>

                    <p>
                      Add topics and modules for this course.
                    </p>

                  </div>


                  <button
                    type="button"
                    className="add-topic-button"
                    onClick={addTopic}
                  >
                    + Add Topic
                  </button>

                </div>


                {topicList.length === 0 && (

                  <div className="no-topics">

                    No topics added yet.

                    <br />

                    Click <b>+ Add Topic</b> to add
                    syllabus topics.

                  </div>

                )}


                {topicList.map(
                  (topic, index) => (

                    <div
                      className="topic-card"
                      key={
                        topic.topicId ||
                        `new-topic-${index}`
                      }
                    >


                      {/* TOPIC HEADER */}

                      <div className="topic-card-header">

                        <h3>
                          Topic {index + 1}
                        </h3>


                        <button
                          type="button"
                          className="remove-topic-button"
                          onClick={() =>
                            removeTopic(index)
                          }
                        >
                          Remove
                        </button>

                      </div>


                      {/* TOPIC NAME + DURATION */}

                      <div className="topic-fields-row">

                        <div className="topic-field">

                          <label>
                            Topic Name
                          </label>

                          <input
                            type="text"
                            name="topic"
                            value={topic.topic}
                            onChange={(event) =>
                              handleTopicChange(
                                index,
                                event
                              )
                            }
                            placeholder="Enter topic name"
                            required
                          />

                        </div>


                        <div className="topic-field">

                          <label>
                            Duration (Hours)
                          </label>

                          <input
                            type="number"
                            name="duration"
                            value={topic.duration}
                            onChange={(event) =>
                              handleTopicChange(
                                index,
                                event
                              )
                            }
                            placeholder="Hours"
                            required
                          />

                        </div>

                      </div>


                      {/* TOPIC MODULES */}

                      <div className="topic-modules-field">

                        <label>
                          Topic Modules
                        </label>

                        <input
                          type="text"
                          name="topicModules"
                          value={
                            topic.topicModules
                          }
                          onChange={(event) =>
                            handleTopicChange(
                              index,
                              event
                            )
                          }
                          placeholder="Enter modules"
                        />

                      </div>

                    </div>

                  )
                )}

              </div>


              {/* =================================
                  FORM BUTTONS
              ================================= */}

              <div className="form-buttons">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={handleCancel}
                >
                  Cancel
                </button>


                <button
                  type="submit"
                  className="save-button"
                >
                  {editMode
                    ? "Update Course"
                    : "Save Course"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}


      {/* =====================================
          VIEW COURSE POPUP
      ===================================== */}

      {showDetails &&
        selectedCourse && (

          <div className="course-modal-overlay">

            <div className="course-modal">


              {/* MODAL HEADER */}

              <div className="course-modal-header">

                <div>

                  <h2>
                    Course Details
                  </h2>

                  <p>
                    Complete course and syllabus information
                  </p>

                </div>


                <button
                  type="button"
                  className="close-modal-button"
                  onClick={() => {

                    setShowDetails(false);
                    setSelectedCourse(null);

                  }}
                >
                  ✕
                </button>

              </div>


              {/* =================================
                  COURSE DETAILS
              ================================= */}

              <div className="course-details-grid">

                <div>

                  <label>
                    Course ID
                  </label>

                  <p>
                    {selectedCourse.courseId}
                  </p>

                </div>


                <div>

                  <label>
                    Course Name
                  </label>

                  <p>
                    {selectedCourse.courseName}
                  </p>

                </div>


                <div>

                  <label>
                    Category
                  </label>

                  <p>
                    {selectedCourse.category}
                  </p>

                </div>


                <div>

                  <label>
                    Duration
                  </label>

                  <p>
                    {selectedCourse.duration}{" "}
                    {selectedCourse.durationUnit}
                  </p>

                </div>


                <div>

                  <label>
                    Fees
                  </label>

                  <p>
                    ₹{selectedCourse.fees}
                  </p>

                </div>


                <div>

                  <label>
                    Status
                  </label>

                  <p>
                    {selectedCourse.status}
                  </p>

                </div>

              </div>


              {/* =================================
                  SYLLABUS
              ================================= */}

              <div className="course-topics-details">

                <h3>
                  Syllabus Topics
                </h3>


                {selectedCourse.topics.length === 0 ? (

                  <div className="no-topics">
                    No topics added for this course.
                  </div>

                ) : (

                  selectedCourse.topics.map(
                    (topic, index) => (

                      <div
                        className="topic-detail-card"
                        key={topic.topicId}
                      >

                        <div className="topic-number">

                          {String(index + 1).padStart(
                            2,
                            "0"
                          )}

                        </div>


                        <div className="topic-detail-content">

                          <h4>
                            {topic.topic}
                          </h4>


                          <p>

                            <strong>
                              Modules:
                            </strong>{" "}

                            {topic.topicModules ||
                              "No modules added"}

                          </p>


                          <p>

                            <strong>
                              Duration:
                            </strong>{" "}

                            {topic.duration} Hours

                          </p>

                        </div>

                      </div>

                    )
                  )

                )}

              </div>


              {/* =================================
                  VIEW ACTIONS
              ================================= */}

              <div className="course-view-actions">

                <button
                  type="button"
                  className="edit-button"
                  onClick={() =>
                    handleEditCourse(
                      selectedCourse
                    )
                  }
                >
                  Edit
                </button>


                <button
                  type="button"
                  className="remove-button"
                  onClick={() =>
                    handleRemoveCourse(
                      selectedCourse.courseId
                    )
                  }
                >
                  Delete
                </button>


                <button
                  type="button"
                  className="close-details-button"
                  onClick={() => {

                    setShowDetails(false);
                    setSelectedCourse(null);

                  }}
                >
                  Close
                </button>

              </div>

            </div>

          </div>

        )}

    </div>
  );
}

export default Course;
