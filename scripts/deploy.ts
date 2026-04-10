import { ethers } from 'hardhat'
import * as fs from 'fs'
import * as path from 'path'

async function main() {
  const [deployer] = await ethers.getSigners()
  console.log('Deploying CipherLinkIdentity with account:', deployer.address)
  console.log('Account balance:', (await ethers.provider.getBalance(deployer.address)).toString())

  const CipherLinkIdentity = await ethers.getContractFactory('CipherLinkIdentity')
  const contract = await CipherLinkIdentity.deploy()
  await contract.waitForDeployment()

  const address = await contract.getAddress()
  console.log('✅ CipherLinkIdentity deployed to:', address)

  // Auto-update contract.ts with real address
  const contractTsPath = path.join(__dirname, '..', 'lib', 'contract.ts')
  let content = fs.readFileSync(contractTsPath, 'utf-8')
  content = content.replace(
    /export const CONTRACT_ADDRESS = '.*?'/,
    `export const CONTRACT_ADDRESS = '${address}'`
  )
  fs.writeFileSync(contractTsPath, content)
  console.log('✅ Updated lib/contract.ts with contract address')
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
