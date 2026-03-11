import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div>
      <section className="text-center py-12 md:py-16">
        <h1 className="text-3xl md:text-4xl font-bold text-clinic-800 mb-4">
          Welcome to Sunrise Family Clinic
        </h1>
        <p className="text-gray-600 max-w-xl mx-auto mb-8">
          Quality care for you and your family. We offer general consultation, child care,
          vaccinations, and blood tests. Open Monday–Friday, 9 AM – 6 PM.
        </p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link
            to="/services"
            className="px-5 py-2.5 rounded-lg bg-clinic-600 text-white font-medium hover:bg-clinic-700 transition"
          >
            Our Services
          </Link>
          <Link
            to="/contact"
            className="px-5 py-2.5 rounded-lg border border-clinic-600 text-clinic-700 font-medium hover:bg-clinic-50 transition"
          >
            Contact Us
          </Link>
        </div>
      </section>
      <section className="grid md:grid-cols-3 gap-6 mt-12">
        {[
          { title: 'General Consultation', desc: 'Routine check-ups and health advice.' },
          { title: 'Child Care', desc: 'Pediatric care and wellness visits.' },
          { title: 'Vaccinations & Tests', desc: 'Vaccinations and blood tests available.' },
        ].map((item) => (
          <div
            key={item.title}
            className="p-6 rounded-xl bg-white border border-clinic-100 shadow-sm"
          >
            <h2 className="font-semibold text-clinic-800 mb-2">{item.title}</h2>
            <p className="text-sm text-gray-600">{item.desc}</p>
          </div>
        ))}
      </section>
      <p className="text-center text-sm text-gray-500 mt-10">
        Have a question? Use the chat bubble in the bottom-right corner to talk to our AI assistant.
      </p>
    </div>
  );
}
