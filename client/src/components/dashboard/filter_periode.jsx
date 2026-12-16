import { OPSI_PERIODE } from '../../utils/dashboard';

export default function FilterPeriode({ nilai, onUbah }) {
  return (
    <div role="tablist" aria-label="Periode" className="inline-flex rounded-xl bg-white p-1 text-xs shadow-sm">
      {OPSI_PERIODE.map((o) => (
        <button
          key={o.key}
          type="button"
          role="tab"
          aria-selected={nilai === o.key}
          onClick={() => onUbah(o.key)}
          className={`rounded-lg px-3 py-1.5 font-medium transition ${
            nilai === o.key ? 'bg-[#3E7642] text-white' : 'text-gray-500 hover:bg-gray-100'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}