import '../styles/RegisterClient.css';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { CustomerForm } from './CustomerForm';

export function RegisterClient() {

  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <CustomerForm />
      </div>
    </div>
  );
}
