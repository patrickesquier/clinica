import Layout from './components/Layout';
import { ClinicProvider } from './contexts/ClinicContext';

export default function App() {
  return (
    <ClinicProvider>
      <Layout />
    </ClinicProvider>
  );
}
