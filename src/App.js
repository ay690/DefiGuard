import React from 'react';
import { Provider } from 'react-redux';
import { Web3Provider } from './contexts/Web3Context';
import { store } from './store/store';
import {
  createBrowserRouter,
  RouterProvider,
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useNavigate
} from "react-router-dom";

import './App.css';
import './assets/css/responsive.css';
import './assets/css/style.css';
import './assets/css/wallet.css';

import Home from "./pages/home";
import Services from './pages/services';
import About from './pages/about';
import Features from './pages/features';
import Team from './pages/team';
import Blog from './pages/blog';
import Contact from './pages/contact';
import Wallet from './pages/Wallet';
import ConnectWalletButton from './components/wallet/ConnectWalletButton';

function AppContent() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/wallet" element={<Wallet />} />
      <Route path="/services" element={<Services />} />
      <Route path="/about" element={<About />} />
      <Route path="/features" element={<Features />} />
      <Route path="/team" element={<Team />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/contact" element={<Contact />} />
    </Routes>
  );
}

function App() {
  return (
    <Provider store={store}>
      <Web3Provider>
        <Router>
          <header className="bg-dark text-white p-3">
            <div className="container">
              <div className="d-flex justify-content-between align-items-center">
                <ConnectWalletButton />
              </div>
            </div>
          </header>
          <main>
            <AppContent />
          </main>
        </Router>
      </Web3Provider>
    </Provider>
  );
}

export default App;

// <div className="App">
//   <header className="App-header">
//     <img src={logo} className="App-logo" alt="logo" />
//     <p>
//       Edit <code>src/App.js</code> and save to reload.
//     </p>
//     <a
//       className="App-link"
//       href="https://reactjs.org"
//       target="_blank"
//       rel="noopener noreferrer"
//     >
//       Learn React
//     </a>
//   </header>
// </div>
