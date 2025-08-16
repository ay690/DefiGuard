import React, { useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useWeb3 } from '../contexts/Web3Context';
import { useSelector } from 'react-redux';
import WalletInterface from '../components/wallet/WalletInterface';
import '../assets/css/wallet.css';
import { FiArrowLeft, FiLogOut } from 'react-icons/fi';

const Wallet = () => {
  const navigate = useNavigate();
  const { isConnected, disconnectWallet } = useWeb3();
  const { account } = useSelector((state) => state.wallet);

  // Redirect to home if not connected
  React.useEffect(() => {
    if (!isConnected) {
      navigate('/');
    }
  }, [isConnected, navigate]);

  const handleDisconnect = async () => {
    await disconnectWallet();
    navigate('/');
  };
  
  if (!isConnected) {
    return null; // Will redirect due to useEffect
  }



  return (
    <div className="wallet-page">
      <Container className="py-4">
        <Row className="justify-content-center">
          <Col md={10} lg={8} xl={6}>
            <Card className="wallet-card">
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <button 
                    onClick={() => navigate('/')}
                    className="btn btn-outline-secondary btn-sm d-flex align-items-center"
                  >
                    <FiArrowLeft className="me-1" /> Back
                  </button>
                  <h2 className="mb-0 text-center flex-grow-1">My Wallet</h2>
                  <div style={{ width: '80px' }}></div> {/* Spacer for alignment */}
                </div>
                
                <div className="wallet-address mb-4 p-3 bg-light rounded text-center">
                  <small className="text-muted d-block mb-1">Wallet Address</small>
                  <div className="d-flex align-items-center justify-content-center">
                    <span className="font-monospace">
                      {`${account.substring(0, 8)}...${account.substring(36)}`}
                    </span>
                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText(account);
                      }}
                      className="btn btn-sm btn-link text-decoration-none"
                      title="Copy to clipboard"
                    >
                      <i className="bi bi-clipboard"></i>
                    </button>
                  </div>
                </div>
                
                <WalletInterface />
                
                <div className="text-center mt-4">
                  <button 
                    onClick={handleDisconnect}
                    className="btn btn-outline-danger d-inline-flex align-items-center"
                  >
                    <FiLogOut className="me-2" /> Disconnect Wallet
                  </button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Wallet;
