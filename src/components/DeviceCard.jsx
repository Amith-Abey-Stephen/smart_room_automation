import { FaLightbulb, FaRegLightbulb, FaFan } from "react-icons/fa";

const DeviceCard = ({ status, onToggle, name="Smart Light", iconType="light" }) => {
  return (
    <div className="glass-card p-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div 
          className={`p-4 rounded-full flex items-center justify-center transition-all duration-500
            ${status ? 'bg-primary/20 text-primary' : 'bg-surface text-textMuted'}`}
        >
          {iconType === 'fan' ? (
             <FaFan className={`w-8 h-8 transition-all ${status ? 'animate-spin drop-shadow-[0_0_15px_rgba(139,92,246,0.8)]' : ''}`} />
          ) : status ? (
            <FaLightbulb className="w-8 h-8 filter drop-shadow-[0_0_15px_rgba(139,92,246,0.8)]" />
          ) : (
            <FaRegLightbulb className="w-8 h-8" />
          )}
        </div>
        <div>
          <h3 className="text-xl font-semibold">{name}</h3>
          <p className="text-sm text-textMuted mt-1">
            Status: <span className={status ? 'text-primary font-medium' : ''}>{status ? 'ON' : 'OFF'}</span>
          </p>
        </div>
      </div>

      <button
        onClick={onToggle}
        className={`relative w-16 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300
          ${status ? 'bg-primary' : 'bg-surface border border-white/10'}`}
      >
        <div
          className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300
            ${status ? 'translate-x-8' : 'translate-x-0'}`}
        />
      </button>
    </div>
  );
};

export default DeviceCard;
