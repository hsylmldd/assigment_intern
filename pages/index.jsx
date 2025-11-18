import Head from 'next/head';
import Script from 'next/script';
import { useEffect, useState } from 'react';

export default function HomePage() {
  const [activeView, setActiveView] = useState('list'); // 'list' | 'form'
  const [companies, setCompanies] = useState([]);
  const [columns, setColumns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Helper: flatten nested objects into dot.notation paths
  function flattenObject(obj, parentKey = '', result = {}) {
    if (obj === null || obj === undefined) return result;
    if (Array.isArray(obj)) {
      // Represent arrays succinctly; join primitives or stringify objects
      const val = obj.every((v) => typeof v !== 'object') ? obj.join(', ') : JSON.stringify(obj);
      result[parentKey || ''] = parentKey ? val : obj; // handle top-level arrays
      return result;
    }
    if (typeof obj !== 'object') {
      if (parentKey) result[parentKey] = obj;
      return result;
    }
    for (const key of Object.keys(obj)) {
      const newKey = parentKey ? `${parentKey}.${key}` : key;
      const value = obj[key];
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        flattenObject(value, newKey, result);
      } else if (Array.isArray(value)) {
        const val = value.every((v) => typeof v !== 'object') ? value.join(', ') : JSON.stringify(value);
        result[newKey] = val;
      } else {
        result[newKey] = value;
      }
    }
    return result;
  }

  function formatValue(v) {
    if (v === null || v === undefined || v === '') return '-';
    if (typeof v === 'object') return JSON.stringify(v);
    return String(v);
  }

  // Special value resolver for canonical columns
  function getCellValue(col, row) {
    if (col === 'id') {
      const candidates = ['id', 'ID', 'Id', 'companyId', 'company_id'];
      for (const k of candidates) {
        if (row[k] !== undefined && row[k] !== null && row[k] !== '') return formatValue(row[k]);
      }
      return '-';
    }
    if (col === 'foundedYear') {
      const candidates = ['foundedYear', 'founded_year', 'year', 'established'];
      for (const k of candidates) {
        if (row[k] !== undefined && row[k] !== null && row[k] !== '') return formatValue(row[k]);
      }
      return '-';
    }
    if (col === 'headquartersCity') {
      const candidates = ['headquartersCity', 'headquarters.city', 'city'];
      for (const k of candidates) {
        if (row[k] !== undefined && row[k] !== null && row[k] !== '') return formatValue(row[k]);
      }
      return '-';
    }
    return formatValue(row[col]);
  }

  function headerLabel(col) {
    if (col === 'id') return 'ID';
    if (col === 'foundedYear') return 'Founded Year';
    if (col === 'headquartersCity') return 'Headquarters City';
    return col;
  }

  useEffect(() => {
    const controller = new AbortController();
    async function fetchCompanies() {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch('https://json-placeholder.mock.beeceptor.com/companies', {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const list = Array.isArray(data) ? data : (data?.companies || []);
        // Flatten and compute dynamic columns based on data keys
        const flattened = list.map((item) => flattenObject(item));
        const keySet = new Set();
        flattened.forEach((obj) => Object.keys(obj).forEach((k) => keySet.add(k)));
        const dynamicCols = Array.from(keySet);
        // Force canonical columns to appear; ID first
        const preferred = ['id', 'foundedYear', 'headquartersCity'];
        const orderedCols = [
          ...preferred,
          ...dynamicCols.filter((c) => !preferred.includes(c)).sort(),
        ];
        setCompanies(flattened);
        setColumns(orderedCols);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message || 'Failed to load');
      } finally {
        setLoading(false);
      }
    }
    fetchCompanies();
    return () => controller.abort();
  }, []);

  return (
    <div className="min-h-screen">
      <Head>
        <title>Company Portal</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content="Company list and registration with Alpine carousel" />
      </Head>

      {/* Alpine.js for the carousel */}
      <Script src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js" strategy="afterInteractive" />

      {/* Header / Nav */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="container-responsive flex items-center justify-between py-4">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-brand-600 text-white grid place-items-center font-bold">CP</div>
            <div>
              <h1 className="heading">Company Portal</h1>
            </div>
          </div>
          <nav className="flex items-center gap-2">
            <button
              onClick={() => setActiveView('list')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeView === 'list'
                  ? 'bg-brand-600 text-white shadow'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="hidden sm:inline">Company List</span>
              <span className="sm:hidden">List</span>
            </button>
            <button
              onClick={() => setActiveView('form')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
                activeView === 'form'
                  ? 'bg-brand-600 text-white shadow'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span className="hidden sm:inline">Registration Form</span>
              <span className="sm:hidden">Form</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <main className="container-responsive space-y-8 py-6">
        {/* Alpine.js Carousel */}
        <section className="card p-4">
          {/* Removed carousel header text as requested */}

          <div
            dangerouslySetInnerHTML={{ __html: `
              <div x-data="{ current: 0, images: [
                'https://picsum.photos/800/400?random=1',
                'https://picsum.photos/800/400?random=2',
                'https://picsum.photos/800/400?random=3',
                'https://picsum.photos/800/400?random=4'
              ], intervalId: null }" x-init="intervalId = setInterval(() => { current = (current + 1) % images.length }, 4000)" @mouseenter="clearInterval(intervalId)" @mouseleave="intervalId = setInterval(() => { current = (current + 1) % images.length }, 4000)" class="relative">
                <div class="overflow-hidden rounded-xl relative aspect-[2/1] bg-gray-100">
                  <template x-for="(img, idx) in images">
                    <img x-show="current === idx" x-transition.opacity x-bind:src="img" alt="Carousel Image" class="absolute inset-0 w-full h-full object-cover" />
                  </template>
                  <button class="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow rounded-full p-2 border border-gray-200" x-on:click="current = (current - 1 + images.length) % images.length" aria-label="Previous">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5 text-gray-700"><path d="M15.75 19.5L8.25 12l7.5-7.5"/></svg>
                  </button>
                  <button class="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white shadow rounded-full p-2 border border-gray-200" x-on:click="current = (current + 1) % images.length" aria-label="Next">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5 text-gray-700"><path d="M8.25 4.5L15.75 12 8.25 19.5"/></svg>
                  </button>
                  <div class="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
                    <template x-for="(img, idx) in images">
                      <button class="w-2.5 h-2.5 rounded-full border border-white/70" x-bind:class="current === idx ? 'bg-white' : 'bg-white/50'" x-on:click="current = idx" aria-label="Go to slide"></button>
                    </template>
                  </div>
                </div>
              </div>
            ` }}
          />
        </section>

        {/* View switcher content */}
        {activeView === 'list' ? (
          <section className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900">Company List</h2>
            </div>

            {loading && (
              <div className="py-8 text-center text-gray-600">Loading companies…</div>
            )}
            {error && (
              <div className="py-8 text-center text-red-600">Error: {error}</div>
            )}
            {!loading && !error && (
              <div className="overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg overflow-hidden text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      {columns.length === 0 ? (
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-700">No columns</th>
                      ) : (
                        columns.map((col) => (
                          <th key={col} className="px-4 py-3 text-left text-xs font-semibold text-gray-700">
                            {headerLabel(col)}
                          </th>
                        ))
                      )}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {companies.length === 0 && (
                      <tr>
                        <td className="px-4 py-6 text-center text-gray-500" colSpan={Math.max(columns.length, 1)}>No data available</td>
                      </tr>
                    )}
                    {companies.map((c, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        {columns.map((col) => (
                          <td key={col} className="px-4 py-3 text-gray-800">
                            {getCellValue(col, c)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ) : (
          <section className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg md:text-xl font-semibold text-gray-900">Company Registration</h2>
            </div>

            <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Company Name */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="companyName">Company Name</label>
                <input
                  id="companyName"
                  type="text"
                  placeholder="e.g., Acme Corp"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>

              {/* Industry Sector */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="industry">Industry Sector</label>
                <select
                  id="industry"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                >
                  <option>Technology</option>
                  <option>Finance</option>
                  <option>Healthcare</option>
                  <option>Manufacturing</option>
                  <option>Retail</option>
                </select>
              </div>

              {/* Contact Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="email">Contact Email</label>
                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>

              {/* Headquarters City */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1" htmlFor="city">Headquarters City</label>
                <input
                  id="city"
                  type="text"
                  placeholder="e.g., San Francisco"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500"
                />
              </div>

              {/* Employee Size - Radio Group */}
              <div className="md:col-span-2">
                <span className="block text-sm font-medium text-gray-700 mb-2">Employee Size</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'size1', label: '1-50' },
                    { id: 'size2', label: '51-200' },
                    { id: 'size3', label: '200+' },
                  ].map((opt) => (
                    <label key={opt.id} htmlFor={opt.id} className="cursor-pointer">
                      <input type="radio" name="employeeSize" id={opt.id} className="peer hidden" />
                      <div className="peer-checked:bg-brand-600 peer-checked:text-white bg-gray-100 text-gray-800 rounded-lg px-4 py-2 text-center text-sm border border-gray-200 hover:bg-gray-200 transition">
                        {opt.label}
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Terms */}
              <div className="md:col-span-2 flex items-start gap-3">
                <input id="terms" type="checkbox" className="mt-1 h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500" />
                <label htmlFor="terms" className="text-sm text-gray-700">I agree to the Terms and Conditions</label>
              </div>

              {/* Submit */}
              <div className="md:col-span-2 flex justify-end">
                <button type="button" className="inline-flex items-center gap-2 rounded-lg bg-brand-600 text-white px-5 py-2 text-sm font-medium shadow hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500">
                  Submit
                </button>
              </div>
            </form>
          </section>
        )}
      </main>

      {/* Footer removed as requested */}
    </div>
  );
}