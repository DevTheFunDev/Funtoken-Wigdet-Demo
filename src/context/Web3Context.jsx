import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { ethers } from 'ethers'
import { paymentService, FUN_TOKEN_ADDRESS, FUN_TOKEN_DECIMALS } from '../services/PaymentService'

const Web3Context = createContext(null)

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)'
]

export function Web3Provider({ children }) {
  const [account, setAccount] = useState(null)
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [funBalance, setFunBalance] = useState('0')
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState(null)
  const [chainId, setChainId] = useState(null)

  const isMetaMaskInstalled = () => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined'
  }

  const connectWallet = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      setError('Please install MetaMask to use this feature')
      window.open('https://metamask.io/download/', '_blank')
      return false
    }

    setIsConnecting(true)
    setError(null)

    try {
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      })

      if (accounts.length === 0) {
        throw new Error('No accounts found')
      }

      const browserProvider = new ethers.BrowserProvider(window.ethereum)
      const userSigner = await browserProvider.getSigner()
      const network = await browserProvider.getNetwork()

      setProvider(browserProvider)
      setSigner(userSigner)
      setAccount(accounts[0])
      setChainId(Number(network.chainId))

      await updateFunBalance(browserProvider, accounts[0])
      await paymentService.initProvider()

      setIsConnecting(false)
      return true
    } catch (err) {
      console.error('Connection error:', err)
      setError(err.message || 'Failed to connect wallet')
      setIsConnecting(false)
      return false
    }
  }, [])

  const disconnectWallet = useCallback(() => {
    setAccount(null)
    setProvider(null)
    setSigner(null)
    setFunBalance('0')
    setChainId(null)
    setError(null)
  }, [])

  const updateFunBalance = async (providerInstance, userAddress) => {
    try {
      const funContract = new ethers.Contract(FUN_TOKEN_ADDRESS, ERC20_ABI, providerInstance)
      const balance = await funContract.balanceOf(userAddress)
      const formattedBalance = ethers.formatUnits(balance, FUN_TOKEN_DECIMALS)
      setFunBalance(formattedBalance)
      return formattedBalance
    } catch (err) {
      console.error('Error fetching FUN balance:', err)
      setFunBalance('0')
      return '0'
    }
  }

  // Send FUN tokens to a specific address
  const sendFunTokens = async (amount, recipientAddress) => {
    if (!signer || !account) {
      throw new Error('Wallet not connected')
    }

    if (!paymentService.isValidAddress(recipientAddress)) {
      throw new Error('Invalid recipient address')
    }

    if (chainId !== 1) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0x1' }]
        })
      } catch (switchError) {
        throw new Error('Please switch to Ethereum Mainnet to send FUN tokens')
      }
    }

    try {
      const funContract = new ethers.Contract(FUN_TOKEN_ADDRESS, ERC20_ABI, signer)
      const amountInUnits = ethers.parseUnits(amount.toString(), FUN_TOKEN_DECIMALS)

      const balance = await funContract.balanceOf(account)
      if (balance < amountInUnits) {
        throw new Error(`Insufficient FUN balance. You have ${ethers.formatUnits(balance, FUN_TOKEN_DECIMALS)} FUN`)
      }

      const tx = await funContract.transfer(recipientAddress, amountInUnits)
      const receipt = await tx.wait()

      await updateFunBalance(provider, account)

      return {
        success: true,
        hash: receipt.hash,
        blockNumber: receipt.blockNumber
      }
    } catch (err) {
      console.error('Transfer error:', err)
      throw new Error(err.message || 'Transaction failed')
    }
  }

  // Listen for account changes
  useEffect(() => {
    if (!isMetaMaskInstalled()) return

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet()
      } else if (accounts[0] !== account) {
        setAccount(accounts[0])
        if (provider) {
          updateFunBalance(provider, accounts[0])
        }
      }
    }

    const handleChainChanged = (newChainId) => {
      setChainId(parseInt(newChainId, 16))
      window.location.reload()
    }

    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

    window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
      if (accounts.length > 0) {
        connectWallet()
      }
    })

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum.removeListener('chainChanged', handleChainChanged)
    }
  }, [account, provider, connectWallet, disconnectWallet])

  const value = {
    account,
    provider,
    signer,
    funBalance,
    isConnecting,
    error,
    chainId,
    isMetaMaskInstalled: isMetaMaskInstalled(),
    connectWallet,
    disconnectWallet,
    sendFunTokens,
    updateFunBalance: () => provider && account && updateFunBalance(provider, account),
    paymentService
  }

  return (
    <Web3Context.Provider value={value}>
      {children}
    </Web3Context.Provider>
  )
}

export function useWeb3() {
  const context = useContext(Web3Context)
  if (!context) {
    throw new Error('useWeb3 must be used within a Web3Provider')
  }
  return context
}

export default Web3Context
