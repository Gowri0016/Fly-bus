import { Route, Routes } from 'react-router-dom';
import './App.css';
import AdminPanel from './Component/Adminpanel';

function App() {
  return (
    <div className="App">
      <Routes>
        <Route path='/adminpanel' element={<AdminPanel />} />
      </Routes>
      
    </div>
  );
}

export default App;
