const services = [
  { name: 'General consultation', description: 'Routine check-ups, health screenings, and general medical advice.' },
  { name: 'Child care', description: 'Pediatric visits, growth monitoring, and child wellness.' },
  { name: 'Vaccinations', description: 'Immunization for children and adults per recommended schedules.' },
  { name: 'Blood tests', description: 'Lab work and blood tests with quick turnaround.' },
];

export default function Services() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-clinic-800 mb-2">Our Services</h1>
      <p className="text-gray-600 mb-8">
        Sunrise Family Clinic offers the following services. Book an appointment via the chatbot or Contact page.
      </p>
      <ul className="space-y-4">
        {services.map((s) => (
          <li
            key={s.name}
            className="p-5 rounded-xl bg-white border border-clinic-100 shadow-sm"
          >
            <h2 className="font-semibold text-clinic-700">{s.name}</h2>
            <p className="text-sm text-gray-600 mt-1">{s.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
