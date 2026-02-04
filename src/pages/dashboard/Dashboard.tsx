import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import ConnectionStatus from '../../components/ConnectionStatus';

const Dashboard: React.FC = () => {
  const { welcomeText, accentColor } = useSelector((state: RootState) => state.theme);

  return (
    <div className="flex-grow flex items-center justify-center">
      <main className="px-5 py-10 text-center">
        <h2
          className="text-4xl font-black mb-4 tracking-tight"
          style={{ color: accentColor }}
        >
          {welcomeText}
        </h2>
        <p className="text-slate-400 font-medium uppercase tracking-[0.2em] text-[10px] mb-8">
          Financial Management System
        </p>

        {/* Connection Status */}
        <div className="mt-8">
          <ConnectionStatus />
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
