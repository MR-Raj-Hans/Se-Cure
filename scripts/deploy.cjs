const { ethers } = require('hardhat')
const fs = require('fs')
const path = require('path')

async function main() {
  const [deployer] = await ethers.getSigners()
  console.log('Deploying CipherLinkIdentity with account:', deployer.address)
  console.log('Balance:', (await ethers.provider.getBalance(deployer.address)).toString())

  const Factory = await ethers.getContractFactory('CipherLinkIdentity')
  const contract = await Factory.deploy()
  await contract.waitForDeployment()

  const address = await contract.getAddress()
  console.log('✅ CipherLinkIdentity deployed to:', address)
  console.log('')
  console.log('Add this to your .env.local:')
  console.log(`NEXT_PUBLIC_CONTRACT_ADDRESS=${address}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
