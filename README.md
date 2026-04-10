# Se-Cure

Se-Cure is a Web3 messenger focused on privacy and security. It uses end-to-end encryption so only you and the person you're messaging can read your chats. No servers, no data collection—just pure peer-to-peer communication.

## 🚀 Features

- **Zero-Trust Architecture**: We don't have a backend. Your messages never touch our servers in plaintext.
- **Client-Side Encryption**: Messages are encrypted using TweetNaCl (X25519) before they even leave your browser.
- **Web3 Identity**: Log in with your MetaMask wallet. No email or phone number required.
- **Persistent Storage**: All your chats and keys stay in your browser's IndexedDB, locked by a password you choose.
- **Customizable Themes**: Choose from over 20 different cyberpunk and minimal themes to make the app yours.

## 🛠️ Tech Stack

- **Framework**: Next.js 14
- **Blockchain**: Polygon (Amoy Testnet)
- **Messaging**: XMTP Protocol
- **Cryptography**: TweetNaCl.js
- **Styling**: Tailwind CSS + CSS Variables

## 💻 Getting Started

1. **Clone the repo**
   ```bash
   git clone https://github.com/MR-Raj-Hans/Se-Cure.git
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env.local` file and add your RPC URL and contract address (refer to `.env.local.example`).

4. **Run the app**
   ```bash
   npm run dev
   ```

## 🔒 Security

All private keys are hardware-encrypted with your password before being stored in IndexedDB. If you lose your password or clear your browser data, your messages are gone forever (as it should be).

---
Built by [MR-Raj-Hans](https://github.com/MR-Raj-Hans)
