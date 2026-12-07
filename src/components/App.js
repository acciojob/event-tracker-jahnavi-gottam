import React, { useState } from "react";
import moment from "moment";
import { Calendar, momentLocalizer } from "react-big-calendar";
import "./../styles/App.css";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = momentLocalizer(moment);

const App = () => {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("All");
  const [popup, setPopup] = useState("");
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    location: "",
    date: moment().format("YYYY-MM-DD"),
  });

  const selectedEvent = events.find(
    (event) => event.id === selectedEventId
  );

  const filteredEvents = events.filter((event) => {
    const isPast = moment(event.start)
      .startOf("day")
      .isBefore(moment().startOf("day"));

    if (filter === "Past") return isPast;
    if (filter === "Upcoming") return !isPast;
    return true;
  });

  const openCreatePopup = (date) => {
    setForm({
      title: "",
      location: "",
      date: moment(date || new Date()).format("YYYY-MM-DD"),
    });
    setSelectedEventId(null);
    setPopup("create");
  };

  const openEventPopup = (event) => {
    setSelectedEventId(event.id);
    setPopup("details");
  };

  const openEditPopup = () => {
    if (!selectedEvent) return;

    setForm({
      title: selectedEvent.title,
      location: selectedEvent.location || "",
      date: moment(selectedEvent.start).format("YYYY-MM-DD"),
    });
    setPopup("edit");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  };

  const saveEvent = (event) => {
    event.preventDefault();

    const title = form.title.trim();
    if (!title) return;

    const start = moment(form.date, "YYYY-MM-DD").startOf("day").toDate();
    const end = moment(start).add(1, "day").toDate();

    if (popup === "edit") {
      setEvents((currentEvents) =>
        currentEvents.map((item) =>
          item.id === selectedEventId
            ? {
                ...item,
                title,
                location: form.location.trim(),
                start,
                end,
              }
            : item
        )
      );
    } else {
      setEvents((currentEvents) => [
        ...currentEvents,
        {
          id: `${Date.now()}-${Math.random()}`,
          title,
          location: form.location.trim(),
          start,
          end,
          allDay: true,
        },
      ]);
    }

    setPopup("");
  };

  const deleteEvent = () => {
    setEvents((currentEvents) =>
      currentEvents.filter((event) => event.id !== selectedEventId)
    );
    setSelectedEventId(null);
    setPopup("");
  };

  const eventStyleGetter = (event) => {
    const isPast = moment(event.start)
      .startOf("day")
      .isBefore(moment().startOf("day"));

    return {
      className: isPast ? "event-past" : "event-upcoming",
      style: {
        backgroundColor: isPast
          ? "rgb(222, 105, 135)"
          : "rgb(140, 189, 76)",
        border: "none",
        color: "#ffffff",
      },
    };
  };

  return (
    <div>
      {/* Do not remove the main div */}

      <main className="event-tracker">
        <header className="event-tracker__header">
          <div>
            <h1>Event Tracker</h1>
            <p>Create, edit, delete, and filter events.</p>
          </div>

          <button
            type="button"
            className="btn create-event-button"
            onClick={() => openCreatePopup()}
          >
            Create Event
          </button>
        </header>

        <div className="event-tracker__toolbar">
          <div className="event-filters">
            {["All", "Past", "Upcoming"].map((filterName) => (
              <button
                type="button"
                key={filterName}
                className={`btn filter-button ${
                  filter === filterName ? "active" : ""
                }`}
                onClick={() => setFilter(filterName)}
              >
                {filterName}
              </button>
            ))}
          </div>
        </div>

        <section className="calendar-container">
          <Calendar
            localizer={localizer}
            events={filteredEvents}
            startAccessor="start"
            endAccessor="end"
            titleAccessor="title"
            views={["month"]}
            defaultView="month"
            selectable
            onSelectSlot={(slotInfo) => openCreatePopup(slotInfo.start)}
            onSelectEvent={openEventPopup}
            eventPropGetter={eventStyleGetter}
          />
        </section>

        {popup && (
          <div
            className="mm-popup__overlay"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setPopup("");
            }}
          >
            <section
              className="mm-popup__box"
              role="dialog"
              aria-modal="true"
              aria-labelledby="event-popup-title"
            >
              {popup === "details" && selectedEvent ? (
                <>
                  <header className="mm-popup__box__header">
                    <h2 id="event-popup-title">{selectedEvent.title}</h2>
                  </header>

                  <div className="mm-popup__box__body">
                    <p>
                      <strong>Date:</strong>{" "}
                      {moment(selectedEvent.start).format("MMMM D, YYYY")}
                    </p>
                    {selectedEvent.location && (
                      <p>
                        <strong>Location:</strong> {selectedEvent.location}
                      </p>
                    )}
                  </div>

                  <footer className="mm-popup__box__footer">
                    <div className="mm-popup__box__footer__right-space">
                      <button
                        type="button"
                        className="mm-popup__btn mm-popup__btn--danger"
                        onClick={deleteEvent}
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        className="mm-popup__btn mm-popup__btn--info"
                        onClick={openEditPopup}
                      >
                        Edit
                      </button>
                    </div>
                  </footer>
                </>
              ) : (
                <form onSubmit={saveEvent}>
                  <header className="mm-popup__box__header">
                    <h2 id="event-popup-title">
                      {popup === "edit" ? "Edit Event" : "Create Event"}
                    </h2>
                  </header>

                  <div className="mm-popup__box__body event-form">
                    <label>
                      Event Title
                      <input
                        autoFocus
                        name="title"
                        type="text"
                        placeholder="Event Title"
                        value={form.title}
                        onChange={handleChange}
                        required
                      />
                    </label>

                    <label>
                      Event Location
                      <input
                        name="location"
                        type="text"
                        placeholder="Event Location"
                        value={form.location}
                        onChange={handleChange}
                      />
                    </label>

                    <label>
                      Date
                      <input
                        name="date"
                        type="date"
                        value={form.date}
                        onChange={handleChange}
                        required
                      />
                    </label>
                  </div>

                  <footer className="mm-popup__box__footer">
                    <div className="mm-popup__box__footer__right-space">
                      <button
                        type="button"
                        className="mm-popup__btn cancel-button"
                        onClick={() => setPopup("")}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="mm-popup__btn"
                        disabled={!form.title.trim()}
                      >
                        Save
                      </button>
                    </div>
                  </footer>
                </form>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
