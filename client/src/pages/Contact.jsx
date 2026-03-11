import { useState } from 'react';
import AppointmentForm from '../components/AppointmentForm';

export default function Contact() {
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  return (
    <div>
      <h1 className="text-2xl font-bold text-clinic-800 mb-2">Contact Us</h1>
      <div className="grid md:grid-cols-2 gap-8 mt-6">
        <div>
          <h2 className="font-semibold text-clinic-700 mb-3">Visit Us</h2>
          <p className="text-gray-600">123 Health Street, Suite 100</p>
          <p className="text-gray-600">Your City</p>
          <h2 className="font-semibold text-clinic-700 mt-4 mb-2">Hours</h2>
          <p className="text-gray-600">9 AM – 6 PM, Monday to Friday</p>
          <h2 className="font-semibold text-clinic-700 mt-4 mb-2">Phone</h2>
          <p className="text-gray-600">(555) 123-4567</p>
          <p className="text-gray-600">contact@sunriseclinic.demo</p>
        </div>
        <div>
          <h2 className="font-semibold text-clinic-700 mb-3">Book an Appointment</h2>
          {submitted ? (
            <div className="p-4 rounded-lg bg-clinic-50 border border-clinic-200 text-clinic-800">
              {submitted.confirmationMessage}
            </div>
          ) : showForm ? (
            <AppointmentForm
              onSuccess={(data) => setSubmitted(data)}
              onCancel={() => setShowForm(false)}
            />
          ) : (
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="px-4 py-2 rounded-lg bg-clinic-600 text-white font-medium hover:bg-clinic-700 transition"
            >
              Open booking form
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
