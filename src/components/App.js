import React, { useMemo, useState } from "react";
import moment from "moment";
import { Calendar, momentLocalizer } from "react-big-calendar";
import "./../styles/App.css";
import "react-big-calendar/lib/css/react-big-calendar.css";

const localizer = momentLocalizer(moment);

const App = () => {
  const [events, setEvents] = useState([]);
  const [filter, setFilter] = useState("All");
  const [popup, setPopup] = useState(null);
  const [selectedEventId, setSelectedEventId] = useState(null);
  const [form, setForm] = useState({
    title: "",
    location: "",
    date: moment().format("YYYY-MM-DD"),
  });

  const selectedEvent = events.find((event) => event.id === selectedEventId);

  const filteredEvents = useMemo(() => {
    const today = moment().startOf("day");

    return events.filter((event) => {
      const eventDate = moment(event.start).startOf("day");

      if (filter === "Past") return eventDate.isBefore(today);
      if (filter === "Upcoming") return !eventDate.isBefore(today);
      return true;
    });
  }, [events, filter]);

  const openCreatePopup = (date = new Date()) => {
    setForm({
      title: "",
      location: "",
      date: moment(date).format("YYYY-MM-DD"),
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
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  const saveEvent = (event) => {
    event.preventDefault();

    const title = form.title.trim();
    if (!title || !form.date) return;

    const start = moment(form.date, "YYYY-MM-DD").startOf("day").toDate();
    const end = moment(start).add(1, "day").toDate();

    if (popup === "edit") {
      setEvents((currentEvents) =>
        currentEvents.map((item) =>
          item.id === selectedEventId
            ? { ...item, title, location: form.location.trim(), start, end }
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

    setPopup(null);
  };

  const
