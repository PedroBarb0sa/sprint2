export default function CivicPointsCard({ icon: Icon, label, value, color, bg }) {
  return (
    <div className={`${bg || "bg-orange-50"} rounded-xl p-6 flex flex-col gap-3`}>
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color || "bg-orange-100"}`}>
        <Icon className="w-5 h-5 text-orange-600" />
      </div>
      <div>
        <p className="text-2xl font-bold text-gray-800">{value}</p>
        <p className="text-gray-500 text-sm mt-0.5">{label}</p>
      </div>
    </div>
  );
}
