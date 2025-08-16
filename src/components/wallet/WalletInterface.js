import React, { useState } from 'react';
import { Button, Card, Form, Alert, Spinner, Tabs, Tab } from 'react-bootstrap';
import { useWeb3 } from '../../contexts/Web3Context';
import { useSelector, useDispatch } from 'react-redux';
import { addTransaction } from '../../store/slices/walletSlice';

const WalletInterface = () => {
  const [activeTab, setActiveTab] = useState('receive');
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [txHash, setTxHash] = useState('');
  const [error, setError] = useState('');
  const [copySuccess, setCopySuccess] = useState(false);

  const { connectWallet, sendTransaction, isConnected } = useWeb3();
  const { account, balance, isLoading, error: walletError } = useSelector((state) => state.wallet);
  const dispatch = useDispatch();

  const handleConnectWallet = async () => {
    setError('');
    try {
      await connectWallet();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSendTransaction = async (e) => {
    e.preventDefault();
    if (!isConnected || !account) {
      setError('Please connect your wallet first');
      return;
    }

    if (!amount || !recipient) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setIsSending(true);
      setError('');
      
      const receipt = await sendTransaction(recipient, amount);
      
      // Update local state with the transaction
      dispatch(addTransaction({
        hash: receipt.transactionHash,
        to: recipient,
        from: account,
        value: amount,
        timestamp: new Date().toISOString(),
      }));
      
      setTxHash(receipt.transactionHash);
      setAmount('');
      setRecipient('');
    } catch (err) {
      console.error('Transaction failed:', err);
      setError(err.message || 'Failed to send transaction');
    } finally {
      setIsSending(false);
    }
  };

  const copyToClipboard = () => {
    if (!account) return;
    navigator.clipboard.writeText(account);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  // Format ETH balance to 4 decimal places
  const formattedBalance = parseFloat(balance).toFixed(4);

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '300px' }}>
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );
  }

  return (
    <Card className="shadow">
      <Card.Header className="bg-primary text-white">
        <h5 className="mb-0">Ethereum Wallet</h5>
      </Card.Header>
      <Card.Body>
        {!isConnected ? (
          <div className="text-center">
            <Button 
              variant="primary" 
              onClick={handleConnectWallet}
              disabled={isLoading}
            >
              {isLoading ? 'Connecting...' : 'Connect Wallet'}
            </Button>
            {walletError && (
              <Alert variant="danger" className="mt-3">
                {walletError}
              </Alert>
            )}
          </div>
        ) : (
          <>
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6>Your Wallet Address:</h6>
                <Button 
                  variant="outline-secondary" 
                  size="sm" 
                  onClick={copyToClipboard}
                >
                  {copySuccess ? 'Copied!' : 'Copy'}
                </Button>
              </div>
              <div className="p-2 bg-light rounded text-truncate">
                {account}
              </div>
              <div className="mt-3">
                <h6>Balance: {formattedBalance} ETH</h6>
              </div>
            </div>

            <Tabs
              activeKey={activeTab}
              onSelect={(k) => {
                setActiveTab(k);
                setError('');
                setTxHash('');
              }}
              className="mb-3"
            >
              <Tab eventKey="receive" title="Receive">
                <div className="mt-3">
                  <h6>Your Wallet Address:</h6>
                  <div className="p-3 bg-light rounded text-center">
                    <div className="mb-2">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${account}`} 
                        alt="QR Code" 
                        className="img-fluid mx-auto d-block"
                        style={{ maxWidth: '200px' }}
                      />
                    </div>
                    <div className="text-truncate">{account}</div>
                  </div>
                  <p className="text-muted mt-2 small">
                    Share this address to receive payments
                  </p>
                </div>
              </Tab>
              
              <Tab eventKey="send" title="Send">
                <Form onSubmit={handleSendTransaction} className="mt-3">
                  <Form.Group className="mb-3">
                    <Form.Label>Recipient Address</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="0x..."
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      disabled={isSending}
                    />
                  </Form.Group>
                  
                  <Form.Group className="mb-3">
                    <Form.Label>Amount (ETH)</Form.Label>
                    <Form.Control
                      type="number"
                      step="any"
                      min="0"
                      placeholder="0.00"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      disabled={isSending}
                    />
                  </Form.Group>
                  
                  {error && <Alert variant="danger">{error}</Alert>}
                  {txHash && (
                    <Alert variant="success">
                      Transaction sent!{' '}
                      <a 
                        href={`https://sepolia.etherscan.io/tx/${txHash}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="alert-link"
                      >
                        View on Etherscan
                      </a>
                    </Alert>
                  )}
                  
                  <Button 
                    variant="primary" 
                    type="submit" 
                    disabled={isSending || !amount || !recipient}
                    className="w-100"
                  >
                    {isSending ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                        Sending...
                      </>
                    ) : (
                      'Send ETH'
                    )}
                  </Button>
                </Form>
              </Tab>
            </Tabs>
          </>
        )}
      </Card.Body>
    </Card>
  );
};

export default WalletInterface;
