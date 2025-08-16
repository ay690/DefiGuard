import React from 'react';
import { Button } from 'react-bootstrap';
import { useWeb3 } from '../../contexts/Web3Context';
import { useSelector } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';

const ConnectWalletButton = () => {
  const { isConnected, connectWallet } = useWeb3();
  const { account } = useSelector((state) => state.wallet);
  const navigate = useNavigate();
  const location = useLocation();

  const handleConnect = async () => {
    try {
      await connectWallet();
      // Only redirect if not already on the wallet page
      if (!location.pathname.includes('/wallet')) {
        navigate('/wallet');
      }
    } catch (error) {
      console.error('Failed to connect wallet:', error);
    }
  };

  // Don't show anything if not connected and not on the wallet page
  if (!isConnected && !location.pathname.includes('/wallet')) {
    return (
      <Button 
        variant="outline-light" 
        className="ms-3"
        onClick={handleConnect}
      >
        Connect Wallet
      </Button>
    );
  }

  // Show connected status in header
  if (isConnected) {
    return (
      <div className="d-flex align-items-center">
        <Button 
          variant="outline-light" 
          className="me-2"
          onClick={() => navigate('/wallet')}
        >
          {`${account.substring(0, 6)}...${account.substring(38)}`}
        </Button>
      </div>
    );
  }

  return null;
};

export default ConnectWalletButton;
